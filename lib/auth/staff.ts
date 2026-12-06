import "server-only";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { StaffRole } from "@/types/database";

export type Staff = { id: string; email: string; fullName: string; role: StaffRole };

/** Signed-in staff member, or null. Uses the user's own session (RLS applies). */
export async function getStaff(): Promise<Staff | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return null;

  return { id: profile.id, email: profile.email, fullName: profile.full_name, role: profile.role };
}

/** For dashboard pages: redirect to /login when not staff. */
export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/login?error=not_staff");
  return staff;
}
