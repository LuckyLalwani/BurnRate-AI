# Metrics

## North Star Metric and Why

Monthly qualified report-to-booked-call conversions, defined as distinct completed reports with estimated monthly savings over $1,000 that subsequently produce a confirmed Meterline call booking. It measures whether the free experience identifies relevant workloads and creates a commercial conversation. The report threshold is a proxy for potential customer value and should be evaluated against call outcomes.

## Three Input Metrics

1. Completed-report rate = confirmed workloads with calculated results divided by unique calculator starts. This identifies entry and confirmation friction.
2. Qualified-report rate = reports with estimated monthly savings over $1,000 divided by completed reports. This measures the fit of distribution channels.
3. Qualified booking rate = confirmed call bookings attributed to qualified reports divided by qualified reports. This measures whether the next step resonates with high-savings users.

## What to Instrument First

Start with anonymous session identifiers and event timestamps for calculator start, AI fallback, workload confirmation, results display, lead submission outcome and CTA selection. Use a generated report ID to attribute report sharing and booking confirmation without collecting raw workload descriptions or contact information in analytics. Keep consent and email addresses in private lead storage. The report endpoint should distinguish saved reports from successful email submissions. Record confirmed calls through a separate booking event or manual CRM reconciliation. Tag acquisition channels using non-personal campaign identifiers.

## Threshold for Changing Direction

After 100 calculator starts, investigate entry friction if completed-report rate is below 15%. If at least 20 qualified reports have been completed and fewer than two result in booked calls, review CTA placement, user trust and qualification assumptions through interviews before increasing distribution. Compare ratios weekly and label small samples. Daily active users are a poor fit for a calculator used when invoices change or teams revisit model choices.

## Measurement status
The current application stores report and lead outcomes but has no production analytics event pipeline or confirmed call-booking integration. The initial report and CTA signals are measurable from the private backend after consent. Conversion rates in this document remain proposed targets until observed. Verify the booking event against a genuine call confirmation.
