# Stage 3: Delivery, Review, and Approval

## Objective

Complete Rocket's operator-assisted product loop by allowing an operator to upload versioned outputs and allowing the customer to review, request one standard revision, approve, and download.

## User-visible outcome

A customer can receive a finished image or short video inside Rocket and complete the decision workflow without using email or direct messages.

## Required schema additions

### `content_outputs`

Suggested fields:

- `id uuid primary key default gen_random_uuid()`
- `request_id uuid not null references content_requests(id) on delete cascade`
- `version_number integer not null check version_number > 0`
- `uploaded_by uuid not null references auth.users(id)`
- `storage_path text not null unique`
- `mime_type text not null`
- `size_bytes bigint not null check size_bytes > 0`
- `caption text null`
- `hook text null`
- `customer_notes text null`
- `status text not null default 'ready' check status in ('ready','superseded','approved')`
- `created_at timestamptz not null default now()`
- unique constraint on `request_id, version_number`

### `revision_requests`

Suggested fields:

- `id uuid primary key default gen_random_uuid()`
- `request_id uuid not null references content_requests(id) on delete cascade`
- `output_id uuid not null references content_outputs(id) on delete cascade`
- `created_by uuid not null references auth.users(id)`
- `instructions text not null`
- `status text not null default 'open' check status in ('open','resolved','declined')`
- `created_at timestamptz not null default now()`
- `resolved_at timestamptz null`

Enforce at most one open standard revision request per content request for the MVP.

## Required implementation

### 1. Operator output upload

An operator can:

- upload a finished image or video
- enter a caption
- enter a hook
- enter customer-visible delivery notes
- preview the file
- mark the request `ready_for_review`

Requirements:

- private output storage
- validated type and size
- immutable versioned object paths
- next version number calculated safely
- previous ready version marked superseded when a replacement is delivered
- status and event updates performed atomically where practical

### 2. Customer review

Show:

- output preview
- version number
- caption
- hook
- delivery notes
- request instruction and selected assets for context

Do not expose internal notes, production cost, operator time, or provider details.

### 3. Revision request

The customer can submit one standard revision request with clear instructions.

Behavior:

- request status becomes `revision_requested`
- operator receives the revision in the queue
- customer cannot create multiple simultaneous revision requests
- operator can resolve the request by delivering a new output version

### 4. Approval

The customer can approve the current output.

Behavior:

- output status becomes `approved`
- request status becomes `approved`
- approval timestamp is recorded
- approval event is recorded
- later output versions cannot be added without an explicit internal reopening action, which can remain admin-only or deferred

### 5. Download

Approved outputs can be downloaded through a short-lived authorized URL.

Avoid making private bucket objects public.

### 6. Content history

Create a customer history view with:

- request
- status
- delivered versions
- revision state
- approval date
- download action for approved outputs

### 7. Operator timeline

Show activity events useful for fulfillment, including submission, status changes, delivery, revision, and approval.

## Non-goals

Do not build:

- inline media editing
- unlimited revision threads
- public sharing links
- social publishing
- model-generated output
- billing

## Acceptance criteria

- [ ] An operator can upload a valid versioned output.
- [ ] A customer cannot upload an operator output.
- [ ] A customer can securely preview only outputs for their business.
- [ ] A customer cannot access another business's output or signed URL.
- [ ] A delivered request becomes `ready_for_review`.
- [ ] A customer can request one revision.
- [ ] A second simultaneous revision request is rejected.
- [ ] An operator can deliver a new version and resolve the revision.
- [ ] Previous versions are retained and marked appropriately.
- [ ] A customer can approve the current version.
- [ ] An approved output can be downloaded securely.
- [ ] Internal notes and economics remain hidden from customers.
- [ ] Content history and activity events are correct.
- [ ] Type checking, linting, tests, and production build pass.
- [ ] `docs/HANDOFF.md` is updated.

## Exit condition

Stage 3 is complete when a real customer can complete the entire Rocket loop through the product, even if founders manually create the content behind the scenes.
