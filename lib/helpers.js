import http from 'k6/http';
import { check, fail } from 'k6';

export const BASE_URL = 'https://restful-booker.herokuapp.com';

const FIRST_NAMES = ['Alice', 'Bob', 'Carol', 'David', 'Eve', 'Frank', 'Grace', 'Hank'];
const LAST_NAMES = ['Smith', 'Jones', 'Brown', 'Taylor', 'Wilson', 'Davis', 'Clark', 'Lewis'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start, end) {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return d.toISOString().split('T')[0];
}

export function generateBooking() {
  const checkin = randomDate(new Date('2025-01-01'), new Date('2025-06-01'));
  const checkout = randomDate(new Date('2025-06-02'), new Date('2025-12-31'));
  return {
    firstname: randomItem(FIRST_NAMES),
    lastname: randomItem(LAST_NAMES),
    totalprice: Math.floor(Math.random() * 500) + 50,
    depositpaid: true,
    bookingdates: { checkin, checkout },
    additionalneeds: 'Breakfast',
  };
}

export function getAuthToken() {
  const res = http.post(
    `${BASE_URL}/auth`,
    JSON.stringify({ username: 'admin', password: 'password123' }),
    { headers: { 'Content-Type': 'application/json' } },
  );

  const ok = check(res, {
    'auth returns 200': (r) => r.status === 200,
    'auth returns token': (r) => r.json('token') !== undefined && r.json('token') !== 'Invalid UserName and Password',
  });

  if (!ok) {
    fail(`getAuthToken failed — status: ${res.status}, body: ${res.body}`);
  }

  return res.json('token');
}
