# Stage 6: Paid Pilot

## Objective

Convert validated usage into the smallest reliable paid subscription workflow.

Begin only when at least one business has completed the product loop and is ready to continue on a paid basis.

## Required commercial decisions

Before implementation, define:

- package price
- billing interval
- included request or output limit
- revision policy
- what happens at the limit
- cancellation behavior
- refund policy
- who receives founding pricing

Use real operator and production costs. Do not invent a complex credit system without evidence.

## Minimum billing implementation

Recommended first implementation:

- Stripe Checkout for one recurring price, or at most two clearly different plans
- Stripe Customer Portal for payment-method and cancellation management
- webhook-driven subscription state
- server-side entitlement checks
- subscription status visible to customer and operator
- safe handling of duplicate and out-of-order webhook events

## Required schema additions

Add only the fields and tables necessary to represent:

- Stripe customer identity
- Stripe subscription identity
- product or price identity
- subscription status
- current period start and end
- cancellation state
- entitlement or included usage

Do not store card data.

## Security and correctness

- verify Stripe webhook signatures
- process webhooks idempotently
- do not trust client-provided subscription state
- keep Stripe secret keys server-side
- test trial, active, past-due, cancelled, and incomplete states that affect access

## Acceptance criteria

- [ ] A test customer can start a subscription through Checkout.
- [ ] Webhooks update subscription state correctly.
- [ ] Duplicate webhooks do not create duplicate state changes.
- [ ] Entitlement checks occur server-side.
- [ ] A cancelled or invalid subscription is handled according to the documented policy.
- [ ] The Customer Portal works in test mode.
- [ ] No card data is stored by Rocket.
- [ ] The paid package reflects real production and operator costs.
- [ ] Type checking, linting, tests, and production build pass.
- [ ] `docs/HANDOFF.md` is updated.

## Exit condition

Stage 6 is complete when Rocket can reliably collect recurring payment from a validated customer without introducing unnecessary pricing complexity.
