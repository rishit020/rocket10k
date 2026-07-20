# Stage 1: Onboarding and Asset Library

## Objective

Let an authenticated customer create a business workspace, confirm an editable brand profile, and upload private business assets.

## User-visible outcome

A new customer can:

1. create a workspace
2. enter business information
3. complete and edit a brand profile
4. upload images or video clips
5. view and deactivate assets in a private asset library

## Required schema additions

### `brand_profiles`

One row per business.

Suggested fields:

- `business_id uuid primary key references businesses(id) on delete cascade`
- `business_description text null`
- `target_audience text null`
- `brand_voice text null`
- `visual_style text null`
- `primary_colors text[] not null default '{}'`
- `products_services jsonb not null default '[]'`
- `current_offers jsonb not null default '[]'`
- `preferred_ctas text[] not null default '{}'`
- `claims_to_avoid text[] not null default '{}'`
- `preferred_content_types text[] not null default '{}'`
- `logo_asset_id uuid null`
- `confirmed_at timestamptz null`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Use structured JSON only where the shape is validated and genuinely variable. Prefer normal columns for stable fields.

### `assets`

Suggested fields:

- `id uuid primary key default gen_random_uuid()`
- `business_id uuid not null references businesses(id) on delete cascade`
- `uploaded_by uuid not null references auth.users(id)`
- `storage_path text not null unique`
- `media_kind text not null check media_kind in ('image','video','logo','document')`
- `mime_type text not null`
- `original_filename text not null`
- `size_bytes bigint not null check size_bytes > 0`
- `width integer null`
- `height integer null`
- `duration_ms integer null`
- `is_active boolean not null default true`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

Add the `brand_profiles.logo_asset_id` foreign key after `assets` exists, or use a later migration to avoid circular migration ordering problems.

## Required implementation

### 1. Workspace onboarding

Create a focused onboarding flow with:

- business name
- website, optional
- industry
- location
- primary social platform
- products or services
- primary marketing goal

On successful creation:

- create the business
- add the current user as owner in `business_members`
- create an empty brand profile
- redirect to brand setup

Use a transaction or equivalent safe server-side sequence.

### 2. Brand profile editor

Create an editable form for all MVP brand fields.

Requirements:

- server-side authorization
- Zod validation
- clear optional and required fields
- save draft
- confirm profile
- allow later editing
- show success and error states

Do not add website scraping or LLM generation in this stage.

### 3. Asset upload

Requirements:

- support common image formats and short video formats
- validate MIME type and size server-side where practical
- use direct private storage upload or signed upload flow
- store metadata only after successful upload
- clean up partial records or failed uploads
- do not overwrite existing objects
- generate collision-resistant object paths
- scope paths by business

Document upload limits in one shared configuration location.

### 4. Asset library

Display:

- thumbnail or media preview when possible
- filename
- media type
- upload date
- active status

The owner can deactivate an asset. Permanent deletion can be deferred if it complicates safe object cleanup.

### 5. Authorization

Customers can only:

- create and manage workspaces they own or belong to
- edit brand profiles for their businesses
- upload and view assets for their businesses

Operators may view business and asset data needed for fulfillment.

### 6. Empty and error states

Handle:

- no business yet
- incomplete brand profile
- no assets uploaded
- unsupported file type
- file too large
- failed storage upload
- permission denied

## Non-goals

Do not build:

- automated website analysis
- Instagram import
- Google Drive import
- AI asset enhancement
- duplicate detection
- complex folders or tagging
- content requests
- generation

## Acceptance criteria

- [ ] An authenticated user can create a business workspace.
- [ ] The creator becomes the business owner.
- [ ] Another customer cannot access or edit the workspace.
- [ ] The owner can complete, confirm, and later edit the brand profile.
- [ ] Brand profile inputs are validated.
- [ ] The owner can upload a valid image.
- [ ] The owner can upload a supported short video within the configured limit.
- [ ] Invalid or oversized uploads are rejected clearly.
- [ ] Uploaded assets remain private.
- [ ] The asset library lists only the current business's assets.
- [ ] The owner can deactivate an asset.
- [ ] Operators can access required business assets through authorized paths.
- [ ] Type checking, linting, tests, and production build pass.
- [ ] `docs/HANDOFF.md` is updated.

## Exit condition

Stage 1 is complete when a real business can be represented accurately inside Rocket and its authentic assets are securely available for a future content request.
