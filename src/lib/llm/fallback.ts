const failures = {
  unavailable: [503, 'Automatic intake is unavailable. Enter your workload manually.'],
  invalid_input: [400, 'Send a JSON object with a nonempty description, or enter your workload manually.'],
  input_limit: [413, 'Shorten the description or enter your workload manually.'],
  rate_limit: [429, 'Too many requests. Try later or enter your workload manually.'],
  daily_budget: [429, 'The daily intake budget is unavailable. Enter your workload manually.'],
  timeout: [504, 'Automatic intake timed out. Enter your workload manually.'],
  invalid_output: [422, 'We could not identify a valid workload. Enter your workload manually.'],
} as const;

export function manual(reason: keyof typeof failures) {
  const [status, message] = failures[reason];
  return Response.json({ mode: 'manual', reason, message }, { status, headers: { 'Cache-Control': 'no-store' } });
}
