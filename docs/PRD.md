# ROCKET — Product Requirements Document (Merged Final)

_Working title (trademark/domain check before public launch). v3.0 — July 2026. Purpose: foundation the product + give Claude Code context. Synthesis of three founder drafts (Akshar = execution/strategy, Rishit = competitive grounding/positioning, Mahin = GTM/domain). Research protocol lives in a separate `RESEARCH.md` (Akshar + Mahin)._

---

## 1. Executive summary

Rocket is an **AI social media employee for small businesses**, delivered as SaaS. A business connects its website + social accounts, gives basic brand info, and uploads/selects real photos and clips. Rocket generates branded images, short-form videos, motion graphics, captions, hooks, and post ideas. The owner edits, approves, schedules, and publishes from one simple platform.

**Two modes:**

- **Create Mode** — owner requests something specific ("make a reel promoting our weekend special using these photos") -> Rocket returns ready-to-post options.
- **Autopilot Mode** — Rocket proactively prepares a weekly content plan ("here are your four posts for next week — approve, edit, regenerate, or schedule").

**Long-term vision:** an AI marketing employee for small businesses. **Initial scope:** organic social content only — NOT email, paid ads, websites, CRM, reviews, or lead follow-up.

**The one differentiator:** AI **video enhancement** — turning a business's real phone footage into agency-quality video. Images, captions, and motion graphics are supporting content (the full engine); video quality is what makes Rocket special and is the hardest thing to do well.

---

## 2. Core thesis

AI can already make high-quality images, video, motion graphics, captions, and ads. But small-business owners: don't know which tools to use, don't want to learn creative software, can't prompt well, don't know what to make, can't keep brand consistency, struggle to post regularly, won't juggle disconnected tools, and can't justify an agency.

**The thesis is NOT "invent a new model or category."** It's: _existing AI creative + social tools prove the workflow works — Rocket packages it more simply, makes AI video meaningfully better, and distributes it directly to small businesses that haven't adopted these tools._ The moat is not model access (a commodity behind our abstraction) — it's onboarding, workflow, brand context, the clean pipeline, distribution, billing, approvals, and recurring usage.

---

## 3. Positioning

- **Primary:** Your AI social media employee.
- **Functional:** Create and schedule a week of branded social content in minutes.
- **Outcome:** Stay active on social media without hiring an editor, creator, or agency.
- **Anchor pricing against** the agency (\$1-2.5k/mo) and the owner's hours — never against \$15 design tools.

**Rocket is NOT:** a traditional agency; a manual video-editing service; a general chatbot; a complex creative suite; a CRM/marketing-automation platform; a tool for professional creators; a thin interface exposing model settings. Rocket hides technical complexity and completes the workflow for the customer.

**Competitive grounding (validated patterns Rocket borrows):** Predis (brand-aware generation, editable content, approvals, calendars, multi-platform publish); Vendasta Social AI (recurring proactive planning, conversational revisions, auto-scheduling); HighLevel ("AI employee" framing, not "access to AI models"); Higgsfield (image-to-video, motion control, cinematic movement, unified creative engine — which Rocket _simplifies_ for non-technical owners); Ocoya (simple create/schedule/publish, accessible pricing). **Copy patterns/workflows/categories only — never proprietary code, branding, names, copyrighted assets, exact marketing language, or a confusingly similar UI.**

---

## 4. Product principles (the law)

1. **Grounded on real footage.** Everything representational about the business starts from real photos/clips the business provided. See section 9 for the exact authenticity line.
2. **Beautify, never fabricate.** Enhancement makes real things look their best; it never depicts products/food/spaces/people/results the business doesn't actually have. Legal + trust + research integrity.
3. **Video is the differentiator.** The full engine makes images/motion-graphics/captions too, but video enhancement is the special thing and gets the quality obsession.
4. **Guided for projects, quick-ask for singles; approve, don't prompt.** Owners judge outputs; they never engineer inputs or touch model settings. Fifth-grader-simple.
5. **Invisible complexity.** Pipeline, keyframes, QC, retries all internal. The owner's firewall is the finished piece.
6. **One translation layer.** lib/translation is the ONLY code that builds generation prompts (intent + Brand Profile -> two-layer system prompt). Nothing else constructs prompts.
7. **The Rocket agent is the smart custom layer** (section 11): per-business brain, plain-language conversation, routing.
8. **Taste in data, not code.** Recipes, rubrics, banned phrases, presets, thresholds = editable rows.
9. **Cost-gated generation.** Metered, capped (monthly slots + daily circuit breaker), previewed.
10. **Wait time is showtime.** Generation progress is a primary screen, never a spinner.
11. **Build horizontally, sell narrowly, expand on evidence** (section 6).

---

## 5. Target customer

Small businesses that use/want social media but lack marketing staff: salons/barbers, restaurants/cafes, fitness studios, auto detailers, real estate, home services, med spas, retail, photographers, event businesses, professional services. Ideal customer has a website/social account, visual products/services/work, some existing photos, wants to post consistently, will approve content, can't justify an agency, wants a recurring solution not another creative tool.

---

## 6. Horizontal product, focused sales

Build **one horizontal product** (onboarding, generation, video, image, captions, approvals, calendar, scheduling, analytics) that works across business types. But **market in focused vertical campaigns** — two weeks of salon-specific outreach/examples/landing-copy/demos, then restaurants, then auto detailers — comparing response, onboarding, usage, approval, repeat demand, willingness to pay. **Principle: build horizontally, sell narrowly, expand on evidence.** (This is also the hourglass — data picks the vertical to concentrate on.)

---

## 7. Core product experience

**Step 1 — Account/workspace:** business name, website, industry, main platforms, location, products/services, primary goal.
**Step 2 — Brand setup:** Rocket analyzes website/logo/colors/public social/products/audience/tone -> proposes a **Brand Profile** (voice, visual style, colors, logo usage, audience, offers, CTAs, words/claims to avoid, preferred content types). Owner reviews/edits/confirms. (~5 min, once.)
**Step 3 — Connect sources:** Instagram, Facebook, TikTok, Google Business, website, Drive, camera roll, uploads -> a reusable **asset library** (product/service/team/location photos, clips, prior posts, logos, prior Rocket content).
**Step 4 — Create Mode:** simple inputs (prompt, selected assets, content type, platform, optional CTA). Rocket makes creative decisions automatically; advanced model controls hidden.
**Step 5 — Autopilot Mode:** weekly plan from brand + category + assets + prior posts + promotions + prior approvals + performance data -> recommended ideas, drafts, missing-asset requests, suggested schedule. Owner approves all / edits / regenerates / changes goal / replaces asset / requests another concept / schedules.

---

## 8. Supported content (the full engine)

Three co-equal content categories in the product (study measures only the video slice — see RESEARCH.md):

1. **Branded image posts** — promos, product highlights, announcements, offers, testimonials (real only), educational, simple carousels.
2. **Short-form video (the differentiator)** — Reels/TikTok/Shorts, product videos, transformations, before-and-afters (real only), promos, image-to-video, montages.
3. **Motion graphics** — animated offers, text-led promos, event announcements, price/service highlights, logo animations, kinetic typography.

Video is the most important capability and quality bar; images + motion graphics round out the engine because businesses need them.

---

## 9. Authenticity policy (THE risk boundary — read carefully)

Rocket is **real-asset-first for anything representational, and may generate decorative elements freely.** The bright line:

- **AI may generate DECORATIVE elements** (no viewer treats them as a factual claim): motion graphics, kinetic typography, animated text/price/offer callouts, backgrounds, transitions, effects, overlays, logo animations.
- **AI may NOT fabricate REPRESENTATIONAL content** (viewers treat it as "this is what I'll get"): the business's products, food, physical space, staff/people, work results, before-and-afters. These MUST be grounded in real business footage.

**The test:** _would a customer feel deceived if they knew this specific element was AI-generated?_ Animated "WEEKEND SALE" swoosh -> no, fine. A generated burger the restaurant doesn't serve -> yes, forbidden. Kinetic typography of a real price -> fine. A generated "customer" giving a testimonial -> never.

Rocket must NEVER fabricate: fake testimonials, products/services not offered, misleading before-and-afters, fake customers-as-real, false outcomes. **Why this exact line:** (1) false-advertising liability attaches to representational claims, not decoration; (2) authenticity is the brand promise; (3) research integrity — the video study measures _enhancement_, so representational fabrication would muddy the AI-vs-raw comparison.

---

## 10. AI content pipeline (one controlled system)

Both trigger paths (Create Mode request, Autopilot scheduled job) feed the same pipeline. Models never talk to each other directly — everything routes through the pipeline so each step is logged, checked, and traceable. **Photo/clip AND text intent both required** (models can't reliably infer intent from a photo alone; missing either -> slop).

1. **Understand** — read prompt + selected assets + Brand Profile + platform + format + category.
2. **Creative direction (AI Director)** — produce a structured PLAN (concept, hook, scene sequence, visual treatment, animation, camera movement, text overlays, duration, caption direction, CTA). **This plan is the shared language every downstream model reads.**
3. **Asset preparation (image stage)** — improve lighting, remove distractions, crop/extend framing, remove backgrounds, clean product presentation, prep for animation. Cheap model to iterate, premium for finals.
4. **Generation** — pipeline selects workflow (image gen/edit, image-to-video, text-to-video, video edit, motion graphics, template assembly). Customer never picks the model.
5. **Assembly (Remotion)** — combine scenes, trim, add captions (overlay layer — the video model NEVER draws text), branding, transitions, audio (beat grid), export format.
6. **Quality review (Claude vision)** — check severe artifacts, distorted products, identity changes, incorrect text, brand violations, unusable motion, poor composition. <=2 auto-retries, Ken-Burns fallback (never ship garbage, never block). Early phase: founders also review manually behind the scenes.
7. **Customer approval** — one or more options -> approve / edit text / regenerate / request changes / select another concept / schedule / download.

Every model call goes through lib/models/client.ts -> logs model, seconds, cost, retries, accepted to the generations ledger. Slot check + daily COGS circuit breaker before any paid job. Full traceability: original asset -> enhanced still -> scene -> render.

---

## 11. The Rocket agent (per-business orchestrator)

The smart custom layer that makes Rocket feel like an employee, not a generate button. One persistent agent per business: holds the living Brand Profile + history, talks to the owner in plain language, and **routes intent** — Create-Mode project, quick single, tweak, Autopilot plan adjustment, or just answering a confused owner. lib/agent decides WHAT to do and WITH WHAT CONTEXT; lib/translation decides HOW to phrase; the pipeline executes. Living profile: owner can say "we dropped the winter menu" and it updates; every approve/reject/edit writes to brand_profiles.learned. Concierge phase: founders ARE the agent, manually.

---

## 12. Operator-assisted phase (early)

The early product is partially manual behind the scenes. The customer still uses Rocket software (account, onboarding, upload, request, review, revise, download). Founders may manually select models, refine prompts, reject bad generations, assemble hard outputs, repair errors, do final QC. **Temporary.** Every manual op is tracked to learn: which steps repeat, which to automate, where generation fails, time per customer, cost per output. _The customer buys access to Rocket, not founder hours._

---

## 13. MVP scope

**Required:** account creation; workspace; website-based brand onboarding; editable brand profile; asset upload; basic asset library; Create Mode; image-post generation; short-video generation; caption/hook generation; content review; regenerate; approve; download; content history; usage limits; internal operator dashboard.
**Optional (only if simple):** content calendar; one social integration; scheduled publishing; basic prompt history.
**Explicitly excluded:** advanced analytics; full competitor research; autonomous weekly planning; cross-business learning; complex ROI attribution; advertising; email; CRM; lead management; review management; messaging automation; many model providers; advanced team permissions; multiple locations.

---

## 14. Free discovery program (~10 businesses)

Each gets: Rocket account, brand onboarding, Create Mode access, a defined number of generated posts/videos, one standard revision per output, a limited pilot period. **Tests:** onboarding, usability, generation quality, video quality, content preferences, asset availability, customer behavior, repeat usage, production time, generation cost, reliability. **NOT treated as proof of willingness to pay** (free != buying decision). Track per business: onboarding completion, assets uploaded, requests, content generated, approval rate, regen rate, revision requests, downloads, scheduled/published, repeat usage, feedback, production time, model cost, operator time (**the capacity number — sets max concurrent pilots**), willingness to continue.

**Validation criteria (free phase succeeds when):** >=8 complete onboarding; >=7 generate/receive content; >=70% of delivered content approved/publishable; >=5 return for another generation; usable without heavy explanation; production cost fits a plausible subscription; no repeated unusable quality problem; several express clear continued interest. Then begin paid testing.

---

## 15. Product versions

- **V0 — Operator-assisted MVP:** onboarding, brand profile, asset upload, Create Mode, image+video generation, captions, approval, downloads, founder-assisted QC.
- **V1 — Self-serve creation SaaS:** automated onboarding, better asset library, image/video/motion-graphics generation, editing/regeneration, content calendar, scheduling, subscriptions.
- **V1.5 — Autopilot:** automatic weekly suggestions, weekly draft generation, asset requests, batch approval, publishing, basic analytics, learning from approvals/rejections.
- **V2 — AI social media employee:** proactive planning, trend research, competitor research, stronger analytics, performance-informed recommendations, conversational control, monthly reports, multi-platform optimization.
- **V3 — broader AI marketing employee** (only after retention on social content): email, paid ads, lead follow-up, reputation, reactivation, websites, broader automation. _Guarded — this is the scope-creep to resist until social content is proven._

---

## 16. Pricing hypotheses (test, don't fix before data)

Differentiator across tiers = **how much the owner does vs. how much Rocket does** (you drive -> co-pilot -> autopilot):

- **Starter \$99/mo** — one business, limited generations, branded images, limited short videos, captions, downloads, basic scheduling. _("make content")_
- **Growth \$199/mo** — more image+video generations, content calendar, stronger brand memory, more connected accounts, faster generation, additional revisions, basic Autopilot. _("manage content")_
- **Autopilot \$299/mo** — weekly content generation, approval queue, scheduling, performance summaries, priority quality, minimal owner involvement. _("it runs itself")_

Don't win on being cheapest (low-priced tools exist). Charge for creative work + time replaced. Mechanics: premium render = more slots; first regen free then fractional; QC failures refund; demo capped/absorbed; daily circuit breaker; never unlimited. Track generation cost per output against price from day one.

---

## 17. Core metrics

**Activation:** onboarding completion, brand profile confirmed, first asset, first request, first content, time-to-first-approved. **Usage:** generations/business, active businesses, repeat-generation rate, Create vs Autopilot usage. **Quality:** approval rate, regen rate, revision rate, publishability, severe-artifact rate, customer rating. **Business:** free-to-paid conversion, MRR, ARPU, gross margin, retention, churn, upgrade rate. **Economics:** cost per output, attempts per approved output, operator time, cost per customer. **Content outcomes (where available):** views, reach, watch time, shares, saves, profile visits, clicks, inquiries. North star: **content actually posted.** Don't promise revenue attribution until reliably measurable.

---

## 18. Go-to-market

Founder-led sales, all three founders. **Channels:** local direct outreach, cold email, IG DMs, LinkedIn, local visits, referrals, community groups, business associations, vertical campaigns. **Approach:** show the product, not the AI — personalized generated examples, before-and-afters, short demos, simple value prop, free limited pilot. **Structure:** one focused vertical campaign at a time (wk 1-2 salons, 3-4 restaurants, 5-6 auto detailers), compare response/onboarding/usage/approval/repeat/willingness-to-pay, concentrate on the strongest. **Legal:** parent-fronted LLC + adult-owned Stripe before the first paid customer (founders are minors).

---

## 19. Main risks

**"Only a wrapper"** -> owns onboarding, workflow, context, distribution, billing, approvals, recurring usage; don't claim model access is the moat. **Competitors add better video** -> win on simplicity, acquisition, brand memory, SMB-specific workflow. **Generation costs too high** -> track from pilot 1, limit included generations, price around real economics, slots + daily breaker. **Outputs look generic/artificial** -> brand context, authentic assets, better prompts, controlled templates, human QC early. **Customers won't self-serve** -> Autopilot becomes primary; complete the job, don't require the owner to become a creative expert. **Team overbuilds** -> ship the basic loop (onboard -> create -> review -> approve -> download/schedule) before intelligence. **Becomes an agency** -> standardize inputs, generation, revision limits, formats, delivery, pricing; manual work only behind a shared product workflow.

---

## 20. Immediate execution plan (8 weeks)

**Wk 1:** finalize MVP scope; test Higgsfield + competing tools + benchmark quality (this is also the founder R&D + Stage-0 cost/model data); design onboarding, brand profile, Create Mode; define free-pilot limits; recruit initial businesses.
**Wk 2:** build account/workspace, onboarding, asset upload, request submission; manually produce initial outputs; build review/approval screens.
**Wk 3-4:** onboard first free businesses; deliver content through Rocket; track every manual op; collect feedback; improve onboarding + output quality; identify most-used content types.
**Wk 5-6:** automate highest-frequency workflows; add direct model integrations; content history; usage limits; improve regen/revision; continue acquisition.
**Wk 7-8:** complete free pilot; analyze usage + costs; determine initial pricing; launch paid subscription testing; pick next vertical campaign.

**8-week success:** functioning SaaS interface; onboarding; brand profiles; asset upload; image+video creation; captions; approval/revision; >=8 onboarded businesses; repeated generation; known model+operator costs; measurable approval/repeat-use rates; a clear paid offering; enough evidence to continue / simplify / pivot.

---

## 21. Tech stack & architecture (Claude Code context)

Next.js 15 (App Router); TypeScript strict; Tailwind; Supabase (Postgres/Auth/RLS); Inngest (all pipelines/crons/progress events); Remotion (assembly + text overlays); Cloudflare R2 (originals never overwritten); **direct model APIs** (Kling/Veo/Wan/Nano Banana — code control; fal OK as trivial early shortcut); Anthropic API (Director, critic, vision QC); Stripe; Framer Motion. **Higgsfield is NOT the backend** — R&D sandbox + research fallback only. Key modules: lib/translation (only prompt constructor), lib/agent (orchestrator), lib/pipeline, lib/models (metered client), /app/admin (operator dashboard). Full DDL, contracts, and stage plan in STAGES.md + stages/*.md. Quality gate = the golden set (10 fixed briefs, >=8/10 rated >=4 by both builders) — the line between R&D and launch.

---

## 22. Research (pointer)

A controlled study — _does AI-enhanced video increase engagement + purchase intention vs. raw video for small businesses, and does it differ across verticals?_ — runs on a **frozen product version** under a **separately approved protocol**. Product-development pilot data is NOT automatically formal experimental data. **The product build does not wait on the study.** Full protocol, design, ISEF/IRB, and timeline: RESEARCH.md (Akshar + Mahin).

---

## 23. Final statement

Rocket is an AI social media employee for small businesses. It learns the brand, turns prompts + real assets into branded images and short-form video, lets the owner approve or edit, and schedules from one simple platform. Inspired by proven products (Predis, Vendasta, Ocoya, HighLevel) plus Higgsfield's creative video capabilities. Rocket doesn't invent a category — it packages proven AI marketing capability into software that's simpler, more visual, more video-capable, and easier to sell directly to small businesses.
