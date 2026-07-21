# Superseded — v1 operator-assisted docs

**Do not follow anything in this folder.** These are the original
operator-assisted MVP documents, replaced in full by the v3.0 PRD.

They are kept only for provenance. Where they conflict with `docs/PRD.md`,
`docs/STAGES.md`, or the root `CLAUDE.md`, the current documents win.

## What changed

The old plan deliberately deferred the AI generation pipeline and forbade
Inngest, Remotion, Stripe, and Cloudflare R2. The current PRD requires all of
them — the generation pipeline _is_ the product. The old `CLAUDE.md` would
actively block the current build, which is why it was replaced rather than
merged.

## Stage numbering collision — read this

The two plans both start at "Stage 0" and mean different things:

| Number | Old (this folder)                                  | Current (`docs/STAGES.md`)      |
| ------ | -------------------------------------------------- | ------------------------------- |
| 0      | Foundation — auth, schema, RLS, CI (**completed**) | Model bake-off                  |
| 1      | Onboarding + assets                                | Scaffold + harness              |
| 2      | Create Mode + operator queue                       | Brand brain + translation layer |
| 3      | Delivery + approval                                | Generation pipeline             |

Always say "current Stage N" or "old Stage N". Unqualified stage numbers are
ambiguous across this boundary.

## What the completed old Stage 0 delivered

That work is live and largely carries forward into current Stage 1
(scaffold + harness). See `docs/HANDOFF.md` for exactly what survives, what
must change, and why.
