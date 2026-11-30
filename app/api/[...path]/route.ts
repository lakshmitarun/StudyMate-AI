import { z } from "zod";
import { serverDb } from "@/lib/server";
import {
  getData,
  makePlan,
  runAgent,
  generateQuiz,
  subjectSchema,
} from "@/lib/ai";
export const maxDuration = 60;
export async function GET(req: Request) {
  return handle(req);
}
export async function POST(req: Request) {
  return handle(req);
}
async function handle(req: Request) {
  const path = new URL(req.url).pathname.replace("/api/", "");
  if (path === "health")
    return Response.json({
      ok: true,
      configured: {
        supabase: !!(
          process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ),
        groq: !!process.env.GROQ_API_KEY,
      },
    });
  try {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
      return Response.json(
        {
          error:
            "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
        },
        { status: 503 },
      );
    if (req.method === "POST") {
      const origin = req.headers.get("origin");
      if (origin && origin !== new URL(req.url).origin)
        return Response.json({ error: "Origin not allowed." }, { status: 403 });
      if (Number(req.headers.get("content-length") || 0) > 32000)
        return Response.json({ error: "Request too large." }, { status: 413 });
    }
    const db = await serverDb();
    const {
      data: { user },
      error,
    } = await db.auth.getUser();
    if (error || !user)
      return Response.json({ error: "Please sign in." }, { status: 401 });
    const { data: allowed, error: rateError } = await db.rpc("check_rate");
    if (rateError) throw Error("Database is not ready. Run the migration.");
    if (!allowed)
      return Response.json(
        { error: "Too many requests. Please wait a minute." },
        { status: 429 },
      );
    const uid = user.id;
    if (req.method === "GET") {
      if (path === "progress")
        return Response.json(
          { data: await getData(db, uid) },
          { headers: { "Cache-Control": "private, no-store" } },
        );
      if (path === "agent/logs") {
        const d = await getData(db, uid);
        return Response.json({ data: d.logs });
      }
      return Response.json({ error: "Not found." }, { status: 404 });
    }
    const raw = await req.text();
    if (raw.length > 32000)
      return Response.json({ error: "Request too large." }, { status: 413 });
    const body = JSON.parse(raw || "{}");
    let result: unknown;
    switch (path) {
      case "subjects": {
        if (body.remove) {
          const id = z.uuid().parse(body.id);
          const r = await db
            .from("subjects")
            .delete()
            .eq("id", id)
            .eq("user_id", uid);
          if (r.error) throw Error("Unable to delete subject.");
        } else {
          const s = subjectSchema.parse(body);
          if (!s.completed_topics.every((t) => s.topics.includes(t)))
            throw Error("Completed topics must belong to the subject.");
          const existing = await db
            .from("subjects")
            .select("id")
            .eq("id", s.id)
            .eq("user_id", uid)
            .maybeSingle();
          const r = existing.data
            ? await db
                .from("subjects")
                .update(s)
                .eq("id", s.id)
                .eq("user_id", uid)
            : await db.from("subjects").insert({ ...s, user_id: uid });
          if (r.error) throw Error("Unable to save subject.");
        }
        result = { saved: true };
        break;
      }
      case "profile": {
        const p = z
          .object({
            name: z.string().trim().min(1).max(80),
            daily_hours: z.number().min(0.5).max(12),
            preferred_time: z.enum(["Morning", "Afternoon", "Evening"]),
            auto_adjust: z.boolean(),
          })
          .parse(body);
        const r = await db.from("profiles").update(p).eq("id", uid);
        if (r.error) throw Error("Unable to save profile.");
        result = { saved: true };
        break;
      }
      case "tasks": {
        const p = z
          .object({
            id: z.uuid(),
            completed: z.boolean().optional(),
            title: z.string().trim().min(1).max(250).optional(),
          })
          .parse(body);
        const r = await db.rpc("edit_task", {
          task_id: p.id,
          done: p.completed ?? null,
          new_title: p.title ?? null,
        });
        if (r.error) throw Error("Unable to edit task.");
        result = { saved: true };
        break;
      }
      case "ai/study-plan":
        result = await makePlan(db, uid, true);
        break;
      case "ai/adjust-plan": {
        const p = z.object({ approve: z.boolean().default(false) }).parse(body);
        const d = await getData(db, uid);
        result = await makePlan(db, uid, p.approve || d.profile.auto_adjust);
        break;
      }
      case "ai/generate-quiz":
        result = await generateQuiz(db, uid, body);
        break;
      case "quiz/submit": {
        const p = z
          .object({
            quiz_id: z.uuid(),
            answers: z.array(z.number().int().min(0).max(3)).min(1).max(10),
          })
          .parse(body);
        const r = await db.rpc("grade_quiz", {
          qid: p.quiz_id,
          submitted: p.answers,
        });
        if (r.error)
          throw Error(
            "Unable to grade quiz. It may have already been submitted.",
          );
        result = r.data;
        const d = await getData(db, uid);
        if (d.profile.auto_adjust) {
          try {
            await runAgent(
              db,
              uid,
              "Analyze my latest quiz performance. Generate, validate and save an improved plan if useful.",
              true,
            );
          } catch {
            await db
              .from("chat_messages")
              .insert({
                user_id: uid,
                role: "assistant",
                content:
                  "Your quiz was graded successfully. Automatic adjustment could not complete; generate a plan manually.",
              });
          }
        }
        break;
      }
      case "ai/chat":
      case "ai/agent": {
        const p = z
          .object({ message: z.string().trim().min(1).max(3000) })
          .parse(body);
        const r = await db
          .from("chat_messages")
          .insert({ user_id: uid, role: "user", content: p.message });
        if (r.error) throw Error("Unable to save conversation.");
        result = await runAgent(db, uid, p.message, false);
        const save = await db
          .from("chat_messages")
          .insert({
            user_id: uid,
            role: "assistant",
            content: (result as { message: string }).message,
          });
        if (save.error) throw Error("Unable to save assistant response.");
        break;
      }
      default:
        return Response.json({ error: "Not found." }, { status: 404 });
    }
    return Response.json(
      { data: result },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    if (e instanceof z.ZodError)
      return Response.json(
        {
          error: "Invalid input. Check your fields.",
          fields: e.issues.map((i) => ({ path: i.path, message: i.message })),
        },
        { status: 400 },
      );
    if (e instanceof SyntaxError)
      return Response.json({ error: "Invalid JSON." }, { status: 400 });
    const message = e instanceof Error ? e.message : "";
    const safe =
      /^(Add subjects|Groq is not configured|Select one|Unable|Plan |Database|Completed topics)/.test(
        message,
      );
    return Response.json(
      {
        error: safe
          ? message
          : "The request could not be completed. Please try again.",
      },
      { status: 500 },
    );
  }
}
