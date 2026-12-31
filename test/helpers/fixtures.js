// -----------------------------------------------------------------------------
// Payloads shared by the suites. The Transitous ones follow
// api.transitous.org (trimmed to the fields the integration reads); the
// alerts are GTFS-Realtime, encoded by the test encoder.
//
// Stops are network landmarks of the stop table (gtfs/stops.json), where the
// stop code is the stop_id (1 to 4 digits, no padding):
//   1      Downtown Hub (west side)                   (routes 11, 2A, 101…)
//   335    Georgian College                           (route 10)
//   777    Park Place                                 (400, 8B, 7A…)
//   330    Georgian College                           (400, 100, 101…)
//   9003   Barrie Allandale Transit Terminal Platform 3   (8A)
// The terminal itself ("Barrie Allandale Transit Terminal", a station whose
// stop_code is its name) is left out of the table.
// Route ids are the labels riders read ("11", "8A", "400"). The routes of
// the lines device are 100 (Red), 101 (Blue) and 400 (Express).
// -----------------------------------------------------------------------------

import { NETWORK } from '../../src/network.js';
import { encodeFeed } from './gtfsRealtimeEncoder.js';

// --- Service alerts ------------------------------------------------------------

/** The route_id of a line of NETWORK.lines. */
export const routeOf = (lineId) => NETWORK.lines.find((line) => line.id === lineId).routeIds[0];

/** An alert about a whole route. */
export function lineAlert(lineId, text = '400 Express: detour on Bayfield Street.', extra = {}) {
  return {
    effect: 1, // NO_SERVICE
    severity: 3,
    informedEntities: [{ agencyId: '1', routeId: routeOf(lineId) }],
    headerText: [{ text, language: 'en' }],
    ...extra,
  };
}

/**
 * An alerts feed, encoded. Dated now by default: a feed older than 10 minutes
 * makes every line unknown (src/api/lines.js).
 */
export function alertsFeed(alerts = [], timestamp = Math.floor(Date.now() / 1000)) {
  return encodeFeed({
    timestamp,
    entities: alerts.map((alert, index) => ({ id: `alert-${index}`, alert })),
  });
}

// --- Transitous ---------------------------------------------------------------

/**
 * /v5/stoptimes for one stop: departures `minutes` from `now` (ms). The
 * default route is the 17, leaving from Downtown Hub.
 */
export function stopTimesPayload(now, entries) {
  const iso = (ms) => new Date(ms).toISOString();
  const prefix = NETWORK.transitousPrefix;
  return {
    stopTimes: entries.map(
      (
        {
          minutes,
          routeId = '11',
          shortName = '11',
          headsign = 'Downtown',
          stopId = '1',
          delayMinutes = 0,
          cancelled = false,
          realTime = false,
          pickupType = 'NORMAL',
          tripId,
          date = '20261011',
          startTime = '04:31',
        },
        index,
      ) => ({
        place: {
          name: 'Downtown Hub',
          stopId: `${prefix}${stopId}`,
          departure: iso(now + (minutes + delayMinutes) * 60_000),
          scheduledDeparture: iso(now + minutes * 60_000),
          pickupType,
        },
        realTime,
        headsign,
        tripId: `${date}_${startTime}_${prefix}${tripId ?? `T${index}`}`,
        routeId: `${prefix}${routeId}`,
        routeShortName: shortName,
        cancelled,
        tripCancelled: false,
      }),
    ),
  };
}
