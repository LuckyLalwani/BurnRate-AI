# BurnRate by Meterline — LLM Cost Optimizer

BurnRate by Meterline helps engineers and founders estimate how much they could save on an LLM workload. The deterministic TypeScript engine compares 18 models across six billing providers and reports the monthly contribution of each optimization.

## Deployed URL

[BurnRate by Meterline](https://burn-rate-ai.vercel.app/) — Vercel production deployment verified HTTP 200 on 2026-12-21. [Sample public report](https://burn-rate-ai.vercel.app/report/0faa1d74-a1d7-486b-8e4a-21fcbb5618f0).

Appearance follows the system setting by default. Choose Light, Dark or System in the header or mobile menu; explicit preferences persist across visits.

## Screenshots and Demo Video

[Watch the 25-second product demo](https://github.com/LuckyLalwani/BurnRate-AI/blob/main/docs/demo.mp4) · [Download MP4](https://raw.githubusercontent.com/LuckyLalwani/BurnRate-AI/main/docs/demo.mp4) · [Brag production prompt](docs/BRAG_PROMPT.md)

[![BurnRate launch video preview](docs/demo-poster.jpg)](https://github.com/LuckyLalwani/BurnRate-AI/blob/main/docs/demo.mp4)

Music: Sascha Ende, [Happy Beats / Business Moves Vol. 12](https://ende.app/en), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); edited for length and faded. Sound effects: [Kenney](https://kenney.nl/).

Screenshots refreshed on 2026-12-21 with the current logo, contrast improvements and both appearances. Calculator and results use the illustrative workload with the December 21 pricing snapshot. The saved public report retains its original December 16 snapshot. The animated demo uses the refreshed interface and example savings.

![Landing page — dark appearance](docs/screenshots/landing.jpg)

![Landing page — light appearance](docs/screenshots/landing-light.jpg)

![Calculator and workload inputs](docs/screenshots/workload-fields.jpg)

![Results summary](docs/screenshots/results-summary.jpg)

![Public shareable report](docs/screenshots/shared-report.jpg)

[Mobile dark appearance](docs/screenshots/mobile-landing.jpg) · [Mobile light appearance](docs/screenshots/mobile-landing-light.jpg) · [Light public report](docs/screenshots/shared-report-light.jpg) · [Lead capture screenshot](docs/screenshots/lead-capture.jpg)

## Quick Start

See the [contributor workflow](WORKFLOW.md) for local validation and CI, and the [engineering rules](AGENTS.md) for ownership and release criteria.

### Install

Use Node.js 24 and npm.

```sh
npm ci
```

### Run Locally

Run the engine suite locally with Node.js 24. It exercises model selection, cache and batch pricing, routing, and committed capacity.

```sh
npm test -- tests/cost-engine.test.ts
```

The dedicated `/calculator` page supports manual entry without credentials or AI-assisted extraction when the intake service is configured. Choose Load sample workload to add the homepage example without replacing existing lines, add multiple manual or imported lines, edit or confirm inferred values, and reload to restore the browser draft. Confirm every line and select See my savings to open `/results` and see current and optimized monthly spend, monthly and annual savings, per-line recommendations, sourced model comparisons and a lever chart. The primary results show independent savings and a reconciled ledger. The optional Meterline offer separately presents the illustrative 20% commitment discount on the optimized bill, and its combined monthly and annual savings. Save a confirmed report by email, request a Meterline call for savings over $1,000/month, or register price-alert interest for savings below $50/month or already-efficient provider workloads. The share URL displays the saved model, workload volumes and savings, with a dynamic social preview. Contact details remain in private lead storage. Monthly usage CSV import accepts model, request_count, input_tokens and output_tokens (monthly totals), with optional provider. Imported lines require review and remain local. The landing page includes a live four-tab example with adjustable workload, model and assumptions. Transfer its inputs into the calculator without replacing existing lines. The full calculator evaluates both model strategies. `/pricing` lists published catalog rates and `/faq` contains common questions.

### Environment Variables

All automated tests run without credentials. For live intake, set the server-side OpenAI key, pinned model and Upstash REST credentials in [.env.example](.env.example) via your local environment. Start Next.js with `npm run dev` and open `http://localhost:3000`. Copy `.env.example` to `.env.local` and supply only the services you want to exercise. Manual calculations work with empty credentials.

Send `POST /api/intake` with JSON such as `{"description":"Our support bot handles 40k chats a month."}`. Success returns `mode: "review"` and editable workload lines with inference markers. On a non-2xx response, read `mode: "manual"`, `reason` and `message` to present manual entry.

### Deploy

Production uses a dedicated Neon PostgreSQL project. Vercel production builds initialize a fresh connected database from `supabase/schema.sql` under an advisory transaction lock. The initializer checks for all three required objects and stops on a partial schema. For other deployment environments, run the schema in the dedicated database SQL editor. The schema is portable PostgreSQL and conditionally grants Supabase-specific roles when present. Set `DATABASE_URL` as a sensitive Vercel variable using the Neon integration. For an existing Supabase database with the initial tables, apply the function and grants from the new schema in a transaction. Set APP_URL to the public deployment origin or use the Vercel-provided VERCEL_PROJECT_PRODUCTION_URL. Supply `DATABASE_URL` (or Supabase service-role credentials for the alternative adapter), Upstash credentials, Resend key and verified sender via server environment variables. Marketplace KV_REST_API_URL and KV_REST_API_TOKEN are accepted automatically. [Vercel system variables](https://vercel.com/docs/environment-variables/system-environment-variables) · [Supabase marketplace](https://supabase.com/docs/guides/integrations/vercel-marketplace) · [Upstash marketplace](https://upstash.com/docs/redis/howto/vercelintegration). Deploy to Vercel from the main branch. Verify an actual report email and share URL after deployment. Production currently uses the Resend test sender onboarding@resend.dev, which can deliver only to the account owner. A verified domain sender must be configured for arbitrary-recipient delivery. AI extraction requires the dedicated OpenAI key and pinned model. The automated [production Lighthouse workflow](.github/workflows/lighthouse.yml) audits landing, calculator, results, pricing, FAQ and the sample report on desktop and mobile. For a local production compilation on Windows use npm run build -- --webpack.

## Decisions

1. Pin published rates to a dated snapshot so a report can be reproduced. [Pricing sources](PRICING_SOURCES.md)
2. Assign quality by task so extraction and multi-step reasoning can have different eligible replacements. [Model tiers](MODEL_TIERS.md)
3. Compare full replacement and partial routing as alternative plans so each request receives one model price.
4. Count cache writes and evaluate batch eligibility per traffic stream so repeated prefixes receive the applicable discount.
5. Report the pre-commitment bill separately so users can see the value attributable to the assumed Meterline contract. [Calculation details](ARCHITECTURE.md)

## Submission verification

- [Production Lighthouse](https://github.com/LuckyLalwani/BurnRate-AI/actions/runs/50684721276): 12/12 jobs passed after the contrast and instantaneous appearance update; desktop Performance and mobile medians ranged from 99 to 100.
- [Automated tests](TESTS.md): 68 tests, strict type checking and lint. See the exact checks and public route verification.
- [Assignment checklist](TESTS.md#assignment-verification): remaining manual requirements and known limitations.

Current deployment supports manual, sample and CSV workflows. Live AI parsing requires a funded dedicated OpenAI key; Resend test delivery is restricted to the account owner until a sender domain is verified. Three genuine customer conversations and the fifth distinct commit date remain outstanding assignment requirements. DeepSeek currently offers only two distinct direct API models; the catalogue separately includes a hosted predecessor on Together. See [pricing sources](PRICING_SOURCES.md).