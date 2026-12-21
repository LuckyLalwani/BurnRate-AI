# Contributor workflow

## Development

1. Inspect `git status -sb` and recent commits. Read MEMORIES.md and the relevant source before editing.
2. Install with `npm ci` on Node 24. Use the existing source layout and select a small slice with a testable outcome.
3. Run the focused suite, for example `npm test -- tests/cost-engine.test.ts`. For intake, exercise valid, inferred, invalid and timeout responses through the server boundary.
4. Run `npm run validate` to check structure, lint, strict types, tests and dependency advisories. A registry error means the advisory check is unverified. Review TESTS.md for pending cases.
5. Update the relevant Markdown and the current day's BUILD_LOG.md before committing. Review the staged diff, commit, and verify the pushed revision and Actions result when publishing.

## Debugging

Start with a minimal failing workload, the exact command and expected result. For pricing, trace each cohort from list cost through batch, cache and commitment. Compare against a hand calculation. For intake, substitute a deterministic provider response and test both the failure and fallback paths. Redact personal inputs from diagnostics. Add regression coverage at the boundary where behavior failed.

## Deployment and recovery

Once the app routes are implemented, run `npm run build` and test a preview with production-shaped data. Configure server-only credentials from .env.example through the host's secret manager. Apply reviewed SQL to staging first. Verify public/private access using separate roles. Verify the report email with a controlled address and fetch the public report and OG image in a fresh session.

Run the accessibility and mobile Lighthouse checks in AGENTS.md on the deployed URL. Record the revision, URL, results and outstanding issues. For a failed release, restore the last verified deployment and verify its schema compatibility. Roll back database changes only with a reviewed recovery plan.

## Submission handover
Use the final assignment checklist in TESTS.md, ensure README screenshot and demo paths work, and verify the current hosted test revision. Record missing interview evidence, live credentials or Git-day requirements accurately. Keep the actual four-day Git history and dated build-log gaps visible.

The Brag renderer stores local composition source, cached dependencies, and intermediate media in brag-output/ (or a timestamped equivalent). These generated work directories are excluded from Git and application lint. Publish only the reviewed final media, poster and production prompt under docs/.
