import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import { STRESS_SLA } from '../../thresholds/sla.js';
import { getAuthToken } from '../../lib/helpers.js';
import { bookingFlow } from '../../scenarios/booking_flow.js';

export const options = {
  stages: [
    { duration: '2m', target: 10 },   // warm up
    { duration: '2m', target: 50 },   // moderate load
    { duration: '2m', target: 100 },  // high load
    { duration: '2m', target: 150 },  // very high load
    { duration: '2m', target: 200 },  // peak — hledáme breaking point
    { duration: '2m', target: 0 },    // ramp down
  ],
  thresholds: STRESS_SLA,
};

export function setup() {
  return { token: getAuthToken() };
}

export default function (data) {
  bookingFlow(data.token);
}

// Spouštět z rootu repa: k6 run tests/stress/test_booking_stress.js
export function handleSummary(data) {
  return {
    'docs/results/stress_summary.json': JSON.stringify(data, null, 2),
    'docs/results/stress_summary.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
