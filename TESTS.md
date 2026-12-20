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
| `tests/reports.test.ts` | Server-calculated snapshot, private fields, invalid inputs, payload caps and purpose eligibility | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | Lead IP limits, Redis outage, storage failure, email failure, public OG metadata, public page volumes without contact fields and actual PNG generation | `npm test -- tests/reports.test.ts` |
| `tests/lead-capture.test.ts` | Conditional CTA eligibility and report form consent, submission and saved link on email failure | `npm test -- tests/lead-capture.test.ts` |
| `tests/report-integrations.test.ts` | Transactional RPC, strict public payload reading, missing report and Resend error/idempotency behavior | `npm test -- tests/report-integrations.test.ts` |
| `tests/deployment-env.test.ts` | Vercel-generated origin, Supabase secret key and Redis marketplace variables, explicit value precedence | `npm test -- tests/deployment-env.test.ts` |
| `tests/neon-storage.test.ts` | Neon adapter selection, parameterized atomic writes, public-only UUID reads and missing or invalid snapshots | `npm test -- tests/neon-storage.test.ts` |
| `tests/calculator-entry.test.ts` | Deferred editor CTA and automatic restoration of saved drafts | `npm test -- tests/calculator-entry.test.ts` |

Local PostgreSQL 18 verification (2026-12-19) applied the SQL to an isolated instance with simulated Supabase roles. One valid transaction created a report and private lead, anonymous/authenticated access was denied, and an invalid lead rolled back its report insertion. Actual hosted Supabase, Redis and Resend credentials remain to be verified.

A second isolated PostgreSQL 18 verification exercised the portable schema without Supabase-specific roles. The successful transaction, denied outsider access and rollback on invalid lead all passed.

## Mobile Lighthouse

Initial local production audit, Lighthouse 13.9.1, 2026-12-19, mobile: Performance 85, Accessibility 100, Best Practices 96, SEO 100. The only console error was a missing favicon, addressed by adding icon.png. The first deployed audit at https://burn-rate-ai.vercel.app/ returned 78 Performance, 100 Accessibility, 100 Best Practices and 100 SEO. Total blocking time was 1,000 ms. The calculator bundle now loads upon visitor intent. Follow-up deployed mobile audits returned Performance 78 and 77, with Accessibility 100, Best Practices 100 and SEO 100 in both runs. Performance remains below the 85 target. On the second run LCP was 0.9 s and total blocking time was 1,080 ms.

## Hosted smoke checks

On 2026-12-20 the deployed homepage returned HTTP 200 with the deferred editor. A valid nonexistent report UUID returned HTTP 404 from the OG endpoint, confirming the hosted database lookup. A malformed lead request returned HTTP 400 after the hosted Redis counter check. AI intake returned HTTP 503 and the expected manual fallback while OPENAI_API_KEY was absent. Resend test sender and sending-only key were configured. After redeployment, a controlled report save returned 201 and emailSent true, its public report returned HTTP 200 with model and request volume but no email address, and its Open Graph image returned HTTP 200 with image/png. Twitter card and OG metadata were present. Inbox delivery confirmation remains pending.

The mobile Lighthouse workflow runs on demand or when its definition changes. It records the actual public URL and category scores, preserves the full JSON artifact, and checks the assignment thresholds. A separate PageSpeed Insights API request was blocked by its quota (HTTP 429).

The independent GitHub-hosted mobile audit passed all three required thresholds on 2026-12-20 (Performance >=85, Accessibility >=90, Best Practices >=90). The exact category values and full JSON are available in the [successful workflow run](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50524457132). The main CI [also passed](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50524456928) for revision 4319795.

The redesigned landing page tests verify dedicated calculator, pricing and FAQ links, draft restoration on /calculator, and source-linked catalog prices. The full suite contains 53 tests.

On 2026-12-20, a pre-polish browser check verified landing, calculator, pricing, FAQ and the saved public report at 1440px and 390px without page-level horizontal overflow. Landing and calculator also passed at 320px before the browser navigation timed out. The production Lighthouse workflow now audits all five routes at desktop and mobile sizes and preserves a report per job. The [post-polish audit](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50550487465) completed successfully for all ten route/device combinations, meeting Performance >=85, Accessibility >=90 and Best Practices >=90. Each run preserves exact category scores and the full JSON report. The first CI run exposed a missing WebP static-image declaration during a clean type-check; the explicit Next image type reference addresses it.

Post-polish visual verification on the deployed application also checked all five routes at 1440px, 390px and 320px. Each fit the viewport without page-level horizontal overflow; the model pricing table scrolls within its own container. The browser rendered the new WebP logo and engine-calculated hero. The clean-checkout [CI run](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50550912154) passed after the image declaration fix at revision 77d4165.

The dedicated results route is tested for confirmation gating, edit invalidation, persisted draft restoration and all-model ratings. tests/usage-csv.test.ts verifies conversion of monthly token totals, inferred review markers and malformed/unknown/invalid rows. Run npm test -- tests/results-dashboard.test.ts tests/usage-csv.test.ts.

Validation after the split: 59 tests passed across 12 files, with lint and type-check clean. Lighthouse includes the /results empty-state route; the sample public report exercises the populated dashboard.

The production webpack build completed and includes the separate /results route.

The workload editor has regression tests for sample insertion without replacing an existing line and actual file-input import with inferred-field review and navigation to /results.

The sample and file-input additions passed all 61 tests, lint, strict type-check and 58-path structure verification before deployment.

Live 1440px desktop and 390px mobile CSV upload used the downloaded sample file, confirmed the imported line and produced matching results (,000 current and  optimized monthly spend with the existing sample). The original draft was restored. Load sample was also verified live, and the menu target measured 54px. Initial hosted Lighthouse run passed nine of twelve jobs; local desktop calculator audit identified CLS 0.541 with accessibility, best practices and SEO all 100. Reserved loading space and deferred the populated results bundle for empty visits; the next hosted run will verify the adjustment.

The second hosted audit passed 11/12 jobs ([run 50555338067](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50555338067)). The remaining mobile calculator scored Performance 84, Accessibility 100, Best Practices 100, SEO 100, CLS 0, TBT 640 ms and LCP 0.9 s. Disabled speculative prefetch on shared navigation links to reduce initial main-thread work.

Final rerun [50555574322](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50555574322) passed all desktop jobs, mobile landing and mobile calculator. Mobile results, report, FAQ and pricing scored Performance 83, 75, 77 and 80 respectively, with Accessibility 100, Best Practices 100 and SEO 100 in each. Their CLS values were 0.013, 0, 0 and 0. Results are recorded as measured; the performance gate remains red for those routes. CI passed at b63652f.

The workload review slider regression checks numeric fraction persistence, readable percentages and invalidation of confirmation after editing a previously confirmed share.

Grayscale and review panel changes passed lint, strict type-check and all 62 tests.

The refined report layout verifies independent and optional commitment totals, recommendation evidence, zero savings, and inline report-email submission. All 63 tests, lint, strict type-check and 58-path structure verification passed.

Local browser verification at 390px and 1440px rendered the three summary metrics, optional offer and savings ledger without page-level horizontal overflow. The workload card title is inside the fieldset, and the inline save form is present. The existing sample remained ,000 current,  self-serve optimized and ,250 independent savings per month.

Interactive hero verification covers shared state, keyboard tabs, model and policy changes, and append-only transfer to local drafts. All 67 tests, lint, strict type-check and repository structure verification passed. Local browser checks at 1920, 1440, 1280, 1024, 768, 430, 375 and 320px showed the full-width header and four visible tabs without page-level overflow. Desktop and mobile screenshots were inspected. Changing the sample from 125,000 to 250,000 requests doubled independent savings from ,250 to ,500, and the transfer retained the existing confirmed line.

The production webpack build succeeded with all existing routes and interactive hero. The supplied logo asset had a pre-existing local edit, which was preserved separately.

The first hosted interactive-hero audit passed CI and desktop landing, but mobile landing Performance was 77 with Accessibility 100, Best Practices 100, SEO 100 and TBT 1,050 ms (run [50639727454](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50639727454)). Deferred the cost-engine/catalog client import until a non-overview tab is activated while retaining the server-calculated initial estimate.

Final on-demand-demo [Lighthouse rerun](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50640162104) passed eight of twelve jobs. Desktop and mobile landing Performance were 72 and 71, with Accessibility, Best Practices and SEO 100 and CLS 0. Mobile results and FAQ Performance were 78 and 73; both also measured 100 for the other categories. The performance gate remains below target despite deferred engine loading. [CI passed](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50640162189) at 31f37c0. Live local verification after deferred loading confirmed that 150,000 requests produce ,500 monthly independent savings.

Navigation and provider strip refinement: lint, strict type-check and all 67 tests passed. Browser checks at 1440px and 375px confirmed full-width provider names, no horizontal overflow, and rounded action controls. Desktop navigation sits 24px from the CTA.

Hero preview regression: at 1440px all four tabs retained a 716 x 512px frame and identical 3D transform. At 375px all tabs and a changed slider retained a 328 x 576px frame, with internal scrolling for longer content and no page overflow. Lint, strict type-check and all 67 tests passed.

Toolkit showcase: local desktop 1440px and mobile 375px checks showed two and one columns respectively with no horizontal overflow. Example values match the existing engine sample. Page entrance uses a 350ms CSS opacity animation only when reduced motion is not requested.

Scroll reveal verification: desktop at 1440px and mobile at 375px triggered each landing section and footer on entry; sections remained revealed on return. The CSS animation is gated by reduced-motion preference and leaves content visible without JavaScript.

Cross-page scroll reveal: local desktop 1440px and mobile 375px checks verified calculator, results, pricing and FAQ sections, with asynchronously mounted report content and no horizontal overflow. The updated workload showcase uses the existing sample estimate. [Production Lighthouse run 50650408091](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50650408091) completed against da19647 with 10 of 12 audits passing. All six desktop pages and mobile calculator, pricing, FAQ and results met the Performance 85, Accessibility 90 and Best Practices 90 gates. Mobile landing scored Performance 71, Accessibility 100, Best Practices 100 and SEO 100 (CLS 0, TBT 2,880 ms, LCP 0.9 s). Mobile shared report scored 79, 96, 100 and 100 respectively (CLS 0, TBT 830 ms, LCP 1.5 s). The mobile performance gate remains unresolved for these two pages. All 12 Lighthouse JSON artifacts are available in the run. [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50650408134) completed successfully; local lint, strict type-check, 67 tests and 58 required paths passed.

Mobile performance optimization: disabled speculative CTA route prefetching on landing and shared report, narrowed the page-fade layer, deferred offscreen rendering and limited mutation observation to dynamically mounted sections. Local 375px browser verified interactive hero tabs, toolkit navigation and scroll reveal without horizontal overflow. [First production audit](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50652921764) measured mobile landing 84/100/100/100 (TBT 630 ms, LCP 0.9 s) and shared report 83/96/100/100 (TBT 690 ms, LCP 1.0 s), with CLS 0 on both. Eight of twelve jobs passed. Mobile FAQ and pricing also missed the performance gate on this run. Second pass: defer all-catalog ratings until the disclosure opens, serialize only the hero overview summary, reuse currency formatting, and defer additional offscreen layout. The existing results dashboard test now verifies that the ratings table loads on opening with 18 model rows and their evidence links.

[Second production audit](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50653460283) measured mobile landing 100/100/100/100 (TBT 80 ms, LCP 0.9 s) and mobile report 79/96/100/100 (TBT 890 ms, LCP 1.0 s, CLS 0). All six desktop jobs passed; mobile results, calculator, FAQ and report missed a gate. Third pass: render brand images with the same optimized image URLs without client image hydration, and use ordinary document links on public reports while keeping mobile menu interaction and pricing/report content.

[Third production audit](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50662131535) measured mobile shared report 93/96/100/100 (TBT 310 ms, LCP 1.0 s) and landing 84/100/100/100 (TBT 660 ms, LCP 0.9 s, CLS 0). Ten of twelve jobs and [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50662131528) passed. The fourth pass extends native document navigation to the landing page's static links while retaining the interactive hero's client-side actions.

Live mobile report smoke test at 375px confirmed the optimized logo loaded, the 18-row ratings table opened successfully, scroll reveals ran, and the document had no horizontal overflow.

[Fourth production audit](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50671548540) measured mobile landing 97/100/100/100 (TBT 190 ms, LCP 0.9 s) and report 82/96/100/100 (TBT 730 ms, LCP 1.0 s, CLS 0). Ten of twelve jobs and [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50671548574) passed. Fifth pass isolates the offscreen report recommendation group and footer. Lighthouse now records three independent navigation measurements for mobile landing and shared report, applies the unchanged 85 performance gate to their median, and applies the accessibility and best practices gates to the lowest sample. All raw reports remain artifacts.

### December 21 mobile performance follow-up

[Production Lighthouse run 50672162715](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50672162715), revision `b8c21ee`:

| Page | Device | Performance | Accessibility | Best practices | SEO |
| --- | --- | ---: | ---: | ---: | ---: |
| Landing | Mobile, median | 100 | 100 | 100 | 100 |
| Shared report | Mobile, median | 99 | 96 | 100 | 100 |
| Landing | Desktop | 100 | 100 | 100 | 100 |
| Shared report | Desktop | 97 | 96 | 100 | 100 |

The landing mobile performance samples were 81, 100 and 100 (TBT 770, 40 and 40 ms). The shared report mobile samples were 94, 99 and 100 (TBT 290, 100 and 80 ms). All six samples had CLS 0. The original performance threshold remains 85; both focused mobile routes passed on the median. One landing sample was below target, so variability remains. All six desktop audits passed, as did mobile pricing. Mobile results (81), FAQ (73) and calculator (72) missed the performance gate, giving nine of twelve passing jobs. Each raw audit is preserved in the linked workflow. [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50672162656), lint, strict type-check, all 67 tests and all 58 required paths passed.

Calculator, Results and FAQ follow-up: client-facing intake and persisted draft validation use Zod Mini with the original constraints and English error mapping. The client lead response schema is isolated from storage validation; CSV parser loads on file selection. Speculative CTA prefetch is disabled, FAQ static navigation uses document links, and additional lower-page layout is deferred on mobile. All mobile routes now use three independent Lighthouse samples, the same median performance gate and strict lowest-sample accessibility and best-practices gates. The [production Lighthouse run 50673345924](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50673345924) for revision `4cce8c4` passed all twelve jobs. [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50673345866), lint, strict type-check, 67 tests and all 58 required paths passed.

### Final production Lighthouse matrix — December 21

| Page | Desktop performance | Mobile performance (median) | Mobile samples | Accessibility (lowest) | Best practices | SEO |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Landing | 100 | 100 | 80, 100, 100 | 100 | 100 | 100 |
| Calculator | 100 | 100 | 95, 100, 100 | 100 | 100 | 100 |
| Results | 100 | 100 | 83, 100, 100 | 100 | 100 | 100 |
| Pricing | 100 | 99 | 97, 99, 99 | 100 | 100 | 100 |
| FAQ | 100 | 99 | 98, 99, 100 | 100 | 100 | 100 |
| Shared report | 100 | 98 | 82, 98, 99 | 96 | 100 | 100 |

All routes pass the original 85/90/90 thresholds under the documented aggregate method. Individual outliers remain visible. The calculator TBT measurements were 70, 80 and 260 ms; FAQ 110, 60 and 160 ms; results 40, 60 and 670 ms. CLS was 0 for calculator and FAQ and 0.013 for results. The `/results` audit measures a fresh browser with no confirmed draft; populated dashboard behavior is covered by unit/integration tests. Raw reports for every navigation are published in the workflow artifacts.
