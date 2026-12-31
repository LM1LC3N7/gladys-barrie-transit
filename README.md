# Barrie Bus Departures for Gladys

External integration for [Gladys Assistant](https://gladysassistant.com) that
brings the buses of the City of Barrie (Ontario) into your smart home:

- **next bus departures in real time** for every stop, completed with the
  timetable for the buses the City does not announce yet;
- **status of the main routes** (100 Red, 101 Blue, 400 Express), from the
  service alerts of the City.

**Nothing to configure, no key, no account:** the integration reads the
location of the house from Gladys and offers the closest stops in the
Discover tab, named the way people know them ("Barrie – Downtown Hub (11 →
Downtown Barrie Terminal)").

**Unofficial**: not affiliated with, nor endorsed by, the City of Barrie. Barrie Transit
and its logo are trademarks of the City of Barrie; they are not used (the licence of the
data excludes them): the name only says where the data comes from. Data: the City of
Barrie static and real-time GTFS, under the [Barrie GTFS
Licence](https://www.barrie.ca/services-payments/transportation-parking/barrie-transit/barrie-gtfs)
(non-exclusive, limited, **revocable**: the City may change or stop the feeds at any time
without notice; after 3 failed reads and 3 minutes, the integration then shows the outage
instead of the last values).

User documentation: [français](docs/fr.md) · [English](docs/en.md).

## What you get in Gladys

| Kind                  | Content                                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| Devices               | one per stop (minutes to wait, route, summary), one for the main routes (status + message each)       |
| Dashboard widgets     | departures board, main route status                                                                   |
| Scene triggers        | departure approaching (1–15 min), tracked live or also scheduled, route disrupted / restored / notice |
| Scene actions         | read the next departures of a stop, read the status of a main route                                   |
| Configuration buttons | find a stop by name                                                                                   |

Requires Gladys **5.3.0** or later.

## How it works

- **The stop table** (`gtfs/stops.json`, `gtfs/routes.json`, and the days without any
  service, `gtfs/quiet.json`) is generated
  from the City of Barrie static GTFS (`www.myridebarrie.ca/gtfs/google_transit.zip`)
  by `npm run update-stops` and ships with the image. It answers the stop
  search and the "near my home" suggestions without any request. The stop
  codes are the numbers of the signs (1 to 4 digits); the Allandale terminal
  is found by its platforms (9003 to 9013).
- **Departures**: the GTFS-Realtime TripUpdates
  (`www.myridebarrie.ca/gtfs/GTFS_TripUpdates.pb`, open, no key), read every
  30 s by default for every watched stop at once (the City rebuilds it every
  30 s; never read again under 27 s). A feed older than 10 minutes, or
  without a date, is not shown. It lists most trips hours ahead, not all, and
  leaves out the stops a trip does not serve (a detour).
- **The timetable** completes them (`src/api/board.js`), marked "~": one bus is one
  departure, paired by trip_id. It comes from
  [Transitous](https://transitous.org/sources/), one request per watched stop every
  half hour (48 a day; up to four times that for a rare route filtered at a busy
  terminal). Not answering, or not covering today: the list is said incomplete, and
  an empty one unknown, never "no departure". 999 means no departure, neither
  tracked nor scheduled, in the next 999 minutes.
- **Main route status**: the GTFS-Realtime service alerts
  (`www.myridebarrie.ca/gtfs/GTFS_ServiceAlerts.pb`), every 2 minutes.
- **Directions and stop descriptions**: the same timetable, kept for a day.
- **Politeness**: a User-Agent naming the integration, one read of each feed
  per interval whatever the number of stops, bodies bounded (8 MB), and a
  pause per source after a 429, a 5xx or no answer (1 minute doubling up to
  6 hours, `Retry-After` kept), saved in `/data/pauses.json`.
- **A feed withdrawn** (404, 410, a web page in its place) or refused: after 3 reads
  and 3 minutes, the devices show "unknown" and the status line says the feed is
  gone; it is read again after 5, 10, 30, then every 60 minutes.

## Development

```bash
npm install
npm test               # node --test, no network access
npm run lint           # ESLint
npm run format:check   # Prettier, as the CI runs it
npm run update-stops   # regenerate gtfs/ from the City of Barrie static GTFS
node scripts/mutants.mjs   # the mutants of scripts/mutants.json, each must fail a test
npx github:GladysAssistant/integration-store .   # store admission checks
```

The project follows the official
[integration template](https://github.com/GladysAssistant/integration-template-js):
Node 22+, ES modules, the Gladys SDK as the only runtime dependency, a Docker
image published to GHCR by the Release workflow. It shares its code with
[gladys-mississauga-transit](https://github.com/LM1LC3N7/gladys-mississauga-transit),
[gladys-hamilton-transit](https://github.com/LM1LC3N7/gladys-hamilton-transit),
[gladys-stm](https://github.com/LM1LC3N7/gladys-stm) and the other Canadian
networks: the network lives in `src/network.js`. See [CLAUDE.md](CLAUDE.md)
for the architecture and the conventions.

### Publishing a version

1. In GitHub: **Actions → Release → Run workflow**. It bumps the version
   everywhere, rolls the changelog, tags, builds the multi-arch image
   (`linux/amd64`, `linux/arm64`) and creates the GitHub Release.
2. The first time only: make the GHCR package **public**
   (`github.com/LM1LC3N7/gladys-barrie-transit/pkgs/container/gladys-barrie-transit`
   → Package settings → Change visibility). The store refuses an image it
   cannot pull.
3. Add the topic `gladys-assistant-integration` to the repository: the store
   indexer picks the integration up within the hour.

## Data and licences

- Stop list, real time and alerts: data of the City of Barrie, under the
  [Barrie GTFS Licence](https://www.barrie.ca/services-payments/transportation-parking/barrie-transit/barrie-gtfs)
  (non-exclusive, limited and revocable right to use, reproduce and
  redistribute the scheduled and real-time data; trademarks and copyrighted
  materials not granted; provided "as is" and "as available"; may be altered
  or withdrawn at any time without notice; laws of Ontario). Using the data
  means accepting these terms.
- Timetable, directions and stop descriptions:
  [Transitous](https://transitous.org/sources/) (free community service; the
  integration sends a User-Agent naming it, keeps a timetable half an hour and a
  description a day).
- Code: Apache License 2.0. Parts of `src/devices/` are adapted from
  [prohand/gladys-transport-commun-lyonnais](https://github.com/prohand/gladys-transport-commun-lyonnais)
  (Apache-2.0), see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
