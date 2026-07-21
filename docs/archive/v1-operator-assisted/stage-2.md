# Stage 2: Create Mode and Operator Queue

## Objective

Let a customer submit a structured content request using selected business assets, and let an internal operator manage that request through a controlled workflow.

## User-visible outcome

A customer can submit an image or short-video request and track its status. An operator can open the request, inspect brand context and assets, add private notes, and begin fulfillment.

## Required schema additions

### `content_requests`

Suggested fields:

- `id uuid primary key default gen_random_uuid()`
- `business_id uuid not null references businesses(id) on delete cascade`
- `created_by uuid not null references auth.users(id)`
- `content_type text not null check content_type in ('image','short_video')`
- `platform text not null`
- `instruction text not null`
- `call_to_action text null`
- `status text not null default 'draft'`
- `operator_notes text null`
- `operator_minutes integer not null default 0 check operator_minutes >= 0`
- `actual_cost_cents integer not null default 0 check actual_cost_cents >= 0`
- `submitted_at timestamptz null`
- `approved_at timestamptz null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Allowed statuses:

- `draft`
- `submitted`
- `in_progress`
- `ready_for_review`
- `revision_requested`
- `approved`
- `cancelled`

### `content_request_assets`

- `request_id uuid not null references content_requests(id) on delete cascade`
- `asset_id uuid not null references assets(id)`
- `sort_order integer not null default 0`
- composite primary key on `request_id, asset_id`

### `activity_events`

- `id uuid primary key default gen_random_uuid()`
- `business_id uuid not null references businesses(id) on delete cascade`
- `request_id uuid null references content_requests(id) on delete cascade`
- `actor_user_id uuid null references auth.users(id) on delete set null`
- `event_type text not null`
- `metadata jsonb not null default '{}'`
- `created_at timestamptz not null default now()`

## State transition rules

Customer actions:

- create `draft`
- submit `draft -> submitted`
- cancel `draft or submitted -> cancelled`
- later Stage 3 actions handle revision and approval

Operator actions:

- accept `submitted -> in_progress`
- mark delivered only after Stage 3 output exists

Do not allow arbitrary status writes from the client. Enforce transitions in server-side domain logic and test them.

## Required implementation

### 1. Create Mode form

Inputs:

- content type
- platform
- instruction
- selected active assets
- optional call to action

Requirements:

- clear minimum instruction length
- require at least one selected authentic asset for representational content
- allow asset-free requests only when the request is explicitly decorative or text-led and does not misrepresent the business
- save draft when useful
- submit request

Avoid exposing model settings.

### 2. Customer request list

Show:

- request title or concise instruction preview
- content type
- platform
- status
- submitted date
- last updated date

### 3. Customer request detail

Show customer-visible information only. Do not expose operator notes, cost, or operator time.

### 4. Operator queue

Protected internal route that supports:

- list by status
- request detail
- business brand profile
- selected asset previews
- internal notes
- set `submitted -> in_progress`
- record operator minutes
- record actual production cost in cents

Visual polish is secondary. Make the queue clear and reliable.

### 5. Events

Record important events such as:

- request created
- request submitted
- request accepted by operator
- status changed
- internal fulfillment metrics updated

Do not log secrets or raw private asset content in event metadata.

## Non-goals

Do not build:

- automated generation
- chat-based request intake
- content planning
- scheduling
- output upload
- customer approval
- billing

## Acceptance criteria

- [ ] A customer can create and submit a valid content request.
- [ ] A request can include multiple selected assets in a stable order.
- [ ] A customer cannot attach another business's asset.
- [ ] A customer can view only their own business requests.
- [ ] Operator notes and cost fields are never visible to customers.
- [ ] An approved operator can view submitted requests.
- [ ] A normal customer cannot access the operator queue.
- [ ] Invalid status transitions are rejected.
- [ ] Request events are recorded.
- [ ] Operator minutes and actual cost use non-negative integer values.
- [ ] Type checking, linting, tests, and production build pass.
- [ ] `docs/HANDOFF.md` is updated.

## Exit condition

Stage 2 is complete when Rocket has a standardized request intake and internal fulfillment queue that can replace unstructured messaging.
