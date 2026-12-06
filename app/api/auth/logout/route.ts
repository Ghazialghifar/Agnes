import { createClient } from "@/lib/supabase/server";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // 303 so the browser follows with GET (a 307 would re-POST to /login).
  return NextResponse.redirect(new URL("/login", request.url), 303);
}
