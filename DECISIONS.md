# Engineering decisions

| Iteration | Decision | Trade-off and revisit condition |
| --- | --- | --- |
| Engine, 6fb4732 | Use dated USD rates and per-task evidence for 18 models across six billing providers. | Estimates are reproducible. Refresh rates and tiers when provider terms change. |
| Engine, 6fb4732 | Evaluate replacement and partial routing as alternative plans, then price batch, caching and the optional commitment scenario. | Avoids duplicate credit. Revisit when measured traffic splits or cache telemetry are available. |
| Scaffold, 6fb4732 | Use server-side Supabase access with separate lead and public report records. | Requires server-mediated sharing. Review public-field projection before enabling report URLs. |
| Governance, 2026-12-16 | Keep npm scripts as the common local and CI check interface. Use a lockfile advisory check and a repository structure check. | Advisory checks need registry access. Review findings and update the narrowest affected dependency. |
| Governance, 2026-12-16 | Upgrade the unused OG integration to the patched 1.x line following the Satori advisory. | Exercise the image response and social preview when implementing the route. |

| Intake, 2026-12-16 | Reserve integer microdollars atomically before each provider call. Retain the reservation when billing is uncertain. | Concurrency can temporarily exhaust the budget. Visitors can enter their workload manually. |

| Workload editor, 2026-12-19 | Persist editable numeric strings and confirmation state locally. Append validated AI lines so an intake request cannot erase existing edits. | Drafts are specific to the browser. Revalidate confirmed drafts when connecting them to the engine. |

| Results, 2026-12-19 | Calculate the full workload only when all lines are confirmed. Display the engine contribution amounts directly and distinguish provider-only savings from the illustrative commitment. | Editing hides totals until confirmation, ensuring a partial workload cannot masquerade as a complete estimate. |

| Reports, 2026-12-19 | Recompute server-side from validated lines and store a versioned public snapshot with a private lead in one RPC transaction. Send email after commit. | A delivered email is an external side effect. If submission to Resend fails, keep the saved URL and expose the email status. Price-alert consent is captured for future delivery. |

| Deployment, 2026-12-19 | Normalize Vercel Marketplace variables on the server, with explicit configuration taking precedence. | The same routes support manual credentials and native integrations without exposing service keys to the browser. |

| Deployment, 2026-12-19 | Use Neon for production because the existing Supabase organization has exhausted its free database quota. Preserve the PostgreSQL schema and server-side Supabase adapter. | DATABASE_URL selects Neon. Both implementations call the same atomic function and read only the versioned public payload. |

| Production performance, 2026-12-19 | Defer the calculator until the visitor starts it or has a saved draft. Initialize Neon in the production build only, using a transaction-level advisory lock. | The initial Lighthouse audit found high blocking time. Lazy loading moves parsing and calculator validation to intent, while the database initializer avoids destructive or concurrent schema changes. |

Record later revisions with the evidence that changed the decision, affected interfaces and verification results. [Engine details](ARCHITECTURE.md) · [Official prices](PRICING_SOURCES.md)

## Mobile performance, 2026-12-21

Use the existing Zod Mini entry point for shared client validation, preserving refinements and English error messages. Keep server report persistence schemas out of the results client bundle. Regression tests exercise schema and draft compatibility and report capture. CSV parsing loads when a file is selected.

## Submission pricing review, 2026-12-21
The central OpenAI table now agrees with the model pages on the 1.5× long-context output multiplier. Updated the three affected catalog entries, the snapshot date and the independent spend-guard expectations. Historic public report amounts remain stored and reproducible.

## Appearance and brand — 2026-12-21
Use CSS color-scheme and semantic light-dark tokens for system appearance. A saved explicit selection is applied before paint, with native accessible controls in desktop navigation and the mobile menu. Use the supplied transparent logo for the header, footer and updated favicon; invert the monochrome mark for light backgrounds.

Contrast follow-up: use stronger neutral field boundaries for secondary actions, model controls, theme selectors and mobile menu. The selected preview tab also receives a contrasting inset border. Decorative card dividers retain their subtle appearance.

Apply explicit theme foreground and background atomically by temporarily suppressing CSS transitions, then restore ordinary hover and feedback transitions.
