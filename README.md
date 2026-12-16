# BurnRate AI — LLM Cost Optimizer

BurnRate AI helps engineers and founders estimate how much they could save on an LLM workload. The deterministic TypeScript engine compares 18 models across six billing providers and reports the monthly contribution of each optimization.

## Deployed URL

<!-- Add the public deployment link. -->

## Screenshots and Demo Video

<!-- Add at least three screenshots and link to the demo video. -->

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

### Environment Variables

The engine and its tests run without credentials. [.env.example](.env.example) lists configuration for the planned server integrations.

### Deploy

<!-- Document the hosting setup, Supabase schema application, and environment configuration. -->

## Decisions

1. Pin published rates to a dated snapshot so a report can be reproduced. [Pricing sources](PRICING_SOURCES.md)
2. Assign quality by task so extraction and multi-step reasoning can have different eligible replacements. [Model tiers](MODEL_TIERS.md)
3. Compare full replacement and partial routing as alternative plans so each request receives one model price.
4. Count cache writes and evaluate batch eligibility per traffic stream so repeated prefixes receive the applicable discount.
5. Report the pre-commitment bill separately so users can see the value attributable to the assumed Meterline contract. [Calculation details](ARCHITECTURE.md)
