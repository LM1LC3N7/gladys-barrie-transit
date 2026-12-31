# CLAUDE.md

Guidance for Claude Code (and any other contributor) working in this repository.

## What this project is

An **external Gladys Assistant integration** for the buses of the City of
Barrie (Ontario). It runs as a Docker container next to a Gladys instance,
talks to Gladys through the official SDK (`@gladysassistant/integration-sdk`,
v0.16), and publishes **read-only** devices: one per watched stop, one for
the status of the main routes (100 Red, 101 Blue, 400 Express).

Unofficial: not affiliated with nor endorsed by the City of Barrie. Data: the
City of Barrie static GTFS (shipped as a stop table in `gtfs/`), its
GTFS-Realtime TripUpdates and service alerts (keyless), under the **Barrie
GTFS Licence** (non-exclusive, limited, **revocable**, no trademark "in
association with" the data), and Transitous (timetable, directions,
stop descriptions).
**No key anywhere. No logo, and no brand in what the integration shows**:
devices, messages and the store name say "Barrie" (the city), never the
operator's brand; the docs name the source once, with the trademark notice
(see TODO.md "Decisions").

**Revocable feeds.** The City may change or withdraw the feeds without notice: a 404, a 410 or a web
page in its place says the feed is gone (`FEED_GONE_MESSAGE`, src/api/realtime.js) and is read again
after 5, 10, 30, then every 60 minutes, an empty body is refused, a TripUpdates feed older than 10
minutes or undated is refused (`DeadFeedError`); after 3 reads and 3 minutes the devices show the
outage (`src/devices/outage.js`), never old values.

**Inactive shared code.** Barrie has no docked bike share (`NETWORK.bike` is
null): `src/api/bikes.js` and `src/devices/bikeStation.js` stay, unused, to
keep the code identical to the sister repositories, and so do the `stopFeed`
and `lineAlerts` paths of the TTC, the `stopCodeDigits` padding of MiWay
(`null` here), the `tidyAlerts` hook and the `scheduleOnly` timetable path
(every Barrie route is in the real time). `NETWORK.realtime.keyless` hides
every key setting, button and message.

**Design goal: usable by somebody who is not technical.** Nothing to type to
start: the house location (`location: true`) gives the suggested stops, there
is no key, and the connection status line (`src/status.js`) says what to do
next. Keep it that way: every new setting needs a default that works, and
every failure a message that says what to do.

**Sister integrations.** `gladys-mississauga-transit` (the base of this one),
`gladys-hamilton-transit`, `gladys-york-region-transit`, `gladys-translink`,
`gladys-octranspo`, `gladys-rtc-quebec`, `gladys-ttc`,
`gladys-calgary-transit` and `gladys-edmonton-transit` share this code base,
derived from `gladys-stm` (Montréal). Everything that names the network lives
in `src/network.js`, its data in `gtfs/`, its texts in the manifest and the
docs.

## Commands

```bash
npm ci
npm test               # node --test --test-timeout=60000, no network access
npm run lint           # eslint
npm run format         # prettier --write .
npm run format:check   # what CI checks
npm run update-stops   # regenerate gtfs/ from the City of Barrie static GTFS (network)
node scripts/mutants.mjs   # mutants of scripts/mutants.json: each must fail the suite
npx github:GladysAssistant/integration-store .   # store admission checks
```

Run `npm test`, `npm run lint` and `npm run format:check` before every commit:
CI (`.github/workflows/ci.yml`) runs the three. The CI minutes are counted:
batch the pushes (one push a day at most, unless asked otherwise).

## Layout

```
index.js                      builds the SDK object, starts src/app.js
src/app.js                    SDK wiring: handlers, lifecycle, status (tested on a fake Gladys)
src/network.js                the network: operator, feeds, key, lines, bike share
src/config.js                 defaults, type coercion, watch-list mini-syntax, request estimate
src/configLoader.js           getConfig() on `connected`, tried again until it answers
src/api/http.js               fetch with timeout, User-Agent, pause per source (/data), bounded bodies
src/api/stops.js              the stop table (gtfs/): code → stop_ids, search, nearby, route labels
src/api/gtfsRealtime.js       minimal GTFS-Realtime decoder (watched stops only; alerts)
src/api/board.js              the board of a stop: the feed completed with the timetable
src/api/realtime.js           operator feeds (key or open): reads, caches, dead feeds, errors
src/api/lines.js              line status from the service alerts (GTFS-RT or translated JSON)
src/api/bikes.js              bike share GBFS client, per-cycle cache, station search
src/api/transitous.js         Transitous: timetable of a stop code (30 min cache), descriptions
src/status.js                 the connection status line: what the user must do next
src/devices/index.js          device registry (typed + suggested + created) + manifest actions
src/devices/suggestions.js    the stops and bike stations closest to the house
src/devices/stop.js           one device per watched stop
src/devices/lineStatus.js     the line status device
src/devices/bikeStation.js    one device per watched bike station
src/devices/pollSchedule.js   drops the poll ticks inside the configured interval
src/devices/stateCache.js     drops the states that did not move since the last read
src/devices/publish.js        publishes only to the features the created device has
src/devices/readings.js       last reading per device, shared with the widgets
src/devices/refreshLoop.js    the container's own ticker over the created devices
src/devices/outage.js         reads failing for 3 minutes: unknown states, status line
src/scenes/triggers.js        scene events, computed between two polls of a device
src/scenes/actions.js         scene actions: a fresh read handed to the scene
src/widgets/index.js          dashboard widgets
src/api/quietDays.js          the days without any bus (gtfs/quiet.json), "no departure" for sure
scripts/update-stops.mjs      generates gtfs/ from the static GTFS (ZIP + CSV, no dependency)
gtfs/                         the stop table, shipped with the image
test/                         node:test suites; helpers: fake SDK, fetch stub, GTFS-RT encoder, fixtures
docs/en.md, docs/fr.md        user documentation (re-hosted by Gladys)
gladys-assistant-integration.json   the store manifest
```

Keep the separation: `index.js` holds no transit logic, `src/api/` only reads
the sources, `src/devices/` only turns a reading into features, `src/scenes/`
and `src/widgets/` only turn a blueprint's `read` into events, outputs and
cards.

## Data sources: what is known and how

- **Terms**: `barrie.ca/…/barrie-transit/barrie-gtfs` (the "Barrie GTFS
  Licence", read 2026-12-10): scheduled **and** real-time data; use,
  reproduce, redistribute; trademarks and copyrighted materials excluded;
  "as is", "as available"; may be altered or stopped without notice; laws of
  Ontario; accepted by use. The page shows the feed folder once a box is
  ticked (no form to send, no CAPTCHA to pass for the link); the files are
  served openly.
- **Static GTFS**: `www.myridebarrie.ca/gtfs/google_transit.zip` (1 MB,
  `Last-Modified`, `ETag`), read 2026-12-31: valid 2026-12-13 to 2027-04-24. 561
  stops in the table, `stop_code` = `stop_id` (1 to 4 digits); the Allandale terminal
  is a station row whose `stop_code` is its name, left out (`NETWORK.gtfs.keepStop`),
  its platforms have codes 9003…9013. 14 routes, `route_id` = short name ("8A",
  "100", "400"); the trip_ids are UUIDs that change with the service. Names already in
  mixed case. No bus at all on December 25, January 1, Good Friday and Easter Sunday.
  84 % of the times have seconds; the latest is 27:26.
- **Real time**: `www.myridebarrie.ca/gtfs/GTFS_TripUpdates.pb`, keyless,
  `application/protobuf`, about 0.1 MB, rebuilt every 30 s (`Last-Modified`
  01:35:51 then 01:37:21 UTC on 2026-12-10). Same stop_ids, trip_ids and
  route_ids as the static GTFS (2026-12-10: 3,147 of 3,147 stop time updates
  matched a trip, none without a route_id). VehiclePositions exists, unused.
  Measured on 2026-12-31: neither `start_time` nor `start_date`; `delay` at some stops
  only; most trips are announced hours ahead, not all; the stops behind the vehicle stay
  listed. Twelve
  downtown stops (185 to 194, 556, 557) are listed by no trip, and four more are left out by
  some routes only (88 by the 100, 89 by the 101, 485 by the 8A, 486 by the 8B): a detour, and on 28 passages
  followed by GPS no bus came nearer than 96 m to a stop its trip left out (within 50 m on
  817 of the 853 passages at a listed stop).
- **Line status**: `GTFS_ServiceAlerts.pb`, standard GTFS-RT; empty (header
  only, 15 bytes) on 2026-12-10: the parsing is the sisters' one, never
  checked against a real Barrie alert.
- **Headsigns** ("BEAR CREEK to Park Place", "EXPRESS to RVH",
  "BARRIE SOUTH GO"): `NETWORK.tidyHeadsign` keeps what follows "to", and
  writes the capitals in mixed case ("Barrie South GO").
- **The decoder** (`src/api/gtfsRealtime.js`) is the sisters' one,
  cross-checked against `gtfs-realtime-bindings` 2.2.0. Re-run such a check
  if you touch the wire-format code.
- **Transitous**: ids are `ca-on-Barrie-Transit_<stop_id>`; a stop answers
  for the stops around it, filtered back to the code's own stop_ids. Its trip ids
  (`20261230_23:00_ca-on-Barrie-Transit_<uuid>`) hold the day of service, the start of
  the trip and the trip_id of the feed. Usage
  policy: open-source non-commercial, User-Agent with a contact, stay light —
  keep the caches.
- **Politeness** (`src/api/http.js`): every request names the integration;
  a 429, a 5xx or no answer pauses that source (origin + path) for 1 minute
  doubling to 6 hours, never shorter than `Retry-After` (capped at 6 h);
  pauses run on the monotonic clock and are saved in `/data/pauses.json`
  dated on the wall clock; bodies are read up to 8 MB (errors 64 KB). Requests
  that fail together count once. All the stops share the pause of Transitous: a read it
  held back is made as soon as it ends, a stop refused waits 5, 10, 20 then 30 minutes
  and lets those refused less often go first (`retryAfter` in `src/api/transitous.js`). The
  TripUpdates feed is never read again under 27 s (`FEED_REBUILD_MS`).

## The board of a stop (`src/api/board.js`)

The feed alone said "no departure" at 0.4 % of the stops where a bus was due within the
hour (10 reads, evening of 2026-12-30): the City announces nearly all its trips early. What holds the two sources together:

- **One bus, one departure.** `pairCalls` pairs each call of the feed with a call of
  the timetable: trip_id and day of service, then, for a trip_id the timetable does not
  have, the start time of the trip, the planned minute (when the feed gives `delay`), the
  nearest one of the route within 10 minutes. The calls of a loop are paired in order. A
  trip of after midnight dated by the calendar ("00:22" of the 31st for the "24:22" of the
  30th) is the same run (`sameDay`). `run` is the timetable's name of the bus,
  whichever source shows it, `planned` which of its calls: the scenes follow both.
- **A scheduled departure is hidden** when its run is cancelled, followed past the
  stop, or was given here a time that is now over (`lastSeen`).
- **A vehicle knows better than its copy** (`withoutCopies`): some feeds send a trip by its
  vehicle, late, and again at the schedule, without a `vehicle.id`. For the same trip, stop
  and `stop_sequence`, the update with a vehicle is the one shown.
- **The last stop a trip lists is its terminus**, unless the timetable has the trip
  leave from there. First and last are read by `stop_sequence`, not by the order of the feed.
- **A day without any bus** (`src/api/quietDays.js`): the timetable then says "nothing", as
  one not renewed. The periods without any departure of the whole network, out of
  `calendar.txt`, `calendar_dates.txt` and the times (`npm run update-stops`), tell them
  apart, up to the end of that GTFS only. When the 999 minutes reach into the next day,
  the timetable must know that day; a run of the feed planned in the period makes it void.
- **What is unknown is said** (`incomplete`, or an error with a `userMessage`), never
  "no departure": timetable down, run out, not covering today
  (`NETWORK.timetableLandmark` tells it from a quiet stop; not read, it tells nothing),
  route without a number.
- **The sisters share this code.** What differs is in `src/network.js`. Used here:
  `timetableLandmark`, and what a stop missing from a trip means. A trip lists every
  stop it serves, those behind the vehicle too: one left out after the first one listed is
  not served, a detour (`realtime.listsEveryStop`), its minute included. One planned before the first one listed
  says nothing (`realtime.skipsStops`): the feed rarely gives the delay, and a late bus was
  hidden there.

## The scenes "departure approaching"

Gladys compares an event only with the fields **stored in the scene**
(`server/lib/scene/scene.triggers.js`): a field added to a trigger later matches every
value in the scenes made before, `required` or not. So `departure_approaching` never
gets a new field that splits its events: it stays "tracked live", and the choice is on
`departure_approaching_tracking`. `test/approaching.test.js` checks both against the
rule of the core.

## Conventions

- ES modules, Node >= 22, no runtime dependency besides the SDK. Do not add
  one without a strong reason (the 256 MB sandbox is why the GTFS-RT decoder is
  hand-written).
- Prettier decides formatting; ESLint decides the rest.
- Comments explain **why**, in full sentences, in English.
- Every user-visible string in the manifest, actions and widgets is bilingual
  (`{ en, fr }`); text features follow the `language` setting.
- **External ids, feature keys, manifest keys are forever**: Gladys keys the
  devices, their history, the scenes and the dashboards on them. The line ids
  of `src/network.js` (`100`, `101`, `400`) are feature keys.
- **Features follow the core model.** Every feature has a numeric `min` and
  `max` (0/0 for text, `src/devices/featureRange.js`), `read_only` and
  `has_feedback`: Gladys answers HTTP 422 otherwise
  (`test/helpers/coreFeature.js` checks every device kind). Every device
  carries `poll_frequency` and `should_poll: true`: Gladys 5.3 polls them,
  and `src/devices/refreshLoop.js` covers the devices created before.
- **Created devices** are rebuilt from their params (`stop_code`, `routes`,
  `station_id`): never rename those params.
- **Versions belong to the Release workflow**: never edit `version` in
  `package.json` / the manifest, nor the `docker_image` tag, by hand.
- **Changelog**: every user-visible change adds a line under
  `## [Unreleased]` in `CHANGELOG.md`.
- **Never commit a personal stop**: use network landmarks in examples and
  tests (Downtown Hub = 1 with the 11 and the 2A, Georgian College = 335
  with the 10 and 330 with the 400, Park Place = 777 with the 400 and the 8B,
  Allandale terminal Platform 3 = 9003 with the 8A; Platform 3 as the
  house).
- Tests never touch the network: `test/helpers/stubFetch.js` routes `fetch`.
  They do read the real `gtfs/` table: a regeneration that drops a landmark
  shows there.

## Roadmap ideas

- Vehicle positions (`www.myridebarrie.ca/gtfs/GTFS_VehiclePositions.pb`),
  if a "where is my bus" feature is wanted.
- Ask the Transitous team for an explicit OK before the integration gets many
  users (their policy asks to be contacted for heavy use).
- Screenshots in the user documentation.
