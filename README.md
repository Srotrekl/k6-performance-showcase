# k6 Performance Showcase

[![Performance Tests](https://github.com/Srotrekl/k6-performance-showcase/actions/workflows/performance.yml/badge.svg)](https://github.com/Srotrekl/k6-performance-showcase/actions/workflows/performance.yml)
[![k6](https://img.shields.io/badge/k6-performance-7D64FF?logo=k6)](https://k6.io/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

End-to-end k6 performance testing suite against a live REST API — smoke gate, sustained load, stress ramp, and spike scenarios with CI/CD integration and written findings. Smoke and load results are recorded. Stress and spike results are not recorded yet.

---

## Why I built this

Functional tests show that an API works for one user, not how it behaves under load. I built this project to learn how to define pass criteria for response time and error rate in k6 and how to interpret the results.

---

## What this demonstrates

| Skill | How it shows up |
|---|---|
| Test pyramid | Smoke → Load → Stress → Spike, each with a defined purpose |
| CI gate pattern | GitHub Actions: smoke runs on push and pull request. The load test is started manually and only after smoke passes |
| Threshold-based SLA | `thresholds/sla.js` — p95 < 500 ms, error rate < 1% |
| Shared scenario reuse | `scenarios/booking_flow.js` imported by all four test types |
| Setup/teardown pattern | Token fetched once in `setup()`, shared across all VUs via `data` |
| HTML + JSON reporting | `handleSummary()` writes `docs/results/` on every run |
| Critical thinking | `findings.md` distinguishes infrastructure limits from API behaviour |

---

## Tech Stack

| Tool | Role |
|---|---|
| [k6](https://k6.io/) v2.0 | Load testing engine |
| [k6-reporter](https://github.com/benc-uk/k6-reporter) | HTML summary reports |
| [Restful Booker](https://restful-booker.herokuapp.com) | Live REST API test target |
| GitHub Actions | CI/CD pipeline (smoke on push, load on manual run) |

---

## Project Structure

```
k6-performance-showcase/
├── .github/workflows/performance.yml  # CI: smoke on push, load on manual run
├── tests/
│   ├── smoke/test_smoke.js            # 1 VU, 3 iterations — API health check
│   ├── load/test_booking_load.js      # 50 VU × 5 min
│   ├── stress/test_booking_stress.js  # ramp 0→200 VU
│   └── spike/test_booking_spike.js    # sudden 200 req/s via ramping-arrival-rate
├── scenarios/booking_flow.js          # shared: auth → create → verify → delete
├── lib/helpers.js                     # data generator, auth token, BASE_URL
├── thresholds/sla.js                  # SLA constants (p95<500ms, error rate<1%)
└── docs/results/findings.md           # results and methodology notes
```

---

## Quick Start

**Prerequisite:** [k6 installed](https://k6.io/docs/getting-started/installation/)

```bash
git clone https://github.com/Srotrekl/k6-performance-showcase.git
cd k6-performance-showcase

# 1. Smoke test (verify API is alive — must pass before anything else)
k6 run tests/smoke/test_smoke.js

# 2. Load test (generates docs/results/load_summary.html + .json)
k6 run tests/load/test_booking_load.js

# 3. Stress test (ramps to 200 VU — run before spike)
k6 run tests/stress/test_booking_stress.js

# 4. Spike test — ALWAYS LAST
#    Spike (200 req/s) can trigger a temporary Heroku ban.
#    If you run another test immediately after, wait 2–3 minutes first.
k6 run tests/spike/test_booking_spike.js
```

> **Recommended order:** `smoke → load → stress → (pause) → spike`
> Spike always last — it can cause temporary rate limiting on the shared Heroku instance that would skew results of subsequent runs.

> All tests must be run from the **repo root** — `handleSummary()` writes output to `docs/results/` relative to the working directory.

---

## Test Scenarios

| Test | VUs | Duration | Executor | SLA tier |
|---|---|---|---|---|
| Smoke | 1 | ~2 s | shared-iterations (3) | SMOKE_SLA |
| Load | 0 → 50 → 0 | 5 min | ramping-vus | SLA |
| Stress | 0 → 200 | 12 min | ramping-vus | STRESS_SLA |
| Spike | 200 req/s burst | ~2 min | ramping-arrival-rate | STRESS_SLA |

---

## Thresholds / SLA

Defined in [`thresholds/sla.js`](thresholds/sla.js) and imported by every test:

| Metric | Threshold |
|---|---|
| `http_req_duration` p95 | < 500 ms |
| `http_req_duration` p99 | < 1500 ms |
| `http_req_failed` rate | < 1% |

Smoke test uses relaxed thresholds (p95 < 2000 ms, error rate < 5%).

---

## Findings

See [`docs/results/findings.md`](docs/results/findings.md) for full analysis.

**Key numbers from local run (2026-06-25):**

| Test | p95 latency | Error rate | Result |
|---|---|---|---|
| Smoke | 123 ms | 0.00% | ✓ PASS |
| Load (50 VU × 5 min) | 143 ms | 20.51%\* | ✗ FAIL threshold |

\* Error rate driven by DELETE 401/403 — likely token expiration during 5-minute run, not API instability. GET verify shows only 0.06% failure; latency stable throughout. See [findings.md](docs/results/findings.md) for full analysis.

A later CI run on 2026-11-28 finished the load test with a 0% error rate, so the cause of the delete failures is not confirmed.

---

## What I learned

- Latency alone is not enough. In the 50 VU load run the p95 stayed within the target while many delete checks failed.
- Keeping thresholds in one shared file gives every test type explicit and consistent pass criteria.
- Putting dynamic booking IDs into URLs creates a very large number of metric series. k6 warned about it, and grouping URLs with the `name` tag addresses it.

## How I built it

This is a self-study project built with AI assistance (Claude Code). I designed the test scenarios, gave the instructions, and reviewed and verified the results.

## What I'd improve next

- Confirm why delete requests failed (token expiry is only a hypothesis) by logging status codes and refreshing the token during the run.
- Run the stress and spike tests, preferably against a local instance, and add the results to the findings.

---

## Author

**Štěpán Rotrekl**, QA Tester
[LinkedIn](https://www.linkedin.com/in/%C5%A1t%C4%9Bp%C3%A1n-rotrekl-41ba2b252) · [GitHub](https://github.com/Srotrekl)
