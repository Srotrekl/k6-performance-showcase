# Contributing

## Adding a new test

1. Place test files under `tests/<type>/test_<name>.js`
2. Import thresholds from `thresholds/sla.js` — never hardcode SLA values inline
3. Use the shared flow from `scenarios/booking_flow.js` where possible
4. Add `handleSummary()` that writes to `docs/results/<name>_summary.json`
5. Run locally from the repo root before opening a PR:
   ```bash
   k6 run tests/<type>/test_<name>.js
   ```

## Commit style

Follow [Conventional Commits](https://www.conventionalcommits.org/):
`feat:`, `fix:`, `test:`, `docs:`, `ci:`

## PR checklist

- [ ] Test runs locally without errors
- [ ] Thresholds imported from `thresholds/sla.js`
- [ ] `handleSummary()` present and writes to `docs/results/`
- [ ] README updated if new scenario added
