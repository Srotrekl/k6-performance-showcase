import http from 'k6/http';
import { check, group } from 'k6';
import { BASE_URL, generateBooking } from '../lib/helpers.js';

export function bookingFlow(token) {
  const booking = generateBooking();
  let bookingId;

  group('create booking', () => {
    const res = http.post(
      `${BASE_URL}/booking`,
      JSON.stringify(booking),
      { headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' } },
    );
    check(res, {
      'create booking returns 200': (r) => r.status === 200,
      'create booking returns bookingid': (r) => r.json('bookingid') !== undefined,
    });
    if (res.status === 200) {
      bookingId = res.json('bookingid');
    }
  });

  // Guard: pod zátěží Heroku vrátí 5xx — nepokračuj s undefined ID
  if (!bookingId) return;

  group('verify booking', () => {
    const res = http.get(
      `${BASE_URL}/booking/${bookingId}`,
      { headers: { 'Accept': 'application/json' } },
    );
    check(res, {
      'booking verified returns 200': (r) => r.status === 200,
      'booking firstname matches': (r) => r.json('firstname') === booking.firstname,
    });
  });

  group('delete booking', () => {
    const res = http.del(
      `${BASE_URL}/booking/${bookingId}`,
      null,
      {
        headers: {
          'Content-Type': 'application/json',
          'Cookie': `token=${token}`,
        },
      },
    );
    check(res, {
      'delete booking returns 201': (r) => r.status === 201,
    });
  });
}
