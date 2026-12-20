# BurnRate AI engineering rules

Read [project memory](MEMORIES.md), [decisions](DECISIONS.md), and [workflow](WORKFLOW.md) before changing contracts. Inspect Git status first and preserve unrelated user work.

## Ownership and collaboration

| Role | Owns | Handoff |
| --- | --- | --- |
| Design | Workload editor, inferred-field labels, disclosure of assumptions, accessible results | Give Development interaction states, keyboard order, error copy and mobile layouts. |
| Architecture | Workload and report contracts, pricing semantics, privacy and spend boundaries | Record invariants and trade-offs before changing shared types or SQL. |
| Development | Implement the agreed slice through its normal entry point | Give QA the changed paths, representative inputs and failure behavior. |
| QA/Testing | Independent expected costs, schema edge cases, retries, accessibility | Report reproducible failures and actual check results. Distinguish pending cases. |
| Deployment/DevOps Engineering | CI, secrets, migrations, preview checks, rollback | Record release revision, deployed URL, migration compatibility and smoke-test results. |

One contributor may cover several roles. When parallel work is authorized, assign one owner per file set. Agree on shared interfaces first. Send contract changes to dependent owners before integration. The integrating contributor reviews the combined diff, resolves conflicts with owners, and reruns the shared checks. Report blockers with the failing command and affected user flow.

## Coding standards

Use strict TypeScript and explicit units for money, tokens and shares. Keep pricing functions pure and testable with fixed inputs. Validate network data at the boundary. Keep provider credentials in server-only modules. Preserve existing callers when changing shared types.

Apply SOLID at real change boundaries. Give pricing, validation, persistence and delivery separate responsibilities. Extend the catalog through typed entries. Keep interchangeable adapters faithful to the same error and success contract. Give each consumer the smallest interface it uses. Inject external services where tests need deterministic responses. Prefer a plain function when a class adds no behavior.

## Quality and release criteria

Run the checks in WORKFLOW.md. Price changes require dated official citations, task rationale and regression coverage. Per-line contributions must reconcile to the bill difference. Update relevant Markdown before each commit and push. Use meaningful Conventional Commits and actual work dates.

Target WCAG 2.2 AA. Test visible focus, keyboard-only completion, descriptive form labels, associated errors, contrast, reflow, and modal focus restoration. Provide a textual equivalent of the savings chart. Validate mobile Lighthouse on the deployed URL with Performance ≥85, Accessibility ≥90 and Best Practices ≥90. Record results and manual findings.

Before release, verify the production build, manual fallback with AI disabled, budget exhaustion under concurrency, IP limits, private lead isolation, email delivery, report links and OG previews. Record rollback steps and observe service errors without logging raw prompts, credentials or lead addresses.

Submission evidence must be traceable to actual dated work, verified test results, official pricing and genuine customer notes. Record missing evidence and credential limitations in the relevant Markdown files before publication.
