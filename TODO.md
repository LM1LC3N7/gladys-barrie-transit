# TODO

## Decisions

- **Version 0.1.0** set by hand in package.json, the lock, the manifest and
  `docker_image` (first release; the Release workflow takes over after).
- **Base**: gladys-mississauga-transit (published, APPROVED at lot 30, r1
  corrections in: monotonic clock, message bounded to 500 characters,
  headsign to 200), copied whole: `src/app.js` tested outside `index.js`,
  `src/devices/outage.js` (outage after 3 failures or 5 minutes), empty /
  headerless / stale alerts never "Normal", growing pause per source after
  429/5xx (`Retry-After` kept), bounded bodies, category `transport`. MiWay
  was chosen over gladys-hamilton-transit (the neighbour named by the lot)
  because Barrie, like MiWay, keeps its route_ids (= short names) and every
  TripUpdate carries its route_id: Hamilton's run-time route table is not
  needed. From Hamilton: `FrozenFeedError` (a TripUpdates feed older than
  10 minutes or undated is refused, outage path) and its test.
- **Revocable feed**: a 404 or 410 of a feed gives its own message
  (`WITHDRAWN_FEED_MESSAGE`: "not served any more, the City may have withdrawn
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
- **Stop table**: 557 codes (558 stops less the Allandale station row, whose
  `stop_code` is its name; its platforms are 9003…9013). No padding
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

## Open questions for Louis

- The licence forbids the operator's trademarks "in association with Data".
  The integration shows "Barrie" only, but the repository and image are named
  `gladys-barrie-transit`. Keep it (descriptive: transit in Barrie), or
  rename to `gladys-barrie-buses` before the first release?

## Next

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
- Check the next service change (feed valid to 2026-12-26): new stops need
  `npm run update-stops` and a release.
- Not verified: a full day of polling against the live feeds.

## Next patch

Next patch (review r1 minors): back off to 5 min once a 404/410 outage is established; immediate specific message for empty/HTML/truncated 200; drop the template's dead code (camera, light, plug, weather, scenes, widgets); pin the 5-minute outage threshold with a test; state the licence acceptance in the setup text; other minors in _lots/lot31/reviews/barrie-transit-r1.md.
