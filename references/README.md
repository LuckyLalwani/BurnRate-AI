# Implementation references

Official documentation checked 2026-12-16. The [pricing register](../PRICING_SOURCES.md) records provider rates, URLs, dates and source discrepancies. The [tier matrix](../MODEL_TIERS.md) records task evidence for each catalog entry.

| Boundary | Project specification | Official reference |
| --- | --- | --- |
| Accessibility | WCAG 2.2 AA and keyboard checks for the complete calculator flow | [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| Deployment measurement | Mobile Lighthouse on the deployed landing and report views | [Chrome Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) |
| Intake | Validate structured model output against the catalog, mark inferred fields and return lines for user review | [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) |
| Persistence | Keep contact fields out of public report payloads and restrict table access | [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) |
| Email | Send the saved public URL after explicit email capture and handle duplicate attempts | [Resend send-email API](https://resend.com/docs/api-reference/emails/send-email) |
| Abuse controls | Rate-limit by IP before provider calls. Atomically reserve a worst-case charge within the shared UTC daily budget. Fall back to manual on exhaustion or unavailable guard | [Upstash rate limiting](https://upstash.com/docs/redis/sdks/ratelimit-ts/overview) |
| Server endpoints | Implement intake, persistence and image generation in App Router handlers | [Next.js route handlers](https://nextjs.org/docs/app/getting-started/route-handlers) |
| Dependency security | Check the locked dependency graph for advisories in CI | [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/) |

The spend cap is a project requirement implemented separately from the request count limit. Reconcile reservations only against known usage and retain the reservation on ambiguous failures. Use the [architecture](../ARCHITECTURE.md) and [SQL schema](../supabase/schema.sql) for repository-specific contracts.
