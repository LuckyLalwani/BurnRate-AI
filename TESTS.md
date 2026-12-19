# Tests

## Running the Suite

```sh
npm test
```

## Automated Test Inventory

| File | Coverage | How to run |
| --- | --- | --- |
| `tests/cost-engine.test.ts` | Baseline input and output costs | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Per-task quality filters and frontier routing exclusion | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Compatible batch and cache rates on the replacement model with independent writes | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Batch discounts apply to eligible traffic only | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Cache discounts apply only to standard traffic without a verified batch cache rate | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Cached standard can beat uncached batch for an eligible cohort | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Routing keeps the original model on the rest and applies batch once per traffic stream | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Cache write charges, prefix minimum, and single-use handling | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Two cold requests for direct DeepSeek common-prefix detection | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Commitment applied once after provider savings with a separate pre-commitment total | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Long-context rate thresholds and whole-request billing | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Model context limits filter replacement options | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Multi-line reconciliation, deterministic output, and zero usage | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Six billing providers and correct attribution of hosted pricing | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | Invalid counts, shares, and current-model context limits | `npm test -- tests/cost-engine.test.ts` |
| `tests/intake-schema.test.ts` | Accepts valid structured lines with inferred-field markers | `npm test -- tests/intake-schema.test.ts` |
| `tests/intake-schema.test.ts` | Rejects malformed lines and invalid counts or shares | `npm test -- tests/intake-schema.test.ts` |
| `tests/intake-schema.test.ts` | Rejects unsupported model and provider combinations | `npm test -- tests/intake-schema.test.ts` |
| `tests/intake-route.test.ts` | returns validated editable lines with inferred fields and settles confirmed usage | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | rejects empty, malformed, oversized and chunked bodies before paid calls | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | isolates trusted IP buckets and ignores user IP headers outside Vercel | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | fails closed on unsupported configuration, exhausted budget or unavailable Redis | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | holds reservations across concurrent provider failures until the UTC budget resets | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | declines invalid model output, refusal, truncation and upstream errors | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | returns manual fallback on timeout and retains the unconfirmed charge | `npm test -- tests/intake-route.test.ts` |
| `tests/workload-editor.test.ts` | Manual entry, validation, multiple lines, reload persistence and independent removal | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | AI extraction appends lines, marks inference and confirms edits | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | Three fallback cases: server manual response, network failure and invalid response | `npm test -- tests/workload-editor.test.ts` |
| `tests/results-dashboard.test.ts` | Confirmation gate, multiple lines, invalidation and recalculation after edits | `npm test -- tests/results-dashboard.test.ts` |
| `tests/results-dashboard.test.ts` | Valid and invalid restored confirmed drafts | `npm test -- tests/results-dashboard.test.ts` |
| `tests/results-dashboard.test.ts` | Exact displayed totals, per-line options with evidence links and all lever contributions | `npm test -- tests/results-dashboard.test.ts` |
| `tests/results-dashboard.test.ts` | Zero-volume results and zero-width chart bars | `npm test -- tests/results-dashboard.test.ts` |
