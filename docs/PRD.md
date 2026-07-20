# Rocket Product Requirements Document

Version: Operator-Assisted MVP

## 1. Product summary

Rocket is an AI-powered social media content SaaS for small businesses.

A business creates a workspace, confirms its brand information, uploads authentic photos and clips, and requests social media content. Rocket returns branded images, short-form videos, captions, and hooks. The owner can review the result, request a limited revision, approve it, and download it.

The long-term vision is an AI social media employee. The current product is an operator-assisted MVP that proves the customer workflow before Rocket automates generation.

## 2. Immediate objective

Ship and validate this loop with real businesses:

1. Account creation
2. Business workspace creation
3. Brand profile confirmation
4. Asset upload
5. Create Mode request
6. Internal operator fulfillment
7. Customer review
8. Approval or one revision request
9. Download
10. Repeat request

The MVP succeeds by completing this loop reliably. It does not succeed because it contains many AI features.

## 3. Target customer

Rocket initially serves small businesses that:

- want to post more consistently
- have products, services, people, work, or locations that can be shown visually
- have at least some existing photos or clips
- lack dedicated social media staff
- cannot justify a full agency
- will review and approve content
- prefer a simple recurring workflow over a professional creative suite

Candidate verticals include salons, restaurants, auto detailers, fitness studios, med spas, retail stores, real-estate professionals, and home-service businesses.

Rocket is built horizontally but sold through one focused vertical campaign at a time.

## 4. Positioning

Primary positioning:

**Your AI social media employee.**

Functional positioning:

**Create branded social content without hiring an editor, creator, or agency.**

Rocket is not:

- a traditional social media agency
- a general-purpose chatbot
- a professional editing suite
- a CRM
- an email marketing platform
- a paid-ad platform
- a model-selection interface
- an unlimited custom creative service

## 5. Product modes

### 5.1 Create Mode

The owner asks for a specific piece of content.

Examples:

- Create a reel promoting our weekend special using these photos.
- Make an Instagram post for our new service.
- Turn these product images into a short video.
- Create a promotional image for our sale.

Create Mode is the only required mode for the operator-assisted MVP.

### 5.2 Autopilot Mode

Rocket proactively prepares weekly content and asks the owner to approve it.

Autopilot is deferred until Create Mode works reliably and businesses repeatedly use it.

## 6. Operator-assisted product model

Customers must interact through a standardized software workflow. Internal operators may manually:

- inspect the request
- select a generation or editing tool
- refine prompts
- reject bad generations
- assemble an output
- upload the final content
- record production time and cost

This manual work is acceptable during validation. It must remain bounded and measurable.

Rocket is not an agency. The customer receives defined content types, revision limits, usage limits, and delivery states. Operators do not accept unlimited custom work through unstructured messages.

## 7. Core user roles

### Customer owner

Can:

- manage their business workspace
- edit the brand profile
- upload and manage assets
- submit content requests
- view outputs for their business
- request one standard revision
- approve and download outputs

Cannot:

- access another business
- access internal operator notes
- change internal cost or timing records
- access operator-only screens

### Internal operator

Can:

- view submitted requests
- inspect selected assets and brand context
- move requests through internal statuses
- add internal notes
- upload content outputs
- record cost and operator time
- resolve revision requests

### Internal administrator

Can perform operator actions and manage internal access. Advanced business administration is not required initially.

## 8. Required customer experience

### 8.1 Authentication

The user can create an account, sign in, sign out, and recover access through the selected Supabase authentication method.

### 8.2 Workspace onboarding

Required fields:

- business name
- website, optional when unavailable
- industry
- location
- main social platform
- products or services
- primary marketing goal

### 8.3 Brand profile

The initial profile is manually entered or proposed from available business information. It must be editable.

Fields:

- business description
- target audience
- brand voice
- visual style notes
- primary colors
- logo asset, optional
- products or services
- current offers
- preferred calls to action
- claims or words to avoid
- preferred content types

Automated website analysis is useful later but not required for the first complete workflow.

### 8.4 Asset library

The owner can upload and view:

- logos
- product photos
- service photos
- team photos
- business-location photos
- video clips
- promotional materials

Requirements:

- original objects remain immutable
- assets remain private by default
- the system records the storage path, media type, filename, size, uploader, and creation time
- owners can remove an asset from active use
- customer access is enforced with Row Level Security

### 8.5 Content request

Required inputs:

- content type: image or short video
- target platform
- instruction or goal
- selected assets
- optional call to action

The owner submits the request into a visible status flow.

### 8.6 Request statuses

Use a small, explicit state machine:

- `draft`
- `submitted`
- `in_progress`
- `ready_for_review`
- `revision_requested`
- `approved`
- `cancelled`

Only valid state transitions should be allowed.

### 8.7 Operator queue

Operators can:

- filter requests by status
- open a request
- view the business brand profile
- view selected assets
- add internal notes
- record operator minutes
- record actual production cost in integer cents
- upload an output
- mark it ready for customer review

The operator interface can be visually simple. Reliability and clarity matter more than polish.

### 8.8 Output review

The customer can:

- preview the delivered image or video
- read the proposed caption and hook
- approve the output
- request one standard revision with instructions
- download the approved file

Each output is versioned. A new version does not overwrite the previous version.

### 8.9 Content history

The owner can see past requests, statuses, output versions, approvals, and downloads for their business.

## 9. Authenticity policy

Rocket is real-asset-first, not real-asset-only.

Authentic business assets are required when content represents:

- products
- services
- staff or customers
- a physical location
- inventory
- completed work
- results
- before-and-after transformations

Rocket may generate decorative content such as:

- abstract backgrounds
- typography
- transitions
- motion graphics
- overlays
- non-representational effects
- logo animation

Rocket must not knowingly create:

- fake testimonials
- nonexistent products or services
- fake customers presented as real
- misleading transformations
- fabricated business outcomes
- false prices or claims

## 10. Data model

The operator-assisted MVP requires these entities:

### `profiles`

Application profile linked one-to-one with the authentication user.

### `businesses`

Business workspace and onboarding information.

### `business_members`

Links users to businesses with workspace roles.

### `internal_roles`

Marks approved internal users as operators or administrators.

### `brand_profiles`

Editable brand context for one business.

### `assets`

Private uploaded media metadata and storage paths.

### `content_requests`

Customer request, platform, content type, instruction, status, internal notes, operator time, and production cost.

### `content_request_assets`

Join table between requests and selected assets.

### `content_outputs`

Versioned delivered media, caption, hook, customer-visible notes, and approval state.

### `revision_requests`

Structured revision request attached to a specific output version.

### `activity_events`

Audit-oriented timeline events for important user and operator actions.

Every customer-data table must have Row Level Security.

## 11. Required MVP features

- authentication
- business workspaces
- editable onboarding
- editable brand profile
- private asset upload
- basic asset library
- Create Mode request form
- request status tracking
- internal operator queue
- output upload
- customer review
- one standard revision request
- approval
- download
- content history
- cost and operator-time tracking
- basic activity events

## 12. Explicitly excluded from the operator-assisted MVP

- automated image generation
- automated video generation
- model routing
- automated visual quality control
- Remotion assembly
- background job orchestration
- Stripe billing
- usage credits
- social account integrations
- social scheduling
- direct publishing
- Autopilot
- advanced analytics
- competitor research
- trend research
- cross-business learning
- complex ROI attribution
- email marketing
- paid advertising
- CRM or lead management
- review management
- multi-location support
- advanced team permissions

## 13. Metrics

Track from the first pilot:

### Activation

- onboarding completed
- brand profile confirmed
- first asset uploaded
- first request submitted
- first output delivered
- time to first approved output

### Usage

- requests per business
- repeat-request rate
- assets uploaded
- downloads

### Quality

- approval rate
- revision-request rate
- outputs approved without revision
- customer quality rating, when collected

### Operations and economics

- operator minutes per request
- direct production cost per request
- output versions per approved request
- turnaround time
- support issues

### Business

- active pilot businesses
- businesses that repeat
- willingness to pay
- free-to-paid conversion
- monthly recurring revenue after paid testing begins
- retention and churn reasons

## 14. Pilot success criteria

The first free pilot should target approximately ten businesses.

A useful initial success threshold is:

- at least eight complete onboarding
- at least seven submit or receive content
- at least seventy percent of delivered outputs are considered publishable
- at least five businesses return for another request
- the workflow works without extensive explanation
- operator cost and time fit a plausible subscription
- no repeated quality or reliability issue makes the product unusable
- several businesses express clear interest in continued use

Free usage is not evidence of willingness to pay. Paid subscription testing follows the free pilot.

## 15. Pricing hypothesis

Pricing is a hypothesis until production costs, operator time, repeat usage, and willingness to pay are measured.

Initial ranges may be tested around:

- Starter: approximately $99 per month
- Growth: approximately $199 per month
- Higher-touch or future Autopilot: approximately $299 per month

Do not implement billing or finalize package limits before the core workflow works and at least one customer is ready to continue.

## 16. Go-to-market principle

Build horizontally. Sell narrowly.

Run one vertical campaign at a time with vertical-specific:

- examples
- demos
- outreach
- landing-page messaging
- onboarding assistance

Compare response, onboarding, repeat demand, approval, willingness to pay, operator burden, and economics. Concentrate on the strongest category.

## 17. Long-term direction

After the operator-assisted workflow is validated, Rocket may progressively automate:

1. caption and hook drafting
2. structured creative direction
3. selected image workflows
4. selected short-video workflows
5. background jobs and generation status
6. automated quality checks
7. subscriptions and usage limits
8. social scheduling
9. Autopilot content planning

Each addition requires evidence and an explicit stage. See `docs/ARCHITECTURE-FUTURE.md`.
