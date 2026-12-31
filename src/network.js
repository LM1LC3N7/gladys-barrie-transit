// -----------------------------------------------------------------------------
// The transit network this integration serves: the buses of the City of
// Barrie (Ontario), with its Red, Blue and Express routes.
//
// Everything that names the operator, its feeds or its lines lives here, so
// the rest of the code reads "the network", "the bike share", "the lines" —
// and the sister integrations (MiWay, HSR, YRT, TTC, TransLink…) differ from
// this one by this file, their gtfs/ folder and their texts, not by their
// logic.
//
// The Barrie GTFS Licence forbids using the operator's trademarks "in
// association with" the data: the integration names the city ("Barrie"), not
// the brand, in everything it shows (device names, messages, store name). The
// docs name the source once, nominatively, with the trademark notice.
// -----------------------------------------------------------------------------

/** The City of Barrie feed server: open GTFS-Realtime feeds, no key. */
const FEEDS = 'https://www.myridebarrie.ca/gtfs';

/** Words of the stop names and headsigns that stay in capitals once tidied. */
const ACRONYMS = new Set(['GO', 'RVH', 'II', 'III']);

/**
 * A name written in capitals ("BARRIE SOUTH GO"), as riders read it on the
 * signs: "Barrie South GO". A name already in mixed case ("Duckworth at
 * Grove") is kept.
 * @param {string} text
 */
export function tidyName(text) {
  const value = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (/[a-z]/.test(value)) return value;
  return value
    .toLowerCase()
    .replace(/(^|[\s/(&-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    .replace(/\b\p{L}+\b/gu, (word) =>
      ACRONYMS.has(word.toUpperCase()) ? word.toUpperCase() : word,
    );
}

export const NETWORK = {
  /** The network, as the integration names it (the city, never the brand). */
  operator: 'Barrie',
  /** The device names start with it: "Barrie – Downtown Hub". */
  stopPrefix: 'Barrie – ',
  /** The language of the texts when the user did not choose one. */
  defaultLanguage: 'en',
  /** Barrie stop codes are the stop_ids, 1 to 4 digits, no padding. */
  stopCodeDigits: null,

  /**
   * The static GTFS the stop table (gtfs/stops.json, gtfs/routes.json) is
   * generated from, by `npm run update-stops`, under the Barrie GTFS Licence
   * (non-exclusive, limited, revocable; redistribution allowed; no trademark
   * in association with the data).
   */
  gtfs: {
    url: `${FEEDS}/google_transit.zip`,
    // The terms the redistributed stop table stays under; written into gtfs/*.json.
    termsUrl:
      'https://www.barrie.ca/services-payments/transportation-parking/barrie-transit/barrie-gtfs',
    stopName: (row) => tidyName(row.stop_name),
    // The Allandale terminal row (location_type 1) carries its name as its
    // stop_code; its platforms have numeric codes of their own (9003…9013).
    // Only numeric codes are kept: they are what the signs and the feed use.
    keepStop: (row) => /^\d{1,6}$/.test(row.stop_code ?? ''),
    // Every route is in the TripUpdates.
    scheduleOnlyRoutes: [],
    // The short names are the labels riders read ("8A", "100", "400").
    routeLabel: () => null,
  },

  /**
   * Barrie headsigns: the route name, then the destination after "to"
   * ("BEAR CREEK to Park Place", "EXPRESS  to RVH"). A board already shows
   * the route: it reads the destination, "Park Place". Without "to"
   * ("BARRIE SOUTH GO", "GEORGIAN MALL", "Blue") the name is tidied.
   * @param {string} value
   */
  tidyHeadsign: (value) => {
    const text = String(value ?? '')
      .replace(/\s+/g, ' ')
      .trim();
    const to = /\sto\s(.+)$/i.exec(text);
    // A "to" left without its destination is dropped: "NORTH LOOP to".
    return tidyName(to ? to[1] : text.replace(/\sto$/i, ''));
  },

  /** Transitous ids are the GTFS ids behind this prefix: `ca-on-Barrie-Transit_9003`. */
  transitousPrefix: 'ca-on-Barrie-Transit_',

  /**
   * A stop served every day there is service: never more than 530 minutes without a
   * departure in the GTFS of 2026-12-13 to 2027-04-24, but for its four days without
   * any bus (December 25, January 1, Good Friday, Easter Sunday). When it has none
   * either, the timetable does not cover today, unless gtfs/quiet.json has the day
   * (src/api/transitous.js `timetableCovers`).
   */
  timetableLandmark: '1',

  /**
   * The Barrie real time, open: no key, no account. The GTFS-Realtime
   * TripUpdates cover every route with the stop_ids, trip_ids and route_ids
   * of the static GTFS; the service alerts come from `GTFS_ServiceAlerts.pb`.
   * The licence is revocable and the City may stop serving the feeds without
   * notice: a withdrawn feed (404, 410, empty) shows on the devices
   * (src/devices/outage.js), never as old values.
   */
  realtime: {
    keyless: true,
    keyLabel: null,
    portal:
      'https://www.barrie.ca/services-payments/transportation-parking/barrie-transit/barrie-gtfs',
    tripUpdatesUrl: `${FEEDS}/GTFS_TripUpdates.pb`,
    alertsUrl: `${FEEDS}/GTFS_ServiceAlerts.pb`,
    /**
     * The TripUpdates are never read again sooner. The City rebuilds them every 30 s:
     * the tenth of tolerance of the poll schedule makes a read every 30 s at most.
     */
    rebuildMs: 27_000,
    /**
     * A stop planned before the first one a trip lists is not taken for one the bus
     * has passed: the feed rarely gives the delay, and a late bus would vanish there
     * while it is still to come.
     */
    skipsStops: true,
    /**
     * A trip lists every stop it serves, those behind the vehicle too. One left out
     * after the first is not served (a detour): in the night of 2026-12-30, no bus came
     * within 95 m of one, on 28 passages followed by GPS.
     */
    listsEveryStop: true,
    /**
     * The request of one feed: nothing to add.
     * @param {string} url
     */
    authorize: (url) => ({ url, headers: {} }),
  },

  /**
   * The routes whose alerts make the "lines" device: the two crosstown
   * routes (100 Red, 101 Blue) and the 400 Express. `routeIds` are the GTFS
   * route_id values (equal to the short names). The `id` keys are forever:
   * Gladys keys the features, the history and the scenes on them.
   */
  lines: [
    { id: '100', routeIds: ['100'], name: { en: '100 Red', fr: '100 Rouge' } },
    { id: '101', routeIds: ['101'], name: { en: '101 Blue', fr: '101 Bleue' } },
    { id: '400', routeIds: ['400'], name: { en: '400 Express', fr: '400 Express' } },
  ],
  /** "Main routes" in the device and widget names. */
  linesName: { en: 'Main routes', fr: 'Lignes principales' },

  /** Barrie has no docked bike share in the feeds. */
  bike: null,

  /** The search example of the "Find a stop" answers: a network landmark. */
  examples: { search: 'Downtown Hub' },
};
