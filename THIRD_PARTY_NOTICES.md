# Third-party notices

Barrie Bus Departures for Gladys (gladys-barrie-transit)
Copyright 2026 the gladys-barrie-transit contributors, Apache License 2.0
(see LICENSE).

## Code

This product includes software adapted from:

- gladys-transport-commun-lyonnais
  (https://github.com/prohand/gladys-transport-commun-lyonnais), licensed
  under the Apache License 2.0: src/devices/pollSchedule.js, stateCache.js,
  readings.js, featureRange.js, publish.js, refreshLoop.js, and the
  structure of index.js, src/devices/index.js, src/scenes/ and src/widgets/.
- integration-template-js
  (https://github.com/GladysAssistant/integration-template-js), licensed
  under the Apache License 2.0: the GitHub workflows, the release script, the
  Dockerfile and the lint configuration.
- gladys-mississauga-transit, gladys-hamilton-transit
  (https://github.com/LM1LC3N7/gladys-mississauga-transit), gladys-stm and
  their sister integrations, licensed under the Apache License 2.0: the rest
  of the code.

The only runtime dependency, @gladysassistant/integration-sdk, is licensed
under the Apache License 2.0.

## Data

This product includes data derived from the City of Barrie static GTFS
(gtfs/stops.json, gtfs/routes.json, gtfs/quiet.json), under the Barrie GTFS Licence:
https://www.barrie.ca/services-payments/transportation-parking/barrie-transit/barrie-gtfs

The licence grants a non-exclusive, limited and revocable right to use,
reproduce and redistribute the data (scheduled and real-time). The data are
provided "as is" and "as available", without warranty of any kind; the City
of Barrie keeps title to them and may alter them or stop providing them at
any time without notice. Anyone receiving these data from this software is
bound by the same licence. No trademark or copyrighted material of the City
is used.

Data sources (not distributed with this software), listed on the page above:

- City of Barrie static GTFS (https://www.myridebarrie.ca/gtfs/google_transit.zip);
- City of Barrie GTFS-Realtime trip updates and service alerts
  (https://www.myridebarrie.ca/gtfs/GTFS_TripUpdates.pb,
  https://www.myridebarrie.ca/gtfs/GTFS_ServiceAlerts.pb), under the same
  licence;
- Transitous (https://transitous.org/sources/), community routing service
  built on the published timetables and OpenStreetMap (© OpenStreetMap
  contributors, ODbL).

## Trademarks

Barrie Transit and its logo are trademarks of the City of Barrie; this
integration is unofficial, not affiliated with nor endorsed by the City, and
uses neither its marks nor its logos.
