import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import { SLA } from '../../thresholds/sla.js';
import { getAuthToken } from '../../lib/helpers.js';
import { bookingFlow } from '../../scenarios/booking_flow.js';

export const options = {
  stages: [
    { duration: '1m', target: 50 },  // ramp up
    { duration: '3m', target: 50 },  // steady state
    { duration: '1m', target: 0 },   // ramp down
  ],
  thresholds: SLA,
};

// Auth token získán jednou v setup(), sdílen mezi VU přes data
export function setup() {
  return { token: getAuthToken() };
}

export default function (data) {
  bookingFlow(data.token);
}

// Spouštět z rootu repa: k6 run tests/load/test_booking_load.js
// handleSummary zapíše do docs/results/ relativně k working directory
export function handleSummary(data) {
  return {
    'docs/results/load_summary.json': JSON.stringify(data, null, 2),
    'docs/results/load_summary.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
