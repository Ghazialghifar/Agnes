/**
 * Script to provision the first psychologist account.
 * Run with: pnpm run provision:psychologist
 * 
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment.
 */

import { createClient } from "@supabase/supabase-js";

// Keep only the origin: a pasted ".../rest/v1/" URL would break every request (PGRST125).
const SUPABASE_URL = (() => {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!raw) return undefined;
  try {
    return new URL(raw).origin;
  } catch {
    return raw;
  }
})();
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log("=== Psychologist Account Provisioning ===\n");

  // Check if psychologist already exists
  const { data: existing } = await supabase
    .from("profiles")
    .select("id, email, full_name")
    .eq("role", "psychologist")
    .maybeSingle();

  if (existing) {
    console.log("A psychologist account already exists:");
    console.log(`  ID: ${existing.id}`);
    console.log(`  Name: ${existing.full_name}`);
    console.log(`  Email: ${existing.email}`);
    console.log("\nTo create a new psychologist, delete the existing profile first.");
    return;
  }

  // Get credentials from command line or prompt
  const email = process.argv[2];
  const password = process.argv[3];
  const fullName = process.argv[4] ?? "Psikolog";

  if (!email || !password) {
    console.log("Usage: pnpm run provision:psychologist <email> <password> [name]");
    console.log("\nExample:");
    console.log("  pnpm run provision:psychologist psikolog@email.com MySecurePassword123 'Dr. Nama'");
    process.exit(1);
  }

  console.log(`Creating psychologist account for: ${email}`);

  // Create auth user
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (authError) {
    console.error("Failed to create auth user:", authError.message);
    process.exit(1);
  }

  const userId = authData.user.id;

  // Create profile
  const { error: profileError } = await supabase.from("profiles").insert({
    id: userId,
    email,
    full_name: fullName,
    role: "psychologist",
  });

  if (profileError) {
    console.error("Failed to create profile:", profileError.message);
    // Attempt to clean up auth user
    await supabase.auth.admin.deleteUser(userId);
    process.exit(1);
  }

  console.log("\n✓ Psychologist account created successfully!");
  console.log(`  ID: ${userId}`);
  console.log(`  Email: ${email}`);
  console.log(`  Name: ${fullName}`);
  console.log("\nYou can now log in to the dashboard at /login");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
