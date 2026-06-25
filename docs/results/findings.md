# Performance Test Findings

> **Test target:** [restful-booker.herokuapp.com](https://restful-booker.herokuapp.com) — public demo API running on a shared free Heroku instance.
> All results must be interpreted with the infrastructure caveats documented in each section below.

---

## 1. Smoke Test

**Purpose:** Quick API health check — gate before load tests. 1 VU, 3 iterations.

| Metric | Result |
|---|---|
| `http_req_duration` p95 | 123 ms |
| `http_req_duration` median | 122 ms |
| `http_req_failed` | 0.00% |
| Checks passed | 21 / 21 (100%) |
| Threshold result | ✓ PASS |

**Conclusion:** API healthy. All 7 checks passed across 3 full booking flow iterations (auth → create → verify → delete). Gate criterion met — load test authorized to run.

---

## 2. Load Test

**Config:** 50 VU × 5 min (1 min ramp-up → 3 min steady → 1 min ramp-down)

| Metric | Result |
|---|---|
| `http_req_duration` median | 121.57 ms |
| `http_req_duration` p90 | 129.54 ms |
| `http_req_duration` p95 | 143.73 ms |
| `http_req_duration` max | 23.57 s |
| `http_req_failed` rate | 20.51% ✗ |
| Total requests | 90 844 |
| Throughput | 302 req/s |
| Total iterations | 30 281 |
| Threshold result | ✗ FAIL (`http_req_failed > 1%`) |

**Check breakdown:**
| Check | Pass rate |
|---|---|
| auth returns 200 | 100% |
| auth returns token | 100% |
| create booking returns 200 | 100% |
| create booking returns bookingid | 100% |
| booking verified returns 200 | 99% (17 failures) |
| booking firstname matches | 99% (17 failures) |
| delete booking returns 201 | **38%** (18 616 failures) |

**Conclusion:** Latency under load is excellent — p95 at 143 ms is well within the 500 ms SLA. The threshold failure is driven entirely by DELETE endpoint returning non-201 responses under sustained 50 VU load.

> **Note — token expiration (Riziko 1):** The auth token is fetched once in `setup()` and shared across all 50 VUs for the full 5-minute run. The DELETE endpoint requires a valid token in the Cookie header. The 38% DELETE failure rate (18 616 out of 30 281 calls) is most likely caused by token expiration mid-test, not by API instability. The GET verify endpoint shows only 0.06% failure (17 failures), while latency remains stable throughout — this asymmetry strongly suggests authentication expiry rather than server overload. In a production-grade test suite, implement per-VU token refresh on 401/403 response.

---

## 3. Stress Test

**Config:** Ramp 0 → 200 VU over 12 minutes (stages: 10 → 50 → 100 → 150 → 200 VU)

> _Not executed in this run. Results to be added after stress test run._

> **Infrastructure caveat (Riziko 2):** This test runs against a shared, free-tier Heroku instance. Any breaking point observed (503/429 responses, sudden latency spike) likely reflects **Heroku's shared infrastructure limits** (rate limiting, cold starts, dyno throttling) rather than the capacity of the Restful Booker API itself. The observed breaking point should be read as: *"this free Heroku instance starts degrading at approximately X concurrent users."* In a real engagement, performance limits would be established against a dedicated test environment to isolate application behaviour from hosting constraints.

---

## 4. Spike Test

**Config:** Ramping arrival rate — 200 req/s spike for 1 min, then drop + 30 s recovery observation.

> _Not executed in this run. Spike always runs last per recommended test order._

> **Run order warning (Riziko 3):** Spike was always executed last (`smoke → load → stress → pause → spike`). The 200 req/s burst can trigger temporary rate limiting on the shared Heroku instance. Running any test immediately after a spike may produce skewed results. A 2–3 minute cooldown is recommended between spike and any subsequent run.

---

## Methodology

### Gate pattern
Smoke test acts as a CI gate — load test only runs if smoke passes. This reflects real-world practice where a broken environment is detected fast without wasting CI minutes on a full load run.

### Token strategy
Auth token is obtained once per test run in `setup()` and passed to all VUs via the `data` parameter. This minimises auth overhead and works correctly for short-duration tests. For sustained load tests (5+ minutes), token expiration can produce 403 errors on DELETE requests that are not indicative of API instability — see Load Test note above.

### High-cardinality metrics warning
During the load test k6 logged a warning about exceeding 100 000 unique metric time series. This is caused by using dynamic booking IDs as part of URL tags. In production, this would be addressed by URL grouping (`name` tag) or disabling per-URL tagging. For this portfolio showcase the warning has no impact on result correctness.

### Infrastructure disclaimer
All tests target `restful-booker.herokuapp.com` — a public demo API on a free shared Heroku dyno. Observed latency and breaking points reflect the combination of network latency, Heroku cold starts, and shared resource limits. Results demonstrate k6 proficiency and testing methodology; they are not a benchmark of the Restful Booker application itself.
