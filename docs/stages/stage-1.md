# Stage 1 — Scaffold + harness (Owner: A) — FULL SPEC

**Session opener:** "Read docs/stages/stage-1.md and CLAUDE.md. Scaffold the repo exactly as specified. Plan first, show me the plan before executing."

## 1.1 Folder tree (create exactly this)

```
/app                  # routes (R leads later; scaffold auth + shell only)
/components           # R's domain; empty + ui/ placeholder
/contracts            # Zod schemas — LAW. Changes need both founders.
/lib/db               # supabase client, generated types
/lib/models           # client.ts (metered model wrapper), router.ts
/lib/translation      # THE ONLY prompt constructor (two-layer engine + versioned constants)
/lib/pipeline         # ingest/, generate/ (empty scaffolds)
/lib/billing          # empty scaffold
/inngest              # client.ts, functions/
/scripts              # bake-off (from stage 0), golden-set.ts (stub)
/docs                 # PRD.md, STAGES.md, HANDOFF.md, design-refs/, stages/
```

## 1.2 Database — run as initial Supabase migration

```sql
create table businesses (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users not null,
  name text not null, segment text, ig_handle text, website text,
  goal text check (goal in ('foot_traffic','dms','bookings','brand')),
  daily_cogs_cap_cents int default 2000,  -- per-client circuit breaker (PRD 5.4)
  created_at timestamptz default now()
);
create table assets (  -- originals; NEVER overwritten
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses not null,
  url text not null, kind text default 'image', usable bool default true,
  source text default 'upload',  -- upload | ig_scrape
  created_at timestamptz default now()
);
create table enhanced_stills (  -- traceability: asset -> still -> scene
  id uuid primary key default gen_random_uuid(),
  asset_id uuid references assets not null,
  url text not null, instruction text, preset text,
  created_at timestamptz default now()
);
create table brand_profiles (
  business_id uuid primary key references businesses on delete cascade,
  offer text, audience text, tone text, colors text[], logo_url text,
  offerings jsonb default '[]',   -- [{name, description, price}] (Rishit schema)
  voice_avoid text[] default '{}',
  learned jsonb default '{}',     -- approval signals, existing-content learnings
  facts jsonb default '[]', confirmed_at timestamptz
);
create table projects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses not null,
  kind text default 'video_project' check (kind in ('video_project','quick_ask')),
  trigger text default 'owner' check (trigger in ('owner','operator','scheduled')),
  idea_text text, triage jsonb, recipe_id uuid,
  status text default 'draft' check (status in
    ('draft','capturing','generating','ready','delivered','failed')),
  created_at timestamptz default now()
);
create table shots (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects not null,
  idx int, spec text, upload_url text,
  qc_score int, qc_feedback text,
  status text default 'pending' check (status in ('pending','uploaded','passed','retake'))
);
create table scenes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects not null,
  idx int, plan jsonb, keyframe_url text, clip_url text,
  qc_status text default 'pending', regen_count int default 0
);
create table renders (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects not null,
  format text check (format in ('9x16','1x1','16x9','cover','story','square')),
  url text, duration_ms int
);
create table post_kits (
  project_id uuid primary key references projects,
  caption text, hashtags text[], hooks text[],
  audio_rec jsonb, post_time text
);
create table generations (  -- THE COGS LEDGER. Every model call. No exceptions.
  id uuid primary key default gen_random_uuid(),
  project_id uuid, step text not null, provider text not null, model text not null,
  input_ref text, seconds numeric, cost_cents int not null,
  latency_ms int, retry_of uuid, accepted boolean, failure_type text,
  created_at timestamptz default now()
);
create table recipes (
  id uuid primary key default gen_random_uuid(),
  name text, segment text, structure jsonb not null,
  source text default 'curated', performance_notes text, active bool default true
);
create table hard_limits (
  id uuid primary key default gen_random_uuid(),
  pattern text not null, reason text, counter_offer text,
  added_from text default 'manual'
);
create table rubric_rows (id uuid primary key default gen_random_uuid(),
  criterion text not null, weight int default 1, active bool default true);
create table banned_phrases (phrase text primary key);
create table subscriptions (
  business_id uuid primary key references businesses,
  stripe_customer_id text, stripe_sub_id text, tier text,
  video_slots_monthly int, period_start timestamptz, period_end timestamptz
);
create table credit_ledger (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references businesses not null,
  delta_slots numeric not null,
  reason text check (reason in ('video','premium_video','regen','derivative','refund_qc_fail','grant')),
  project_id uuid, created_at timestamptz default now()
);
-- RLS: enable on ALL tables; policy = owner_user_id match via businesses join.
```

## 1.3 Contracts (/contracts/index.ts — initial law)

```ts
import { z } from "zod";
export const Goal = z.enum(["foot_traffic", "dms", "bookings", "brand"]);
export const BrandProfile = z.object({
  businessId: z.string().uuid(),
  offer: z.string(),
  audience: z.string(),
  tone: z.string(),
  colors: z.array(z.string()),
  logoUrl: z.string().url().nullable(),
  facts: z.array(z.string()).min(5),
  goal: Goal,
});
export const Triage = z.object({
  feasible: z.boolean(),
  counterOffer: z.string().nullable(),
  reason: z.string(),
});
export const ShotSpec = z.object({ idx: z.number(), spec: z.string() });
export const ScenePlan = z.object({
  idx: z.number(),
  description: z.string(),
  motion: z.string(),
  keyframeInstruction: z.string(),
  overlayText: z.string().nullable(),
  durationMs: z.number(),
});
export const ProgressEvent = z.object({
  projectId: z.string().uuid(),
  step: z.string(),
  sceneIdx: z.number().nullable(),
  status: z.enum(["started", "done", "retrying", "failed"]),
  message: z.string(),
});
export const PostKit = z.object({
  caption: z.string(),
  hashtags: z.array(z.string()),
  hooks: z.array(z.string()).length(3),
  audioRec: z
    .object({
      name: z.string(),
      bpm: z.number(),
      deepLink: z.string().url(),
      syncNote: z.string(),
    })
    .nullable(),
  postTime: z.string(),
});
```

## 1.4 Model client (lib/models/client.ts — the ONLY door to model APIs)

```ts
type GenArgs = {
  step: string;
  provider: "fal" | "anthropic" | "higgsfield" | "elevenlabs";
  model: string;
  input: unknown;
  projectId?: string;
  retryOf?: string;
};
export async function generate(
  args: GenArgs,
): Promise<{ output: unknown; costCents: number; generationId: string }>;
// - dispatches to provider adapter
// - computes cost (per-model $/sec table in router.ts, seeded from Stage 0)
// - ALWAYS inserts a `generations` row (even on failure, accepted=null until QC)
// - throws typed errors; never silently swallows
```

`router.ts`: `pickModel(step, tier: "standard"|"premium"|"demo")` reading a config object populated from Stage 0's verdict.

## 1.5 Harness setup checklist

- Inngest: client + `hello.ts` function proving local dev + event send works.
- R2: `uploads/ keyframes/ clips/ finals/` buckets; `signedUploadUrl()` + `signedGetUrl()` helpers.
- Auth: Supabase Google OAuth + magic link; `/login`, session middleware.
- Hook (`.claude/settings.json`): PostToolUse on Write|Edit → `npm run typecheck && npm run lint`; exit 2 on failure so Claude fixes in-session.
- `/wrap-up` skill (`.claude/skills/wrap-up/SKILL.md`): run typecheck+lint+tests → conventional commit → push → `gh pr create` → squash-merge if checks green → prompt me for HANDOFF.md updates → write them.
- Plugins: `/plugin install` typescript-lsp, frontend-design, commit-commands, code-review (official); superpowers, context7 (community); playwright (partner). MCP: Supabase (DEV project keys only), GitHub.
- GitHub repo settings: squash-merge only · auto-delete head branches · branch protection on main (require checks).
- CI (GitHub Action): typecheck + lint on every PR.

## Acceptance

□ `npm run dev` clean, auth round-trips □ migration applied; RLS verified (user B cannot read user A's business) □ test `generate()` call writes a `generations` row with cost □ Inngest hello function fires locally □ hook demonstrably bounces a type error □ `/wrap-up` runs end-to-end once □ CI green on a trivial PR
