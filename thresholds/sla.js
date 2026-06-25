export const SLA = {
  http_req_duration: ['p(95)<500', 'p(99)<1500'],
  http_req_failed: ['rate<0.01'],
};

export const STRESS_SLA = {
  http_req_duration: ['p(95)<2000', 'p(99)<5000'],
  http_req_failed: ['rate<0.10'],
};

export const SMOKE_SLA = {
  http_req_duration: ['p(95)<2000'],
  http_req_failed: ['rate<0.05'],
};
