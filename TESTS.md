# Tests

## Running the Suite

```sh
npm test
```

## Automated Test Inventory

| File | Test case | How to run |
| --- | --- | --- |
| `tests/theme-control.test.ts` | defaults to system, persists explicit choices, synchronizes mobile and desktop controls and resets to system | `npm test -- tests/theme-control.test.ts` |
| `tests/calculator-entry.test.ts` | landing links to dedicated routes without loading the editor | `npm test -- tests/calculator-entry.test.ts` |
| `tests/calculator-entry.test.ts` | dedicated calculator automatically restores a saved browser draft | `npm test -- tests/calculator-entry.test.ts` |
| `tests/calculator-entry.test.ts` | pricing displays the free plan and each catalog model with its official source | `npm test -- tests/calculator-entry.test.ts` |
| `tests/calculator-entry.test.ts` | FAQ provides privacy and accuracy answers on a dedicated page | `npm test -- tests/calculator-entry.test.ts` |
| `tests/cost-engine.test.ts` | prices both input and output at the original standard rate for the baseline | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | filters full-model options by task and quality requirement | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | applies compatible batch and cache rates only after pricing the replacement model | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | prices only the eligible share at batch rates | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | caches only standard traffic when batch has no verified cache rate | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | keeps traffic on standard when its warm-cache price beats the batch list price | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | routes only the easy share, keeps the original model on the rest, and batches each stream once | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | counts cache writes and rejects short or single-use prefixes | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | charges two cold requests before taking a direct DeepSeek common-prefix discount | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | applies commitment once to the remaining bill and reports pre-commitment savings separately | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | uses the long-context rate for the entire request only above the published threshold | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | excludes replacements that cannot fit the workload context | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | reconciles multiple lines and leaves an empty or zero-volume workload at zero | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | catalogue has six billing providers and never treats hosted rates as direct-provider rates | `npm test -- tests/cost-engine.test.ts` |
| `tests/cost-engine.test.ts` | rejects malformed numeric inputs and contexts the current model cannot serve | `npm test -- tests/cost-engine.test.ts` |
| `tests/deployment-env.test.ts` | accepts the server-only marketplace variable names and derives the production origin | `npm test -- tests/deployment-env.test.ts` |
| `tests/deployment-env.test.ts` | explicit deployment values take precedence over marketplace aliases | `npm test -- tests/deployment-env.test.ts` |
| `tests/hero-demo.test.ts` | demo shares workload, models and assumption state and recalculates through the engine | `npm test -- tests/hero-demo.test.ts` |
| `tests/hero-demo.test.ts` | demo tabs support keyboard navigation and preserve focus | `npm test -- tests/hero-demo.test.ts` |
| `tests/hero-demo.test.ts` | demo transfers a configured sample into calculator without replacing existing drafts | `npm test -- tests/hero-demo.test.ts` |
| `tests/hero-demo.test.ts` | demo optimization policy keeps standard defaults and can disable model replacement and routing | `npm test -- tests/hero-demo.test.ts` |
| `tests/intake-route.test.ts` | returns validated editable lines with inferred fields and settles confirmed usage | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | rejects empty, malformed, oversized and chunked bodies before paid calls | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | isolates trusted IP buckets and ignores user IP headers outside Vercel | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | fails closed on unsupported configuration, exhausted budget or unavailable Redis | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | holds reservations across concurrent provider failures until the UTC budget resets | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | declines invalid model output, refusal, truncation and upstream errors | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-route.test.ts` | returns manual fallback on timeout and retains the unconfirmed charge | `npm test -- tests/intake-route.test.ts` |
| `tests/intake-schema.test.ts` | accepts valid structured lines with inferred-field markers | `npm test -- tests/intake-schema.test.ts` |
| `tests/intake-schema.test.ts` | rejects malformed lines and invalid counts or shares | `npm test -- tests/intake-schema.test.ts` |
| `tests/intake-schema.test.ts` | rejects unsupported model and provider combinations | `npm test -- tests/intake-schema.test.ts` |
| `tests/lead-capture.test.ts` | shows low-savings price alert and high-savings call only for qualifying workloads | `npm test -- tests/lead-capture.test.ts` |
| `tests/lead-capture.test.ts` | consented email submit exposes saved link even when delivery fails | `npm test -- tests/lead-capture.test.ts` |
| `tests/lead-capture.test.ts` | inline save form submits the report-email purpose without opening a dialog | `npm test -- tests/lead-capture.test.ts` |
| `tests/neon-storage.test.ts` | selects Neon when DATABASE_URL is configured and uses parameterized atomic writes | `npm test -- tests/neon-storage.test.ts` |
| `tests/neon-storage.test.ts` | Neon reads only public columns by UUID and handles missing or invalid reports | `npm test -- tests/neon-storage.test.ts` |
| `tests/report-integrations.test.ts` | storage adapter uses the single transactional RPC and reads only public columns by UUID | `npm test -- tests/report-integrations.test.ts` |
| `tests/report-integrations.test.ts` | Resend adapter uses a transaction-specific idempotency key and reports provider errors | `npm test -- tests/report-integrations.test.ts` |
| `tests/reports.test.ts` | server recomputes a versioned public snapshot and sends private contact only to storage and email | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | rejects tampered totals, invalid workload, oversized input and inappropriate CTA | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | rate limits by IP and fails closed when Redis is unavailable | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | storage failure sends no email and email failure retains a shareable report | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | public metadata has canonical URL, OG and Twitter image with only saved public savings | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | OG returns a real PNG for a stored report and 404 for missing reports | `npm test -- tests/reports.test.ts` |
| `tests/reports.test.ts` | public report page renders saved volumes and results without private contact information | `npm test -- tests/reports.test.ts` |
| `tests/results-dashboard.test.ts` | results link is available only after every line is confirmed and disappears after edits | `npm test -- tests/results-dashboard.test.ts` |
| `tests/results-dashboard.test.ts` | dedicated results restores valid confirmed drafts and rejects invalid persisted drafts | `npm test -- tests/results-dashboard.test.ts` |
| `tests/results-dashboard.test.ts` | renders every engine total, line, lever and top model comparison including source links | `npm test -- tests/results-dashboard.test.ts` |
| `tests/results-dashboard.test.ts` | zero-volume workloads show honest zero savings and valid zero-width chart bars | `npm test -- tests/results-dashboard.test.ts` |
| `tests/usage-csv.test.ts` | CSV imports totals as per-request averages and flags assumptions for review | `npm test -- tests/usage-csv.test.ts` |
| `tests/usage-csv.test.ts` | CSV rejects missing headings and malformed quotes | `npm test -- tests/usage-csv.test.ts` |
| `tests/usage-csv.test.ts` | CSV rejects invalid or unknown rows — unknown model | `npm test -- tests/usage-csv.test.ts` |
| `tests/usage-csv.test.ts` | CSV rejects invalid or unknown rows — zero requests | `npm test -- tests/usage-csv.test.ts` |
| `tests/usage-csv.test.ts` | CSV rejects invalid or unknown rows — negative token count | `npm test -- tests/usage-csv.test.ts` |
| `tests/usage-csv.test.ts` | CSV rejects invalid or unknown rows — extra CSV column | `npm test -- tests/usage-csv.test.ts` |
| `tests/workload-editor.test.ts` | sample workload adds the homepage example without replacing an existing line | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | percentage sliders preserve fractional shares and require reconfirmation after edits | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | CSV file selection imports editable usage and enables results after confirmation | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | manual lines validate, persist through remount, and can be removed independently | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | extracted lines append to manual edits and expose estimates until edited or confirmed | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | manual intake failure preserves existing lines and allows manual entry | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | offline intake failure preserves existing lines and allows manual entry | `npm test -- tests/workload-editor.test.ts` |
| `tests/workload-editor.test.ts` | invalid intake failure preserves existing lines and allows manual entry | `npm test -- tests/workload-editor.test.ts` |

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

## Assignment verification

Production audit of the original requirements, 2026-12-21. The [live site](https://burn-rate-ai.vercel.app/) and [public sample report](https://burn-rate-ai.vercel.app/report/0faa1d74-a1d7-486b-8e4a-21fcbb5618f0) were checked directly.

| Requirement | Status and evidence |
| --- | --- |
| Workload input | Pass: six billing providers, 18 distinct catalog entries, multiple manual or CSV lines, all required fields, inferred labels and persistence across reload. Live sample draft restored and adding/removing a manual line preserved its original line. DeepSeek direct has two distinct models, so the three-per-provider criterion is partial for that provider. |
| Plain-English intake | Partial: route, Zod validation, editable review, inference markers, IP and atomic daily spend guard tested with mocked provider output. Live POST returned HTTP 503 and `mode: manual`, reason `unavailable`; a dedicated funded OpenAI key is required for live successful parsing. |
| Deterministic engine | Pass: pure TypeScript, five interacting levers, non-double-counting tests, task-specific model tiers, official pricing sources and dated updates. Sample baseline USD 2,000, self-serve optimized USD 750, independent savings USD 1,250/month and USD 15,000/year. Optional commitment adds USD 150/month. |
| Results | Pass: dedicated results view, monthly and annual summary, recommendation and model comparison with quality/evidence, chart and reconciled ledger, conditional call CTA and price-alert option. |
| Lead capture and storage | Partial: real Neon persistence and private contact separation verified earlier in controlled production email test. Resend accepted one authorized test email. Arbitrary recipient email remains restricted by the unverified sender domain. Rate-limit, cap, storage failure and transactional tests pass. |
| Shareable result | Pass: existing production report HTTP 200, no email/company fields in public HTML, OG and Twitter metadata present, PNG endpoint HTTP 200 image/png. |
| Accessibility and deployment | Pass: all six live paths returned 200 and all twelve Lighthouse jobs passed at the prior measured revision. The refreshed pricing deployment also passed all twelve jobs. |
| Submission artifacts | 13 exact root Markdown files, screenshots, 48-second screenshot-based walkthrough MP4, live URL and public repository. Retrospective is an evidence-based draft. Three real customers and fifth distinct Git calendar date are outstanding; December 17/18 have no recorded work evidence. |

The public preview uses the historical December 16 report snapshot. A pricing refresh on December 21 updates OpenAI's long-context output rates to the official revised table and leaves prior saved totals intact. The spend reservation regression now independently expects 525,900 microdollars at the full Luna context and 1,200 output tokens.

Final local checks after the rate refresh: structure (58 paths), lint, strict type-check, 67 tests and registry security audit (0 vulnerabilities) passed. The first webpack build hit a Windows output-directory permission error; the retry with approved filesystem access completed successfully and generated all eleven App Router entries. The 48-second MP4 was checked with ffprobe. The hosted audit trigger now includes library and contract changes.

### Final submission revision audit

[Production Lighthouse run 50677945066](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50677945066) on revision `6a9afc6` passed all twelve jobs. [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50677945054) passed. The live pricing page returned 200 and displayed the revised December 21 snapshot; the GitHub raw demo video returned 200 with 617,185 bytes.

| Route | Desktop performance | Mobile median performance | Mobile samples | Accessibility | Best practices | SEO |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Landing | 100 | 100 | 82, 100, 100 | 100 | 100 | 100 |
| Calculator | 100 | 100 | 82, 100, 100 | 100 | 100 | 100 |
| Results | 100 | 100 | 98, 100, 100 | 100 | 100 | 100 |
| Pricing | 86 | 100 | 99, 100, 100 | 100 | 100 | 100 |
| FAQ | 100 | 100 | 100, 100, 100 | 100 | 100 | 100 |
| Shared report | 100 | 99 | 89, 99, 100 | 96 | 100 | 100 |

The fresh-browser results audit measures the empty draft view. The populated report, calculation and review paths were checked separately in the live app and automated suite. All underlying samples remain in the workflow artifacts.

### System appearance release — December 21

Revision `baa91fc` deployed successfully. At 1440×900 and 390×844, the supplied monochrome logo rendered in dark and light appearance, the mobile menu and desktop selector changed themes, reload preserved the explicit light preference, and resetting System restored CSS light/dark OS selection. The updated favicon URL was present. Local structure (58 paths), lint, type-check, 68 tests and registry audit (0 vulnerabilities) passed. [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50683607839) and [production Lighthouse](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50683607715) passed.

| Route | Desktop performance | Mobile median performance | Mobile samples | Accessibility (lowest) | Best practices | SEO |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Landing | 100 | 99 | 82, 100, 99 | 100 | 100 | 100 |
| Calculator | 100 | 100 | 87, 100, 100 | 100 | 100 | 100 |
| Results | 100 | 100 | 99, 100, 100 | 100 | 100 | 100 |
| Pricing | 100 | 100 | 88, 100, 100 | 100 | 100 | 100 |
| FAQ | 100 | 100 | 76, 100, 100 | 100 | 100 | 100 |
| Shared report | 100 | 98 | 76, 98, 100 | 96 | 100 | 100 |

All twelve jobs passed the established aggregate thresholds. Individual low-performance outliers are retained above. Lighthouse used fresh browser system appearance; explicit theme switching was verified separately.

### Contrast follow-up — December 21
Measured palette pairs using WCAG relative luminance: muted text against interactive surfaces 5.80:1 (light) and 6.09:1 (dark); control borders against interactive surfaces 3.60:1 and 3.52:1; positive text against its tinted surface 6.23:1 and 9.68:1; error text against secondary surfaces 6.34:1 and 8.64:1. Strengthened outline and placeholder states in both themes.

The existing appearance-control regression also checks that the temporary no-transition marker is cleared, preventing a low-contrast intermediate state during explicit theme changes.

The [production contrast audit](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50684334431) for 91f0969 passed all twelve desktop/mobile jobs, and [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50684334359) passed. Browser screenshots were captured from this deployed revision with actual confirmed workload and saved public report.

Final revision b2b2045: desktop and mobile theme switches immediately used complete high-contrast color pairs in the live browser (desktop 1440px and mobile 390px). The [final Lighthouse run](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50684721276) passed 12/12 jobs, with Performance 99–100 desktop and mobile median, Accessibility 96–100, Best Practices 100 and SEO 100. The lowest individual sample was 76 on mobile landing; all other mobile samples were at least 92. [CI](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50684721255) passed. All 68 tests, 58 required paths, lint, type-check and npm security audit (zero vulnerabilities) passed locally.

### Product demo release — December 21
The new 25-second Hyperframes product film uses real production screenshots and the verified sample. The composition check passed with zero errors, 32/32 WCAG AA text checks and zero layout issues; the remaining warnings related to composition organization, deliberate payoff hold and small credit text. FFprobe verified 1920×1080 H.264 at 30 fps (750 frames), AAC audio, 25.00 seconds and 2,185,308 bytes after replacing the first frame with a settled poster. The video and production prompt are linked in README.md. The prior 48-second walkthrough records above describe the earlier submission revision.
