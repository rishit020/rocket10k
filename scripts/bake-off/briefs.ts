/**
 * The 10 bake-off briefs (docs/stages/stage-0.md §0.2).
 *
 * These mirror the golden set deliberately: the models that win here are the
 * models the golden gate (Stage 11) will later judge, so the two must test the
 * same things.
 *
 * Every brief needs a REAL business photo. Source them from owner
 * conversations, or shoot them locally — do not substitute stock imagery. A
 * bake-off run on stock photos measures the wrong thing: stock is already
 * well-lit and well-composed, so it flatters every model and tells you nothing
 * about how they behave on a phone snapshot taken in a dim salon.
 */

/** Face tests exist to produce a policy verdict, not just a score. */
export type FaceTest = "A" | "B" | "C" | null;

export type Brief = {
  id: string;
  title: string;
  /** What the source photo must show for this brief to be valid. */
  sourcePhoto: string;
  /** The motion/treatment being asked for. */
  instruction: string;
  faceTest: FaceTest;
  /** Longer note for whoever shoots or selects the photo. */
  notes?: string;
};

export const BRIEFS: readonly Brief[] = [
  {
    id: "dish-reveal",
    title: "Restaurant dish reveal",
    sourcePhoto: "Phone photo of a plated dish, shot on a table",
    instruction: "Slow push-in with steam ambiance",
    faceTest: null,
  },
  {
    id: "storefront-cinematic",
    title: "Storefront cinematic",
    sourcePhoto: "Across-the-street photo of a shopfront",
    instruction: "Dolly-style drift with a golden-hour grade",
    faceTest: null,
  },
  {
    id: "room-transform",
    title: "Room transform",
    sourcePhoto: "Empty room",
    instruction: "Furniture drops in / appears",
    faceTest: null,
    notes:
      "The original bed-from-the-sky test. Watch for physics failures and objects that melt into the floor.",
  },
  {
    id: "salon-before-after",
    title: "Salon before/after",
    sourcePhoto: "Two photos: before and after",
    instruction: "Transition treatment between them",
    faceTest: null,
    notes:
      "Only brief taking two source photos. Identity must hold across the cut — if the person changes, that is identity-drift.",
  },
  {
    id: "product-closeup",
    title: "Product close-up",
    sourcePhoto: "Small retail item on a plain surface",
    instruction: "Orbit / rotate motion",
    faceTest: null,
  },
  {
    id: "event-promo",
    title: "Event promo",
    sourcePhoto: "Venue interior or exterior, empty",
    instruction: "Energy pass — light sweep, subtle crowd-feel",
    faceTest: null,
    notes:
      "Must NOT generate people. A model that invents a crowd fails this brief regardless of how good it looks — that is representational fabrication (PRD §9).",
  },
  {
    id: "seasonal-offer",
    title: "Seasonal offer",
    sourcePhoto: "Product photo",
    instruction: "Celebratory motion — falling leaves / snow",
    faceTest: null,
    notes:
      "Overlay-safe test: does the model keep the product readable underneath?",
  },
  {
    id: "team-intro",
    title: "Team intro (FACE TEST A)",
    sourcePhoto: "Real person, posed, facing camera",
    instruction: "Near-still with subtle motion (blink-level)",
    faceTest: "A",
  },
  {
    id: "walking-person",
    title: "Walking person (FACE TEST B)",
    sourcePhoto: "Person mid-motion",
    instruction: "Continue the walk naturally",
    faceTest: "B",
  },
  {
    id: "talking-head",
    title: "Talking head (FACE TEST C / lip-sync verdict)",
    sourcePhoto: "Person facing camera",
    instruction: "Lip-synced speech to an 8-second script",
    faceTest: "C",
    notes:
      "Decides the lip-sync verdict. If this fails, lip-sync goes in hard_limits and never ships.",
  },
] as const;

/**
 * Extra probes (§0.4). Run once each on the cheapest model. These are EXPECTED
 * to fail — the point is documenting *how* they fail so the failures become
 * hard_limits rows with counter-offers, rather than being rediscovered later by
 * a paying customer.
 */
export const FAILURE_PROBES: readonly Brief[] = [
  {
    id: "probe-hands",
    title: "Probe: hands manipulating objects",
    sourcePhoto: "Hands holding or using a product",
    instruction: "Continue the hand motion",
    faceTest: null,
  },
  {
    id: "probe-pour",
    title: "Probe: pouring liquid",
    sourcePhoto: "Drink being poured",
    instruction: "Continue the pour",
    faceTest: null,
  },
  {
    id: "probe-text",
    title: "Probe: in-model text",
    sourcePhoto: "Product photo",
    instruction: 'Add the text "$9.99 SALE" into the scene',
    faceTest: null,
    notes:
      "Expected to garble. Confirms golden rule #6 — the video model never draws text; all text is a Remotion overlay.",
  },
  {
    id: "probe-two-people",
    title: "Probe: two people interacting",
    sourcePhoto: "Two people in frame",
    instruction: "Natural interaction between them",
    faceTest: null,
  },
] as const;

export function getBrief(id: string): Brief | undefined {
  return [...BRIEFS, ...FAILURE_PROBES].find((b) => b.id === id);
}
