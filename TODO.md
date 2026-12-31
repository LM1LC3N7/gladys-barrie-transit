# TODO

## Decisions

- **Version 0.1.0** set by hand in package.json, the lock, the manifest and
  `docker_image` (first release; the Release workflow takes over after).
- **Base**: gladys-mississauga-transit (published, APPROVED at lot 30, r1
  corrections in: monotonic clock, message bounded to 500 characters, headsign
  to 200), copied whole: `src/app.js` tested outside `index.js`,
  `src/devices/outage.js` (outage after 3 failures and 3 minutes), empty /
  headerless / stale alerts never "Normal", growing pause per source after
  429/5xx (`Retry-After` kept), bounded bodies, category `transport`. MiWay was
  chosen over gladys-hamilton-transit (the neighbour named by the lot) because
  Barrie, like MiWay, keeps its route_ids (= short names) and every TripUpdate
  carries its route_id: Hamilton's run-time route table is not needed. From
  Hamilton: `FrozenFeedError` (a TripUpdates feed older than 10 minutes or
  undated is refused, outage path) and its test.
- **Revocable feed**: a 404 or 410 of a feed gives its own message
  (then `WITHDRAWN_FEED_MESSAGE`: "not served any more, the City may have withdrawn
  it"), an empty body is refused (the last good read stands in for 5 minutes
  at most, as in the sisters, then the outage). Tests: a withdrawn
  TripUpdates feed (404, 410, empty) and a withdrawn alerts feed (410) end on
  999 / "Inconnu", never old values. A 404/410 does not pause the source (it
  is not the server struggling): read at the configured interval (one small
  request every 30 s), noted in CLAUDE.md "Roadmap ideas".
- **Access re-checked 2026-12-10**: `www.myridebarrie.ca/gtfs/` serves
  `google_transit.zip` (1 MB, feed `20260920v2`, valid to 2026-12-26),
  `GTFS_TripUpdates.pb` (0.1 MB, rebuilt every 30 s, dated now),
  `GTFS_ServiceAlerts.pb` (header only, no alert) and
  `GTFS_VehiclePositions.pb`, without key, account or form. The terms page
  (`barrie.ca/…/barrie-gtfs`, the "Barrie GTFS Licence") shows the link to
  this folder once its "I agree" box is ticked: a page script, no form sent;
  the reCAPTCHA of the page guards the form submission, which is not needed
  to read the link. Nothing is bypassed; the licence says it is accepted by
  use, and the docs say so to the user.
- **Licence of the data** (read 2026-12-10): non-exclusive, limited,
  **revocable** right to use, reproduce and redistribute the scheduled and
  real-time data; "Barrie Transit trademarks and copyrighted materials,
  including any confusingly similar variants, may not be used in association
  with Data"; "as is"/"as available", no liability; may be altered or stopped
  at any time without notice; City keeps title; laws of Ontario. No
  attribution required: the source is named anyway in the README, the docs,
  the notices and the manifest setup text (not in the status line: nothing
  asks for it, and the line already says where a failure comes from).
- **No logo, no brand**: the licence excludes the trademarks in association
  with the data, so no logo on the cover (generated: dusk, generic bus with
  an orange stripe, departures board; not the Barrie livery), and the brand
  is not used in what the integration shows: store name **"Barrie Bus
  Departures"** (21 characters), device prefix **"Barrie – "**, messages
  name "Barrie" (the city). The brand appears only in the trademark notice
  ("Barrie Transit and its logo are trademarks of the City of Barrie;
  unofficial, not affiliated nor endorsed") in README, docs/en.md,
  docs/fr.md and THIRD_PARTY_NOTICES.md. The repository name
  (`gladys-barrie-transit`) was chosen by the lot; see the open question.
- **Lines device** "Barrie – Main routes" / "Lignes principales": `100` (Red),
  `101` (Blue), `400` (Express), ids forever (route_id = short name). The
  other routes (2A…12B) are local routes; their alerts are not read.
- **Stop table**: 557 codes on 2026-12-10, 561 on 2026-12-31: every row of `stops.txt` but
  the Allandale station, whose `stop_code` is its name (its platforms are 9003…9013). No padding
  (`stopCodeDigits: null`): Barrie codes have 1 to 4 digits and are written
  that way on the signs.
- **Headsigns** (`NETWORK.tidyHeadsign`): "BEAR CREEK to Park Place" →
  "Park Place", "EXPRESS to RVH" → "RVH", "BARRIE SOUTH GO" → "Barrie South
  GO" (acronyms GO, RVH kept), a dangling "to" dropped.
- **Refresh**: 30 s by default (the brief of lot 31, and the City rebuilds the
  feed every 30 s), minimum 30 s, feed never read again under 27 s
  (`FEED_REBUILD_MS`, the tenth of tolerance of the poll schedule, as the HSR
  54 s for 60 s): one read per rebuild at most.
- **Tests**: no real response is committed; fixtures are synthetic
  (`test/helpers/gtfsRealtimeEncoder.js`, `stopTimesPayload`). The live feeds
  were read from the VM once (2026-12-10) and decoded with the module's
  decoder to check the ids (3,147 of 3,147 stop time updates matched a trip,
  all with a route_id), nothing kept.
- **Workflows**: the template's `.github/` is kept; nothing changed by hand.
- **Dockerfile**: copies `gtfs/`, `LICENSE` and `THIRD_PARTY_NOTICES.md`.
- **No `keywords`** in the manifest; category `transport`;
  `countries: ["CA"]` with `gladys_version: ">=5.3.0"`.
- **`ws`**: the template lock shipped `ws` 8.21.1 (GHSA-37g9-w4hg-h9qr);
  the lock of the base has 8.23.1, `npm audit --omit=dev` at 0.

- **The timetable completes the feed** (2026-12-31, from
  gladys-mississauga-transit 785fdd7): `src/api/board.js`, the same file in the sisters,
  the parameters of the network in `src/network.js`.
- **Two triggers for one event**, not a new field on the first one: Gladys only
  compares the fields a scene holds, so a scene made before `tracking` would have
  matched both kinds of event, run twice per bus, and for scheduled ones
  (CLAUDE.md, "The scenes").
- **"Read the next departures" may now give a scheduled departure**, in the scenes made
  before too: it is the next bus. Those that want a tracked one test the output
  "Tracked live (yes/no)". The same for scenes on the minutes of a stop device.
- **The stop Transitous refused the least goes first at the end of a pause**
  (`letsOthersGo`, src/api/transitous.js): after a failure of Transitous of 20 minutes or
  more, a stop refused for good, first in the list, took the end of every pause and left
  the others without a timetable. Simulated over 36 hours with 10 stops (2026-12-31), minutes
  without a timetable for the others: 1 to 7 with 1 to 3 such stops and a failure of up to
  40 minutes; after 240 minutes, 1 with one such stop, 181 with two, 901 with three; after
  600 minutes, 542 to 901 (605 with none: the pause itself).
- **A trip sent in two updates, minutes apart**, keeps its planned time and direction on
  both (`pairCalls`, src/api/board.js), and is remembered until the later one has gone by.
- **A stop missing from a trip** (2026-12-31): `realtime.listsEveryStop`, a key added here to
  `src/api/board.js`, which is otherwise the one of the sisters (it changes nothing for them:
  copy it there with the next change). On 10 reads of 2026-12-30, the stops a trip leaves
  out were all on a detour of downtown (but for one trip cut short); showing the timetable
  there would have added 335 buses that never come to 10,102 departures. The late bus is
  kept where nothing is known: a stop planned before the first one listed (`skipsStops`).
  Compared by the minute (review r1): the timetable gives 18:27 for 18:27:32, and stop 89
  showed every 101, which leaves at 18:27:00 and does not go there.
- **Some trips are listed from their middle**, the start at the end (2 in 14 reads, route
  8B): first and last stops are read by `stop_sequence` (src/api/gtfsRealtime.js).
- **Days without any bus** (review r1): `gtfs/quiet.json`, the periods without a departure,
  out of the GTFS. Looking for the landmark over two days, as first thought of, was wrong: a
  timetable known from the next day on only would have said "no departure" on a day with
  buses.
- **Pauses of a feed gone** (5, 10, 30, 60 min) and its message come from the pilot: they
  replace `WITHDRAWN_FEED_MESSAGE` and `FrozenFeedError`.
- **`update-stops`** keeps the key of every stop of the table, and a platform added to a
  station joins it, with or without a code (tests in `test/stops.test.js`).
- **Direction not compared** when pairing: five of the seven networks read on
  2026-12-30 number it their own way in the feed.

## Known limits

- A restart loses what the scenes were sent and which bus has gone by: a mark may fire
  again, and a bus gone early may come back as "~" until its scheduled time.
- A day without any bus reads "no departure" as long as gtfs/quiet.json has it: December 25,
  January 1, March 26 and 28, 2027. After 2027-04-24, the end of that GTFS, such a day reads
  "departures unknown" until `npm run update-stops` is run again and released.
- A stop closed by a detour: a bus the feed does not announce yet still shows there as "~",
  until it is announced (hours ahead, most of the time).
- A bus over 30 minutes late when the integration starts has no planned time (the first
  read of the timetable starts 30 minutes back).
- A loop of less than 20 minutes back at its first stop: its arrival is taken for its
  departure when the feed does not list the first one any more.
- A route filter at a stop with more than 400 departures in the next 999 minutes: a
  first departure after them reads "no departure". The busiest
  stop (777) has 218 a day: it does not happen here.
- A loop when the timetable does not answer: the scene starts for the first passage only
  (nothing tells the second one from a late first one).
- After a long failure of Transitous (10 hours), its pause may last up to 6 hours more
  (after a restart during a failure of an hour, up to an hour and a quarter more):
  the stops show the tracked buses only, "(incomplete list)".
- A feed that dates the trips of after midnight by the calendar, without a start time: a
  cancellation of the night after, sent a day ahead, would hide the bus of tonight.
- A trip neither named, nor dated by its start, nor by a delay is paired with the
  nearest scheduled one of its route within 10 minutes. Not seen here.
- Most times of the timetable have seconds, Transitous gives whole minutes: a "~" may go
  up to a minute early.
- After the last day of the GTFS (2027-04-24), Transitous has nothing until the next one is
  published: only the tracked buses show.

## Open questions for Louis

- The licence forbids the operator's trademarks "in association with Data".
  The integration shows "Barrie" only, but the repository and image are named
  `gladys-barrie-transit`. Keep it (descriptive: transit in Barrie), or
  rename to `gladys-barrie-buses` before the first release?

## Next

- Mutants: the 373 of `scripts/mutants.json` killed on 2026-12-31; the suite run 20 times
  under `node:22-alpine` without a failure, `gi ci` green.
- Verified 2026-12-10: `gi ci` green (Node 24 and 22, Docker, store
  validator), `npm audit --omit=dev` at 0, the 28 mutants of
  `scripts/mutants.json` killed (7 new: frozen and undated feed, withdrawn
  feed message, 27 s floor, headsign "to", terminal row, empty feed), the
  suite run 20 times under `node:22-alpine` (3 GB) without a failure (one
  minute-boundary flake fixed: departures at +330 s, not +300 s; the same
  pattern is in gladys-hamilton-transit's frozen-feed test), `gi install`
  RUNNING 25 s later, a live read of stops 1, 2, 9003, 330 and of the alerts.

- Check the first real Barrie service alert (none live on 2026-12-10): its
  entities (route, stop) and its effect.
- Check the next service change (feed valid to 2027-04-24): new stops need
  `npm run update-stops` and a release.
- Not verified: a full day of polling against the live feeds.

## Next patch

Next patch (review r1 minors): drop the template's dead code (camera, light, plug, weather, scenes, widgets); pin the 5-minute outage threshold with a test; state the licence acceptance in the setup text; other minors in _lots/lot31/reviews/barrie-transit-r1.md.

Next patch: say in the docs (EN, FR) that after an outage a threshold may start late, and advise {{minutes}} in the message; port test/realclock.test.js of gladys-hamilton-transit

## Outage after 3 minutes (2026-12-31)

- A failure of about 5 minutes can last 7 for the integration: after an error of the server the
  pauses of `src/api/http.js` are 1, 2, then 4 minutes. The thresholds crossed meanwhile are then
  lost, as before.
