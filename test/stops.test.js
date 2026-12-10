// -----------------------------------------------------------------------------
// The stop table (gtfs/) and the script that generates it.
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import {
  fold,
  normalizeRoute,
  routeLabel,
  searchStops,
  stopByCode,
  stopsNear,
} from '../src/api/stops.js';
import {
  buildRoutes,
  buildStops,
  parseCsv,
  routeLabel as gtfsRouteLabel,
  zipEntries,
} from '../scripts/update-stops.mjs';
import { NETWORK, tidyName } from '../src/network.js';

test('a stop code gives its name, its position and its GTFS stop_ids', () => {
  const stop = stopByCode('1');
  assert.equal(stop.name, 'Downtown Hub');
  assert.deepEqual(stop.ids, ['1']);
  assert.deepEqual(stop.query, ['1']);
  assert.equal(stop.scheduleOnly, false);
  // A platform of the Allandale terminal has a code of its own.
  assert.equal(stopByCode('9003').name, 'Barrie Allandale Transit Terminal Platform 3');
  assert.equal(stopByCode(' 9003 '), stopByCode('9003'));
  // Barrie codes are not padded: "09003" is not "9003".
  assert.equal(stopByCode('09003'), null);
  assert.equal(stopByCode('90a'), null);
  // The terminal row carries its name as its code: left out of the table.
  assert.equal(stopByCode('Barrie Allandale Transit Terminal'), null);
  assert.equal(stopByCode('00000'), null);
});

test('route ids become the labels riders use', () => {
  assert.equal(routeLabel('11'), '11');
  assert.equal(routeLabel('400'), '400');
  assert.equal(routeLabel('8A'), '8A');
  assert.equal(routeLabel('nope'), null);
  assert.equal(normalizeRoute(' 011 '), '11');
  assert.equal(normalizeRoute('0'), '0');
  assert.equal(normalizeRoute('12a'), '12A');
});

test('the stops near a point come closest first, within the radius', () => {
  // Barrie Allandale Transit Terminal, Platform 3.
  const near = stopsNear({ lat: 44.373873, lon: -79.689352 }, 150);
  assert.ok(near.length > 1);
  assert.ok(near.every((stop) => stop.distance <= 150));
  assert.deepEqual(
    near.map((stop) => stop.distance),
    [...near.map((stop) => stop.distance)].sort((a, b) => a - b),
  );
  assert.equal(near[0].code, '9003');
});

test('the search matches every word of the query, or the code itself', () => {
  // The two sides of a stop share a name, not a code.
  const codes = searchStops('downtown hub').map((stop) => stop.code);
  assert.ok(codes.includes('1') && codes.includes('2'), codes.join());
  assert.equal(searchStops('9003')[0].code, '9003');
  assert.deepEqual(searchStops('   '), []);
  assert.equal(fold('Côte-des-Neiges'), 'cote des neiges');
});

test('the feed names, in capitals, read in mixed case; acronyms stay', () => {
  assert.equal(tidyName('BARRIE SOUTH GO'), 'Barrie South GO');
  assert.equal(tidyName('RVH/YONGE'), 'RVH/Yonge');
  assert.equal(tidyName('GEORGIAN  MALL '), 'Georgian Mall');
  // A name already in mixed case is the operator's choice (Barrie's are).
  assert.equal(tidyName('Duckworth at Grove'), 'Duckworth at Grove');
  assert.equal(stopByCode('255').name, 'Duckworth at Grove');
  // Barrie routes keep their short name ("8A", "400").
  assert.equal(
    gtfsRouteLabel({ route_id: '8A', route_short_name: '8A', route_long_name: 'RVH/YONGE' }),
    '8A',
  );
});

test('Barrie headsigns read the destination after "to", tidied', () => {
  const tidy = NETWORK.tidyHeadsign;
  assert.equal(tidy('BEAR CREEK to Park Place'), 'Park Place');
  assert.equal(tidy('EXPRESS  to RVH'), 'RVH');
  assert.equal(tidy('Red Express  to Downtown Barrie Terminal'), 'Downtown Barrie Terminal');
  assert.equal(tidy('BARRIE SOUTH GO'), 'Barrie South GO');
  assert.equal(tidy('GEORGIAN MALL'), 'Georgian Mall');
  assert.equal(tidy('Blue'), 'Blue');
  // "to" inside a word is not the separator.
  assert.equal(tidy('TORONTO STREET'), 'Toronto Street');
});

test('only numeric stop codes are kept: the terminal row is left out', () => {
  const keep = NETWORK.gtfs.keepStop;
  assert.equal(keep({ stop_code: '9003' }), true);
  assert.equal(keep({ stop_code: '1' }), true);
  assert.equal(keep({ stop_code: 'Barrie Allandale Transit Terminal' }), false);
  assert.equal(keep({ stop_code: '' }), false);
  assert.equal(keep({}), false);
});

test('the CSV parser handles quotes, commas in fields and a byte order mark', () => {
  const rows = parseCsv('﻿stop_id,stop_name\r\n1,"Main St, ""North"""\n2,Plain\n');
  assert.deepEqual(rows, [
    { stop_id: '1', stop_name: 'Main St, "North"' },
    { stop_id: '2', stop_name: 'Plain' },
  ]);
});

test('the stop table groups the platforms of a station under its code', () => {
  const rows = parseCsv(
    [
      'stop_id,stop_code,stop_name,stop_lat,stop_lon,location_type,parent_station',
      'S,3009,RIDEAU,45.4262,-75.6917,1,',
      'A,3009,RIDEAU A,45.4261,-75.6916,0,S',
      'B,3009,RIDEAU B,45.4263,-75.6918,0,S',
      'E,,RIDEAU ENTRANCE,45.4263,-75.6918,2,S',
      'X,0513,WOODROFFE / STRANDHERD,45.27,-75.75,0,',
      'Y,0513,STRANDHERD / WOODROFFE,45.27,-75.75,0,',
      'Z,,NO CODE,45,-75,0,',
    ].join('\n'),
  );
  const stops = buildStops(rows, (row) => row.stop_name);
  assert.deepEqual(stops, [
    ['0513', 'WOODROFFE / STRANDHERD', 45.27, -75.75, ['X', 'Y'], ['X', 'Y']],
    ['3009', 'RIDEAU', 45.4262, -75.6917, ['S', 'A', 'B'], ['S']],
  ]);
  assert.equal(gtfsRouteLabel({ route_id: '1', route_short_name: '099' }), '99');
  // A network versioning its route_ids (ETS): the short name maps too.
  assert.deepEqual(
    buildRoutes([
      { route_id: '201-20786', route_short_name: '201' },
      { route_id: '201-20801', route_short_name: '201' },
      { route_id: '7', route_short_name: '7' },
    ]),
    { 7: '7', 201: '201', '201-20786': '201', '201-20801': '201' },
  );
  assert.equal(
    gtfsRouteLabel({ route_id: '2', route_short_name: '', route_long_name: 'Expo Line' }),
    'Expo Line',
  );
});

test('the ZIP reader finds a deflated file in an archive', () => {
  const name = Buffer.from('stops.txt');
  const content = Buffer.from('stop_id\n1\n');
  const data = deflateRawSync(content);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(content.length, 22);
  local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(content.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(0, 42);
  const centralOffset = local.length + name.length + data.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(centralOffset, 16);
  const zip = Buffer.concat([local, name, data, central, name, end]);
  const entries = zipEntries(zip);
  assert.equal(entries.get('stops.txt')().toString(), 'stop_id\n1\n');
  assert.throws(() => zipEntries(Buffer.alloc(40)), /Not a ZIP/);
});

test('the Barrie GTFS Licence travels with the data and every text', async () => {
  const { readFileSync } = await import('node:fs');
  const url = NETWORK.gtfs.termsUrl;
  assert.match(url, /^https:\/\/www\.barrie\.ca\/.*\/barrie-gtfs$/);
  const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
  for (const path of ['README.md', 'docs/en.md', 'docs/fr.md', 'THIRD_PARTY_NOTICES.md']) {
    assert.ok(read(path).includes(url), `${path} lacks the terms URL`);
  }
  for (const path of ['gtfs/stops.json', 'gtfs/routes.json']) {
    assert.equal(JSON.parse(read(path)).terms, url, `${path} lacks the terms field`);
  }
  assert.ok(read('scripts/update-stops.mjs').includes('NETWORK.gtfs.termsUrl'));
});
