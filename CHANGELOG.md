# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [0.1.2] - 2026-12-10

### Fixed

- Line status widget: the title showed "[object Object]".

## [0.1.1] - 2026-12-10

### Added

- First version, derived from gladys-mississauga-transit (the code base shared
  with gladys-hamilton-transit, gladys-stm and the other Canadian networks).
- Next departures of every Barrie bus stop, in real time, without any key or
  account (City of Barrie GTFS-Realtime TripUpdates), refreshed every 30 s by
  default.
- Status of the 100 Red, 101 Blue and 400 Express routes, from the service
  alerts of the City.
- The closest stops suggested from the house location; stop search by name
  or number, in the stop list shipped with the image.
- Headsigns read as the destination: "BEAR CREEK to Park Place" shows
  "Park Place".
- A frozen (older than 10 minutes) or undated real-time feed is not shown; a
  withdrawn feed (404, 410, empty) shows the outage and says so.
- Dashboard widgets, scene triggers and scene actions.
- A pause per source after a 429, a 5xx or no answer (1 minute doubling up to
  6 hours, `Retry-After` kept), saved in `/data`; bounded response bodies; the
  configuration read again on `connected` until Gladys answers.

[Unreleased]: https://github.com/LM1LC3N7/gladys-barrie-transit/compare/v0.1.2...HEAD
[0.1.2]: https://github.com/LM1LC3N7/gladys-barrie-transit/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/LM1LC3N7/gladys-barrie-transit/releases/tag/v0.1.1
