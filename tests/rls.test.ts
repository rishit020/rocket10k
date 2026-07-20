import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Row Level Security integration tests.
 *
 * These run against a real Supabase project with the migrations applied. They
 * skip when credentials are absent so `npm test` works on a fresh checkout —
 * but skipping is not passing. Run them before trusting the policies:
 *
 *   supabase db push   # or apply supabase/migrations manually
 *   npm test
 *
 * The service-role client is used ONLY to create fixtures. Every assertion
 * runs through an anon-key client signed in as a specific user, which is the
 * only way to actually exercise RLS — service-role bypasses it entirely, so a
 * test written against it would pass no matter how broken the policies are.
 */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

const configured = Boolean(URL && ANON && SERVICE);

const stamp = Date.now();
const USER_A = {
  email: `rls-a-${stamp}@example.com`,
  password: "test-password-a",
};
const USER_B = {
  email: `rls-b-${stamp}@example.com`,
  password: "test-password-b",
};

let admin: SupabaseClient;
let clientA: SupabaseClient;
let clientB: SupabaseClient;
let userAId = "";
let userBId = "";
let businessAId = "";

async function signedInClient(creds: { email: string; password: string }) {
  const client = createClient(URL!, ANON!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword(creds);
  if (error) throw error;
  return client;
}

describe.skipIf(!configured)("Row Level Security", () => {
  beforeAll(async () => {
    admin = createClient(URL!, SERVICE!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const a = await admin.auth.admin.createUser({
      ...USER_A,
      email_confirm: true,
    });
    if (a.error) throw a.error;
    userAId = a.data.user!.id;

    const b = await admin.auth.admin.createUser({
      ...USER_B,
      email_confirm: true,
    });
    if (b.error) throw b.error;
    userBId = b.data.user!.id;

    clientA = await signedInClient(USER_A);
    clientB = await signedInClient(USER_B);

    // User A creates a business and their own owner membership.
    const created = await clientA
      .from("businesses")
      .insert({ name: `Salon A ${stamp}`, created_by: userAId })
      .select("id")
      .single();
    if (created.error) throw created.error;
    businessAId = created.data.id;

    const member = await clientA
      .from("business_members")
      .insert({ business_id: businessAId, user_id: userAId, role: "owner" });
    if (member.error) throw member.error;
  }, 30_000);

  afterAll(async () => {
    if (!admin) return;

    // Order matters. `businesses.created_by` is `on delete restrict`, so
    // deleting user A while they still own a business fails silently and
    // leaks a test user on every run. Drop the business first.
    if (businessAId) {
      const { error } = await admin
        .from("businesses")
        .delete()
        .eq("id", businessAId);
      if (error) throw new Error(`business cleanup failed: ${error.message}`);
    }

    for (const id of [userAId, userBId].filter(Boolean)) {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) throw new Error(`user cleanup failed: ${error.message}`);
    }
  }, 30_000);

  it("lets an owner read their own business", async () => {
    const { data, error } = await clientA
      .from("businesses")
      .select("id, name")
      .eq("id", businessAId);

    expect(error).toBeNull();
    expect(data).toHaveLength(1);
  });

  it("stops customer B from reading customer A's business", async () => {
    const { data, error } = await clientB
      .from("businesses")
      .select("id, name")
      .eq("id", businessAId);

    // RLS filters rows out rather than raising — zero rows is the pass.
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("stops customer B from updating customer A's business", async () => {
    const { data } = await clientB
      .from("businesses")
      .update({ name: "hijacked" })
      .eq("id", businessAId)
      .select("id");

    expect(data ?? []).toEqual([]);

    const check = await admin
      .from("businesses")
      .select("name")
      .eq("id", businessAId)
      .single();
    expect(check.data?.name).not.toBe("hijacked");
  });

  it("stops customer B from joining customer A's business", async () => {
    const { error } = await clientB
      .from("business_members")
      .insert({ business_id: businessAId, user_id: userBId, role: "owner" });

    expect(error).not.toBeNull();
  });

  it("stops a customer from granting themselves an internal role", async () => {
    const { error } = await clientB
      .from("internal_roles")
      .insert({ user_id: userBId, role: "admin" });

    // internal_roles has no INSERT policy at all, so RLS default-denies.
    expect(error).not.toBeNull();
  });

  it("returns no internal roles to a normal customer", async () => {
    const { data } = await clientB.from("internal_roles").select("user_id");
    expect(data ?? []).toEqual([]);
  });

  it("stops an owner from reassigning created_by on their own business", async () => {
    // Enforced by a trigger, not RLS: WITH CHECK cannot see the old row, so it
    // cannot detect that a column changed. Reassigning created_by would hand
    // the target user the is_business_creator() bootstrap path.
    const { error } = await clientA
      .from("businesses")
      .update({ created_by: userBId })
      .eq("id", businessAId);

    expect(error).not.toBeNull();

    const check = await admin
      .from("businesses")
      .select("created_by")
      .eq("id", businessAId)
      .single();
    expect(check.data?.created_by).toBe(userAId);
  });

  it("lets a user read and update only their own profile", async () => {
    const own = await clientA
      .from("profiles")
      .upsert({ id: userAId, display_name: "Owner A" })
      .select("id");
    expect(own.error).toBeNull();

    const other = await clientB
      .from("profiles")
      .update({ display_name: "hijacked" })
      .eq("id", userAId)
      .select("id");
    expect(other.data ?? []).toEqual([]);
  });
});
