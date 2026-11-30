import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { serverDb } from "@/lib/server";
import Workspace from "../workspace";
async function Protected() {
  await connection();
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
    redirect("/auth");
  const db = await serverDb();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/auth");
  return <Workspace />;
}
export default function Dashboard() {
  return (
    <Suspense
      fallback={<div className="auth-shell">Loading your workspace…</div>}
    >
      <Protected />
    </Suspense>
  );
}
