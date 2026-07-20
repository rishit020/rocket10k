# Deferred Architecture and Evidence Gates

This document records plausible future systems so they are not forgotten. It does not authorize their implementation.

The active stage and `docs/PRD.md` control current scope.

## 1. Automated website onboarding

Possible capability:

- fetch public website content
- extract brand description, services, offers, colors, and tone
- propose an editable brand profile

Evidence gate:

- manual onboarding is a meaningful activation bottleneck
- the same fields are repeatedly entered by operators
- website data is available and reliable for the target vertical

Smallest future implementation:

- one server-side extraction workflow
- structured Zod output
- human confirmation before saving
- no autonomous crawling platform

## 2. Caption and hook generation

Evidence gate:

- operators repeatedly spend meaningful time writing captions and hooks
- customers value generated copy
- brand profiles contain enough information to produce specific, non-generic copy

Smallest future implementation:

- one provider
- one server-side function
- typed output
- per-call cost logging
- operator editable result
- manual fallback

## 3. Image generation or editing

Evidence gate:

- a repeated image-content request pattern exists
- direct production cost fits a plausible plan
- outputs are reliably publishable
- the authenticity policy can be enforced

Smallest future implementation:

- one narrow image workflow
- one provider
- selected authentic assets as input when representational content is involved
- explicit failure states
- output versioning
- cost and retry logging

## 4. Short-video generation

Evidence gate:

- businesses repeatedly request short videos
- a tested provider can produce acceptable outputs for a defined use case
- cost per approved output is known
- failure and retry rates are known
- operators can recover failures without open-ended work

Smallest future implementation:

- one supported video workflow
- one provider
- background execution only when request duration requires it
- job status persisted in the database
- no general model router
- manual operator fallback

## 5. Background job orchestration

Possible tool:

- Inngest or another established job system

Evidence gate:

- application requests exceed safe web-request duration
- retries, idempotency, or scheduled execution are required
- database-only status handling is insufficient

Do not add a job platform for manual operator delivery.

## 6. Remotion assembly

Evidence gate:

- Rocket needs repeatable programmatic assembly of scenes, overlays, captions, or format variants
- manual assembly is a measured operational bottleneck
- reusable templates have been validated with customers

Start with one template and one output format. Do not create a general video composition framework prematurely.

## 7. Automated visual quality control

Evidence gate:

- Rocket directly generates enough media that founder review becomes a throughput bottleneck
- common failure classes are documented
- human judgments can be compared against automated judgments

Start as a warning system. Do not allow an uncalibrated model judge to autonomously approve customer content.

## 8. Model routing

Evidence gate:

- at least two providers are actively required
- different workflows have measurable quality, latency, or cost tradeoffs
- routing improves approved-output economics or reliability

Until then, use one provider per implemented workflow behind a small interface that can be replaced without building a routing platform.

## 9. Stripe billing and usage limits

Evidence gate:

- at least one business is ready to pay
- the package and included usage are defined
- production and operator costs are known

Smallest future implementation:

- one or two recurring prices
- Stripe Checkout
- webhook-based subscription state
- clear entitlement checks
- no elaborate credit economy unless customer behavior requires it

## 10. Social scheduling and publishing

Evidence gate:

- customers repeatedly approve and download content
- manual publishing creates meaningful friction
- one platform integration clearly improves retention

Start with one platform. Do not build a multi-network publishing system initially.

## 11. Autopilot

Evidence gate:

- Create Mode has repeat usage
- businesses approve Rocket outputs consistently
- Rocket has enough assets and business context
- customers ask Rocket to decide what to create next

Autopilot should reuse validated creation and approval workflows. It should not precede them.

## 12. Storage migration

Supabase Storage is sufficient for the operator-assisted MVP.

Consider Cloudflare R2 or another object store only when storage cost, egress, performance, provider limits, or architecture requirements justify migration.
