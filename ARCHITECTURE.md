# Architecture

## System Diagram

```mermaid
flowchart LR
    Browser[Browser] --> Intake[Server-side intake]
    Intake --> LLM[Intake model]
    Intake --> Redis[Shared rate limits and spend budget]
    Intake --> Review[Workload review]
    Browser --> Review
    Review --> Engine[Deterministic cost engine]
    Engine --> Results[Results]
    Results --> Save[Save report]
    Save --> Redis
    Save --> DB[(Neon PostgreSQL / Supabase adapter)]
    Save --> Email[Resend]
    Share[Public report and OG preview] --> DB
```

## Data Flow From Plain-English Input to Final Report

The dedicated calculator offers manual entry, local CSV import and plain-English extraction through POST /api/intake. The CSV parser accepts monthly aggregate token totals, derives per-request averages and validates each model and line before appending any inputs. Task, quality and share defaults are marked inferred. Both paths use the shared workload schema and catalog. Extracted lines append to existing drafts with generated local IDs, inferred labels and an explicit confirmation step. Edits invalidate the confirmation, and model context limits are checked at confirmation. Drafts persist as numeric strings in versioned localStorage, preserving partially entered fields. The description stays in component state. Once every line is confirmed, the calculator enables navigation to `/results`. That page restores the browser draft, validates it again and computes the deterministic estimate. Editing invalidates confirmation and the results page rejects unconfirmed workloads. A temporary in-memory draft supports client navigation if localStorage writes fail. The results view consumes the engine summary, including exact monthly and annual amounts, per-line recommendations, up to three full-model options with source links, and a labeled bar and donut chart of all five savings levers and ordinal task-specific ratings derived from the existing sourced tier judgments. After viewing results, a visitor may save the report by email or choose an eligible call or price-alert signup. POST /api/reports validates the contact fields and workload, caps the request at 64 KiB and 50 lines, and recalculates the estimate server-side. A separate atomic Redis counter allows five lead attempts per minute by default, using the same trusted ingress policy as intake. The server generates public line IDs and calls a single transactional PostgreSQL function. Email is submitted only after storage succeeds. A delivery error returns the saved public URL with an explicit delivery status.

## Stack Choices

Next.js App Router lets the public marketing and shared report pages render on the server, including metadata required for social previews. The browser owns the interactive calculator and deterministic estimates, and route handlers isolate provider and storage secrets. TypeScript fixes units and workload contracts across browser, API and engine. Zod validates untrusted output and stored drafts, with its Mini entry point keeping the client bundle smaller. Tailwind and CSS support a responsive, accessible interface without shipping a dashboard framework. PostgreSQL provides atomic report and lead writes, while the Neon adapter uses the available free deployment resource and preserves the original Supabase option. Upstash supplies atomic rate limits and spend accounting. Resend sends report links after persistence. Vitest covers pure arithmetic and route/component behavior, and GitHub Actions runs the quality gates. `@vercel/og` produces a dynamic image from the saved public estimate.

## Deterministic Cost Engine

`calculateWorkload` estimates paid text-token spend using the dated catalogue in [PRICING_SOURCES.md](PRICING_SOURCES.md). `calculateWorkloadLine` also returns the baseline model, the chosen traffic plan, and up to three full-workload comparisons with task quality and sources. Both functions are pure TypeScript. The baseline uses standard uncached input and output rates and treats the input and output averages as billable token counts, including any billable reasoning. Model token volumes stay fixed in each comparison. Context checks use the stated average, so bursty workloads still need a context-limit check in production.

1. **Model choice.** Compare keeping the current model, replacing all requests with a cheaper model that meets the task threshold, and routing a subset to a smaller model. The three plans are mutually exclusive. Rank the eligible plans by monthly cost after provider levers. If the current model falls below the requested quality tier, keep it available as the baseline, identify that mismatch, and disable routing that would retain it for most requests.
2. **Batch.** Split each model's traffic using the user-supplied batch-eligible share. Use the verified batch rate on that share only if the mixed plan beats sending the whole cohort on standard after accounting for cache prices. Attribute the difference between cold standard and cold batch prices to batch.
3. **Caching.** Apply each selected mode's read and write prices only to its own eligible repeated input tokens. Assume one write per ten requests per model and mode, rounding the write count up, and use caching only where it makes that cohort cheaper. For DeepSeek direct, count at least two cold requests to model detection of a common prefix across distinct prompts. When no provider minimum is published for a modeled cache, use a 1,024-token estimator floor. Batch cache rates are modeled only where the provider documents them. Requests split between streams are expected volumes, while whole-workload requests must be integers. [DeepSeek cache persistence rules](https://api-docs.deepseek.com/guides/kv_cache/)
4. **Committed capacity.** Apply the illustrative 20% Meterline discount to the remaining modeled bill, and report the pre-commitment total so the provider savings are visible separately. The savings for each step sum to the difference between the baseline and the optimized bill.

Routing estimates that 30% of routine chat, classification/extraction, or summarisation requests can be identified in advance as easy. This deliberately leaves most traffic on the original model and requires a workload evaluation before deployment. Routing is disabled for frontier-only workloads. The estimate assumes a pre-existing rule or metadata signal identifies the easy requests and keeps the same batch eligibility and average tokens in both streams.

The engine keeps line and workload totals unrounded. DeepSeek direct uses published peak rates because the workload has no time-of-day distribution. The baseline assumes no existing discounts. The snapshot excludes per-tool fees, Flash-Lite's retention-dependent cache storage, and provider-specific work to retokenize or tune prompts. See the source notes for which provider prices and modes are modeled. [Pricing notes](PRICING_SOURCES.md) · [Task evidence](MODEL_TIERS.md)

## LLM Cost, Latency, and Abuse Protection

The Node intake handler allows 10 attempts per 60 seconds by default. Redis increments and expires the counter atomically. Vercel supplies the trusted IP header. Other deployments share a bucket. The handler caps the streamed body and accepts up to 4,000 UTF-16 code units. The single provider request allows 1,200 completion tokens and times out after 12 seconds. [Vercel request headers](https://vercel.com/docs/headers/request-headers)

Before calling the provider, a Lua script uses Redis time to reserve the maximum charge against the UTC admission day. It budgets the full model context at the long-input cache-write rate plus the allowed completion. Confirmed usage releases unused funds once. Unknown charges retain their reservations. Exhausted budgets, store outages and invalid output select manual entry. All deployments using the dedicated intake key must share a persistent Redis database with eviction disabled. Recheck pinned rates when provider prices change. [Redis EVAL](https://upstash.com/docs/redis/sdks/ts/commands/scripts/eval) · [Pricing snapshot](PRICING_SOURCES.md)

## Public and Private Data

The version-one public report snapshot contains only normalized workload lines, model recommendations, amounts, pricing assumptions and model evidence. The server generates the UUID and public line identifiers. Production selects the Neon serverless PostgreSQL adapter when DATABASE_URL is present. Both database adapters invoke the same parameterized transactional function. The existing schema remains portable and applies Supabase-specific grants only when those roles exist. The production build runs an idempotent Neon initializer under a transaction-level advisory lock. It creates the schema on a fresh database, skips existing complete schema objects and refuses to proceed on a partial initialization. A private lead row stores the email, optional company, role, spend band and requested purpose. The price-alert action records opt-in. The transactional database function uses invoker permissions. The dedicated Neon database owner or Supabase service role executes it. Public roles have no direct table or function privileges. /report/[id] loads only public_payload and schema_version by UUID. It displays the saved amounts and volumes even if catalog prices change. /api/og uses the same stored estimate and renders a PNG with the annual savings figure. Canonical, Open Graph and Twitter metadata derive URLs from APP_URL. [Supabase RPC](https://supabase.com/docs/reference/javascript/rpc) · [Vercel OG API](https://vercel.com/docs/og-image-generation/og-image-api) · [Resend API](https://resend.com/features/email-api)

## Scaling to 10,000 Reports per Day

10,000 reports per day is roughly 0.12 reports per second on average, with bursts potentially much higher. The deterministic calculation can remain local and server-side recalculation at persistence is modest for the 50-line cap. I would instrument p95 handler latency, provider errors, database connections, Redis latency, report creation and email outcomes before increasing resources. Separate LLM intake from report saving: the global $5 key cap remains hard, so demand beyond it falls back to the manual editor unless the business explicitly funds a higher controlled service. Queue transactional email delivery with stable report IDs and retries, record send status privately, and use a pooled database connection or managed serverless driver. Preserve the atomic transaction and index public UUID lookups. Cache immutable public report and OG results at the CDN with explicit invalidation if report deletion is introduced. Use targeted load tests and alerting on timeouts, lost reservations, rate-limit saturation and email failures. Price refreshes require versioned snapshots to avoid changing historical reports.

The landing demo uses the same pure cost engine with optional model-substitution and routing policy flags. Default callers retain the original optimization behavior. The demo adjusts prefix and batch share directly on its sample line, estimates before commitment, and transfers a fresh unconfirmed draft line into the calculator on request. Model-strategy switches apply only to the demo; full calculator reports retain normal optimization eligibility.


The December 21 pricing refresh updates OpenAI long-context output rates; historical stored reports retain their prior snapshot. The public site has 18 entries across six billing providers. DeepSeek's direct offering has two distinct models; the separately hosted Together revision is billed by Together.