# Prompts

## Full Intake Prompt(s)

<!-- Paste each prompt exactly as sent, including system instructions and any user message template. -->

## Output Schema

The structured response is an object containing a nonempty lines array. Each line includes a unique id, model (provider and modelId), requestsPerMonth, averageInputTokensPerRequest, averageOutputTokensPerRequest, taskType, qualityRequirement, repeatedPrefixShare, batchEligibleShare and inferredFields. The last field lists each estimated value once, using its field name or the nested path model.provider or model.modelId. An empty list means all workload values were supplied. The runtime schema checks catalog membership, model limits, counts, shares and field names before review. [Zod contract](src/lib/llm/intake-schema.ts)

## Design Rationale

<!-- Explain why you chose this prompt and schema. -->

## Attempts That Did Not Work

<!-- Record representative inputs, observed failures, and what changed. -->
