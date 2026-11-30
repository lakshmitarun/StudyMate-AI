"use client";
import { Brand } from "../components/brand";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { browserDb } from "@/lib/supabase";
import { ThemeToggle } from "../components/theme-toggle";
export default function Auth() {
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState("login");
  useEffect(() => {
    const timer = setTimeout(() => {
      if (new URLSearchParams(location.search).get("mode") === "signup")
        setMode("signup");
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const configured =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  useEffect(() => {
    if (!configured) return;
    const db = browserDb();
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        setMode("reset");
      }
    });
    if (new URLSearchParams(location.search).get("mode") === "reset") {
      void db.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          setRecovery(true);
          setMode("reset");
        }
      });
    }
    return () => subscription.unsubscribe();
  }, [configured]);
  return (
    <div className="auth-shell">
      <div className="auth-theme">
        <ThemeToggle />
      </div>
      <aside className="auth-story">
        <span className="overline">YOUR NEXT CHAPTER</span>
        <h2>
          A clearer plan.
          <br />A more confident you.
        </h2>
        <p>
          Bring your subjects, study routine and learning progress together.
          Make every session a step toward your goals.
        </p>
        <div className="agent-flow">
          {[
            "Plan around your life",
            "Practice with intention",
            "Adapt as you learn",
          ].map((label, i) => (
            <div key={label}>
              <span>0{i + 1}</span>
              <b style={{ gridColumn: "span 2" }}>{label}</b>
              <ShieldCheck size={16} />
            </div>
          ))}
        </div>
        <small>StudyMate AI - Built for intentional learning.</small>
      </aside>
      <div className="auth-card">
        <Link href="/" className="auth-back-home">
          <ArrowLeft size={16} aria-hidden="true" /> Back to home
        </Link>
        <Brand />
        <h1>
          {mode === "login"
            ? "Welcome back."
            : mode === "signup"
              ? "Your next chapter starts here."
              : mode === "reset"
                ? "A fresh start."
                : "Let us get you back in."}
        </h1>
        <p>
          {mode === "login"
            ? "Sign in to your personal learning workspace."
            : mode === "signup"
              ? "Create your account and study a little smarter."
              : "We will help you securely reset your password."}
        </p>
        {!configured && (
          <p className="feedback">
            Account access needs Supabase configuration. Check{" "}
            <code>.env.local</code> and <code>README.md</code>.
          </p>
        )}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMessage("");
            const f = new FormData(e.currentTarget);
            try {
              const db = browserDb();
              const email = String(f.get("email") || "");
              const password = String(f.get("password") || "");
              const origin = location.origin;
              let error;
              if (mode === "signup") {
                ({ error } = await db.auth.signUp({
                  email,
                  password,
                  options: {
                    data: { name: String(f.get("name")) },
                    emailRedirectTo: origin + "/auth/confirm",
                  },
                }));
                if (!error)
                  setMessage(
                    "Check your email to verify your account, then sign in.",
                  );
              } else if (mode === "forgot") {
                ({ error } = await db.auth.resetPasswordForEmail(email, {
                  redirectTo: origin + "/auth/confirm?next=reset",
                }));
                if (!error)
                  setMessage(
                    "If an account exists, a recovery link has been sent.",
                  );
              } else if (mode === "reset") {
                if (!recovery)
                  throw Error("Open the recovery link from your email first.");
                ({ error } = await db.auth.updateUser({ password }));
                if (!error) {
                  await db.auth.signOut();
                  setRecovery(false);
                  setMode("login");
                  setMessage(
                    "Password updated. Sign in with your new password.",
                  );
                }
              } else {
                ({ error } = await db.auth.signInWithPassword({
                  email,
                  password,
                }));
                if (!error) {
                  router.push("/dashboard");
                  router.refresh();
                }
              }
              if (error) throw error;
            } catch (e) {
              setMessage((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {mode === "signup" && (
            <label>
              Your name
              <input name="name" autoComplete="name" maxLength={80} required />
            </label>
          )}
          {mode !== "reset" && (
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
          )}
          {mode !== "forgot" && (
            <label>
              Password
              <div className="password-field">
                <input
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={8}
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={visible ? "Hide password" : "Show password"}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
          )}
          <button className="btn primary" disabled={busy || !configured}>
            {busy
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send recovery link"
                    : "Update password"}
            <ArrowRight size={15} />
          </button>
          {message && (
            <p role="status" className="feedback">
              {message}
            </p>
          )}
        </form>
        <div className="auth-links">
          <button
            className="text-btn"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setMessage("");
            }}
          >
            {mode === "login" ? "Create an account" : "Back to sign in"}
          </button>
          {mode === "login" && (
            <button className="text-btn" onClick={() => setMode("forgot")}>
              Forgot password?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
