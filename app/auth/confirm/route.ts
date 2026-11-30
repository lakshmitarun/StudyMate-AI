import { serverDb } from "@/lib/server";
import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const token = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
    return NextResponse.redirect(new URL("/auth", url.origin));
  const db = await serverDb();
  let error;
  if (code) {
    ({ error } = await db.auth.exchangeCodeForSession(code));
  } else if (token && ["signup", "recovery", "email"].includes(type || "")) {
    ({ error } = await db.auth.verifyOtp({
      token_hash: token,
      type: type as EmailOtpType,
    }));
  } else {
    return NextResponse.redirect(new URL("/auth", url.origin));
  }
  const target =
    url.searchParams.get("next") === "reset" || type === "recovery"
      ? "/auth?mode=reset"
      : "/dashboard";
  return NextResponse.redirect(new URL(error ? "/auth" : target, url.origin));
}
