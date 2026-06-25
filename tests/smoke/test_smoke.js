import { SMOKE_SLA } from '../../thresholds/sla.js';
import { getAuthToken } from '../../lib/helpers.js';
import { bookingFlow } from '../../scenarios/booking_flow.js';

export const options = {
  vus: 1,
  iterations: 3,
  thresholds: SMOKE_SLA,
};

export default function () {
  const token = getAuthToken();
  bookingFlow(token);
}
