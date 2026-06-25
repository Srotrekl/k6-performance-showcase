import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import { STRESS_SLA } from '../../thresholds/sla.js';
import { getAuthToken } from '../../lib/helpers.js';
import { bookingFlow } from '../../scenarios/booking_flow.js';

export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-arrival-rate',
      startRate: 0,
      timeUnit: '1s',
      preAllocatedVUs: 200,
      maxVUs: 300,
      stages: [
        { duration: '10s', target: 200 }, // náhlý spike na 200 req/s
        { duration: '1m', target: 200 },  // udržíme spike
        { duration: '10s', target: 0 },   // okamžitý drop
        { duration: '30s', target: 0 },   // sledujeme recovery
      ],
    },
  },
  thresholds: STRESS_SLA,
};

export function setup() {
  return { token: getAuthToken() };
}

export default function (data) {
  bookingFlow(data.token);
}

// Spouštět z rootu repa: k6 run tests/spike/test_booking_spike.js
export function handleSummary(data) {
  return {
    'docs/results/spike_summary.json': JSON.stringify(data, null, 2),
    'docs/results/spike_summary.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}
