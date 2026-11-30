"use client";
import { Brand } from "./components/brand";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  CalendarDays,
  GraduationCap,
  ChartNoAxesCombined,
  Bot,
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  Sun,
  Moon,
  Settings,
  LogOut,
  Search,
  Bell,
  Flame,
  Target,
  Activity,
  X,
  Send,
  MoreHorizontal,
  CheckCircle2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { Data, Subject, Task } from "@/lib/types";
import { browserDb } from "@/lib/supabase";
const today = () => new Date().toISOString().slice(0, 10);
const future = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const colors = ["purple", "blue", "orange", "green"];
const nav = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My subjects", icon: BookOpen },
  { name: "Study planner", icon: CalendarDays },
  { name: "AI quizzes", icon: GraduationCap },
  { name: "Progress", icon: ChartNoAxesCombined },
  { name: "AI assistant", icon: Bot },
  { name: "Agent activity", icon: Activity },
];
const emptyData: Data = {
  subjects: [],
  tasks: [],
  attempts: [],
  profile: {
    name: "Student",
    daily_hours: 3,
    preferred_time: "Evening",
    auto_adjust: false,
  },
  logs: [],
};
export default function Workspace() {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const [data, setData] = useState<Data>(emptyData);
  const [view, setView] = useState("Overview");
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const t = setTimeout(
      () => setDark(localStorage.getItem("studymate-theme") === "dark"),
      0,
    );
    return () => clearTimeout(t);
  }, []);
  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("studymate-theme", next ? "dark" : "light");
  }
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<Subject | null>(null);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState(today());
  const [messages, setMessages] = useState<{ role: string; content: string }[]>(
    [],
  );
  const [chat, setChat] = useState("");
  const [quiz, setQuiz] = useState<{
    id: string;
    questions: { question: string; options: string[] }[];
  } | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{
    score: number;
    review: { question: string; correct: number; explanation: string }[];
  } | null>(null);
  const [quizSubject, setQuizSubject] = useState("");
  const notify = (s: string) => {
    setNotice(s);
    setTimeout(() => setNotice(""), 5000);
  };
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const { error } = await browserDb().auth.signOut();
      if (error) throw error;
      router.replace("/auth");
      router.refresh();
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again.",
      );
      setSigningOut(false);
    }
  }
  async function api(path: string, body?: unknown) {
    const r = await fetch("/api/" + path, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const j = await r.json();
    if (!r.ok) throw Error(j.error || "Request failed");
    return j;
  }
  async function load() {
    try {
      const j = await api("progress");
      setData(j.data);
      const history = await browserDb()
        .from("chat_messages")
        .select("role,content")
        .order("created_at")
        .limit(50);
      setMessages(history.data || []);
    } catch (e) {
      notify((e as Error).message);
    }
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function act(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function generate() {
    await act(async () => {
      if (!data.subjects.length)
        throw Error("Add a subject with topics first.");
      await api("ai/study-plan", {});
      await load();
      notify("Study plan saved.");
      setView("Study planner");
    });
  }
  async function complete(t: Task) {
    await act(async () => {
      await api("tasks", { id: t.id, completed: !t.completed });
      await load();
    });
  }
  const completed = data.tasks.filter((t) => t.completed);
  const pct = data.tasks.length
    ? Math.round((completed.length / data.tasks.length) * 100)
    : 0;
  const dayTasks = data.tasks.filter((t) => t.date === date);
  const weak = data.subjects.filter((s) =>
    data.attempts
      .filter((a) => a.subject_id === s.id)
      .some((a) => a.score < 50),
  );
  const chart = Array.from({ length: 7 }, (_, i) => {
    const day = future(i - 6);
    return {
      day: new Date(day + "T12:00:00").toLocaleDateString("en", {
        weekday: "short",
      }),
      hours:
        Math.round(
          (data.tasks
            .filter((t) => t.date === day && t.completed)
            .reduce((s, t) => s + t.minutes, 0) /
            60) *
            10,
        ) / 10,
    };
  });
  const subject = (id: string) => data.subjects.find((s) => s.id === id);
  const openSubject = (s: Subject | null = null) => {
    setEdit(s);
    setModal(true);
  };
  const taskList = (tasks: Task[]) =>
    tasks.length ? (
      <div className="task-list">
        {tasks.map((t) => (
          <div className="task" key={t.id}>
            <button
              className={"check " + (t.completed ? "checked" : "")}
              onClick={() => complete(t)}
              aria-label={t.completed ? "Mark incomplete" : "Complete task"}
            >
              {t.completed && <Check size={13} />}
            </button>
            <div className="task-body">
              <span
                className={
                  "tag " +
                  colors[
                    data.subjects.findIndex((s) => s.id === t.subject_id) % 4
                  ]
                }
              >
                {subject(t.subject_id)?.name}
              </span>
              <h4 className={t.completed ? "done" : ""}>{t.title}</h4>
              <span className="muted">
                <Clock size={12} /> {data.profile.preferred_time} · {t.minutes}{" "}
                min
              </span>
            </div>
            <span className={"task-status " + (t.completed ? "finished" : "")}>
              {t.completed ? "Completed" : "To do"}
            </span>
            <button
              className="icon-btn"
              aria-label="Edit task"
              onClick={() => {
                const title = prompt("Task title", t.title);
                if (title?.trim()) {
                  void act(async () => {
                    await api("tasks", { id: t.id, title });
                    await load();
                  });
                }
              }}
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        ))}
      </div>
    ) : (
      <div className="empty">
        <CalendarDays />
        <h4>A little room to plan</h4>
        <p>No sessions for this day. Generate a plan to get started.</p>
        <button className="btn" onClick={generate}>
          Create study plan
        </button>
      </div>
    );
  return (
    <div
      className={
        "app " + (dark ? "dark" : "") + (collapsed ? " sidebar-collapsed" : "")
      }
    >
      <aside className="sidebar">
        <button
          className="icon-btn sidebar-collapse"
          aria-label="Toggle sidebar"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <PanelLeftOpen size={16} />
          ) : (
            <PanelLeftClose size={16} />
          )}
        </button>
        <Brand />
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav>
          {nav.map((n) => (
            <button
              key={n.name}
              className={view === n.name ? "nav active" : "nav"}
              onClick={() => setView(n.name)}
            >
              <n.icon size={19} />
              {n.name}
              {n.name === "AI assistant" && <span className="mini">AI</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-tip">
          <div className="tip-icon">
            <Sparkles size={20} />
          </div>
          <h4>A smarter way to study</h4>
          <p>Your AI study partner adapts as you learn. Let’s make progress.</p>
          <button onClick={() => setView("AI assistant")}>
            Meet your AI assistant <ArrowUpRight size={15} />
          </button>
        </div>
        <div className="side-bottom">
          <button className="nav" onClick={() => setView("Settings")}>
            <Settings size={19} />
            Settings
          </button>
          <button className="nav" onClick={toggleTheme}>
            {dark ? <Sun size={19} /> : <Moon size={19} />}{" "}
            {dark ? "Light mode" : "Dark mode"}
          </button>
          <div className="profile">
            <span className="avatar">{data.profile.name.slice(0, 1)}</span>
            <div>
              <b>{data.profile.name}</b>
              <small>Student account</small>
            </div>
            <button className="icon-btn" aria-label="Log out" onClick={signOut}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <ChevronRight size={14} />
            <b>{view}</b>
          </div>
          <div className="top-actions">
            <button
              className="icon-btn mobile-control"
              aria-label="Toggle color theme"
              onClick={toggleTheme}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="icon-btn mobile-control"
              aria-label="Open settings"
              onClick={() => setView("Settings")}
            >
              <Settings size={18} />
            </button>
            <div className="search">
              <Search size={16} />
              <input
                aria-label="Search subjects"
                placeholder="Search your subjects..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setView("My subjects");
                }}
              />
              <kbd>⌘ K</kbd>
            </div>
            <button
              className="icon-btn notification"
              aria-label="Notifications"
              onClick={() =>
                notify(
                  "You’re all caught up. Your next study session is waiting!",
                )
              }
            >
              <Bell size={20} />
              <i />
            </button>
            <details
              className="account-dropdown"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                  e.currentTarget.open = false;
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.open = false;
                  e.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary
                className="avatar small"
                aria-label="Open profile menu"
                title="Account menu"
              >
                {data.profile.name.slice(0, 1)}
              </summary>
              <div className="profile-menu" aria-label="Account actions">
                <div className="account-menu-name">{data.profile.name}</div>
                <button
                  type="button"
                  onClick={(e) => {
                    setView("Settings");
                    e.currentTarget.closest("details")?.removeAttribute("open");
                  }}
                >
                  <Settings size={16} />
                  Profile &amp; preferences
                </button>
                <button type="button" disabled={signingOut} onClick={signOut}>
                  <LogOut size={16} />
                  {signingOut ? "Signing out?" : "Sign out"}
                </button>
              </div>
            </details>
          </div>
        </header>
        <main>
          <div className="workspace-banner">
            <span>
              <span className="live-dot" />
              PERSONAL WORKSPACE
              <span className="banner-copy">
                Your progress, plans and AI companion in one place.
              </span>
            </span>
            <span>Secure & private</span>
          </div>
          <div className="page-heading">
            <div>
              <div className="eyebrow" suppressHydrationWarning>
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
              <h1>
                {view === "Overview"
                  ? `Let’s make today count, ${data.profile.name.split(" ")[0]}`
                  : view}
                <span className="heading-dot">
                  {view === "Overview" ? " ✦" : ""}
                </span>
              </h1>
              <p>
                {view === "Overview"
                  ? "A little focus today. A big step toward your goals."
                  : "Build a study routine that works for you."}
              </p>
            </div>
            <button className="btn primary" disabled={busy} onClick={generate}>
              <Sparkles size={16} />
              {busy ? "Working…" : "Generate study plan"}
            </button>
          </div>
          {view === "Overview" && (
            <>
              <section className="stats">
                <div className="stat">
                  <span className="stat-icon purple">
                    <BookOpen size={20} />
                  </span>
                  <span className="stat-label">Active subjects</span>
                  <strong>
                    {data.subjects.length.toString().padStart(2, "0")}
                  </strong>
                  <small>
                    <span className="green-text">Your learning journey</span>
                    <span>
                      All subjects <ArrowUpRight size={12} />
                    </span>
                  </small>
                </div>
                <div className="stat">
                  <span className="stat-icon blue">
                    <Clock size={20} />
                  </span>
                  <span className="stat-label">Study time today</span>
                  <strong>
                    {(
                      completed
                        .filter((t) => t.date === today())
                        .reduce((s, t) => s + t.minutes, 0) / 60
                    ).toFixed(1)}
                    <em>hrs</em>
                  </strong>
                  <small>
                    <span>of {data.profile.daily_hours} hours daily goal</span>
                    <span className="tiny-track">
                      <i
                        style={{
                          width:
                            Math.min(
                              100,
                              (completed
                                .filter((t) => t.date === today())
                                .reduce((s, t) => s + t.minutes, 0) /
                                (data.profile.daily_hours * 60)) *
                                100,
                            ) + "%",
                        }}
                      />
                    </span>
                  </small>
                </div>
                <div className="stat">
                  <span className="stat-icon green">
                    <CheckCircle2 size={20} />
                  </span>
                  <span className="stat-label">Tasks completed</span>
                  <strong>
                    {completed.length}
                    <em>/ {data.tasks.length}</em>
                  </strong>
                  <small>
                    <span className="green-text">One step at a time</span>
                    <span>{pct}% complete</span>
                  </small>
                </div>
                <div className="stat">
                  <span className="stat-icon orange">
                    <Target size={20} />
                  </span>
                  <span className="stat-label">Average quiz score</span>
                  <strong>
                    {data.attempts.length
                      ? Math.round(
                          data.attempts.reduce((s, a) => s + a.score, 0) /
                            data.attempts.length,
                        )
                      : 0}
                    <em>%</em>
                  </strong>
                  <small>
                    <span>Across {data.attempts.length} quiz attempts</span>
                    <span className="green-text">Keep learning ↗</span>
                  </small>
                </div>
              </section>
              <div className="dashboard-grid">
                <div className="left-column">
                  <section className="ai-spotlight">
                    <div className="spotlight-copy">
                      <div className="ai-label">
                        <Sparkles size={14} /> YOUR PERSONAL STUDY COPILOT
                      </div>
                      <h2>A plan that grows with you.</h2>
                      <p>
                        Your AI agent connects your goals, quiz results and
                        study habits to help you focus on what matters next.
                      </p>
                      <button onClick={() => setView("AI assistant")}>
                        Let’s find your next step <ArrowRight size={15} />
                      </button>
                    </div>
                    <div className="orb-art" aria-hidden="true">
                      <div className="orbit one" />
                      <div className="orbit two" />
                      <div className="orb">
                        <Sparkles size={40} />
                      </div>
                      <div className="floating-star">✦</div>
                      <div className="float-chip">
                        <CheckCircle2 size={13} /> Made for you
                      </div>
                    </div>
                  </section>
                  <section className="panel">
                    <div className="panel-title">
                      <h3>
                        Today’s study plan{" "}
                        <span className="count">
                          {dayTasks.length} sessions
                        </span>
                      </h3>
                      <button
                        className="text-btn"
                        onClick={() => setView("Study planner")}
                      >
                        View planner <ArrowUpRight size={14} />
                      </button>
                    </div>
                    <div className="date-strip">
                      <span>
                        <CalendarDays size={15} />
                        {new Date(date + "T12:00:00").toLocaleDateString(
                          "en-US",
                          { weekday: "long", month: "short", day: "numeric" },
                        )}
                      </span>
                      <span>
                        {dayTasks.reduce((s, t) => s + t.minutes, 0)} min
                        planned
                      </span>
                    </div>
                    {taskList(dayTasks)}
                  </section>
                  <section className="panel">
                    <div className="panel-title">
                      <h3>Your subjects</h3>
                      <button
                        className="text-btn"
                        onClick={() => setView("My subjects")}
                      >
                        View all <ArrowUpRight size={14} />
                      </button>
                    </div>
                    <div className="subject-mini-grid">
                      {data.subjects.slice(0, 4).map((s, i) => (
                        <button
                          className="subject-mini"
                          key={s.id}
                          onClick={() => {
                            setView("My subjects");
                            setQuery(s.name);
                          }}
                        >
                          <span className={"subject-icon " + colors[i % 4]}>
                            <BookOpen size={18} />
                          </span>
                          <h4>{s.name}</h4>
                          <p>
                            {s.completed_topics.length} of {s.topics.length}{" "}
                            topics completed
                          </p>
                          <div className="progress-track">
                            <i
                              className={colors[i % 4]}
                              style={{
                                width:
                                  (s.completed_topics.length /
                                    Math.max(1, s.topics.length)) *
                                    100 +
                                  "%",
                              }}
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
                <div className="right-column">
                  <section className="panel activity-chart">
                    <div className="panel-title">
                      <h3>Study activity</h3>
                      <span className="muted">This week⌄</span>
                    </div>
                    <div className="chart-summary">
                      <b>
                        {chart.reduce((s, d) => s + d.hours, 0).toFixed(1)}{" "}
                        <small>hrs</small>
                      </b>
                      <span>
                        <span className="chart-dot" /> Study time
                      </span>
                    </div>
                    <div className="chart">
                      <ResponsiveContainer width="100%" height={165}>
                        <BarChart data={chart} barSize={22}>
                          <CartesianGrid
                            vertical={false}
                            stroke="var(--line)"
                            strokeDasharray="3 3"
                          />
                          <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#9392a4", fontSize: 10 }}
                          />
                          <Tooltip cursor={{ fill: "transparent" }} />
                          <Bar
                            dataKey="hours"
                            fill="#8b6aee"
                            radius={[5, 5, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="chart-foot">
                      <Flame size={15} /> Every session is a step forward.
                    </div>
                  </section>
                  <section className="panel">
                    <div className="panel-title">
                      <h3>Upcoming exams</h3>
                      <CalendarDays size={17} className="muted" />
                    </div>
                    <div className="exam-list">
                      {[...data.subjects]
                        .sort((a, b) => a.exam_date.localeCompare(b.exam_date))
                        .slice(0, 3)
                        .map((s, i) => (
                          <div className="exam" key={s.id}>
                            <div className={"exam-date " + colors[i % 4]}>
                              <small>
                                {new Date(s.exam_date + "T12:00:00")
                                  .toLocaleDateString("en", { month: "short" })
                                  .toUpperCase()}
                              </small>
                              <b>
                                {new Date(s.exam_date + "T12:00:00").getDate()}
                              </b>
                            </div>
                            <div>
                              <h4>{s.name}</h4>
                              <span>
                                {Math.max(
                                  0,
                                  Math.ceil(
                                    (Date.parse(s.exam_date) -
                                      Date.parse(today())) /
                                      86400000,
                                  ),
                                )}{" "}
                                days to prepare
                              </span>
                            </div>
                            <ChevronRight size={15} />
                          </div>
                        ))}
                    </div>
                  </section>
                  <section className="insight">
                    <div className="insight-title">
                      <span className="tip-icon">
                        <Sparkles size={18} />
                      </span>
                      <h3>A little insight for you</h3>
                      <span className="mini">AI</span>
                    </div>
                    <p>
                      {weak.length
                        ? `${weak[0].name} could use a little extra attention. A focused revision session can make all the difference.`
                        : "Small, consistent study sessions help build lasting understanding. Make time for a little revision today."}
                    </p>
                    <button className="text-btn" onClick={generate}>
                      Fine-tune my plan <ArrowRight size={14} />
                    </button>
                  </section>
                </div>
              </div>
            </>
          )}
          {view === "My subjects" && (
            <section className="panel">
              <div className="panel-title">
                <h3>Your learning library</h3>
                <button className="btn primary" onClick={() => openSubject()}>
                  <Plus size={16} />
                  Add subject
                </button>
              </div>
              <div className="subject-grid">
                {data.subjects
                  .filter((s) =>
                    s.name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map((s, i) => (
                    <article className="subject-card" key={s.id}>
                      <span className={"subject-icon " + colors[i % 4]}>
                        <BookOpen />
                      </span>
                      <h3>{s.name}</h3>
                      <p className="muted">
                        {s.difficulty} · Exam {s.exam_date}
                      </p>
                      {s.topics.map((t) => (
                        <label className="topic" key={t}>
                          <input
                            type="checkbox"
                            checked={s.completed_topics.includes(t)}
                            onChange={() => {
                              const completed_topics =
                                s.completed_topics.includes(t)
                                  ? s.completed_topics.filter((x) => x !== t)
                                  : [...s.completed_topics, t];
                              void act(async () => {
                                await api("subjects", {
                                  ...s,
                                  completed_topics,
                                });
                                await load();
                              });
                            }}
                          />
                          {t}
                        </label>
                      ))}
                      <div className="button-row">
                        <button className="btn" onClick={() => openSubject(s)}>
                          Edit subject
                        </button>
                        <button
                          className="text-btn danger"
                          onClick={() => {
                            if (
                              confirm(
                                "Delete this subject and its related study sessions?",
                              )
                            ) {
                              void act(async () => {
                                await api("subjects", {
                                  id: s.id,
                                  remove: true,
                                });
                                await load();
                              });
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
              {!data.subjects.length && (
                <div className="empty">
                  Add your first subject to start planning.
                </div>
              )}
            </section>
          )}
          {view === "Study planner" && (
            <section className="panel">
              <div className="panel-title">
                <h3>Your weekly study schedule</h3>
                <div className="button-row">
                  <button
                    className="icon-btn"
                    aria-label="Previous day"
                    onClick={() => {
                      const d = new Date(date);
                      d.setDate(d.getDate() - 1);
                      setDate(d.toISOString().slice(0, 10));
                    }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <button
                    className="icon-btn"
                    aria-label="Next day"
                    onClick={() => {
                      const d = new Date(date);
                      d.setDate(d.getDate() + 1);
                      setDate(d.toISOString().slice(0, 10));
                    }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              <div className="week-overview">
                {Array.from({ length: 7 }, (_, i) => {
                  const key = future(i);
                  return (
                    <button
                      key={key}
                      className={date === key ? "selected" : ""}
                      onClick={() => setDate(key)}
                    >
                      {new Date(key + "T12:00:00").toLocaleDateString("en", {
                        weekday: "short",
                      })}
                      <small>
                        {data.tasks
                          .filter((t) => t.date === key)
                          .reduce((sum, t) => sum + t.minutes, 0)}{" "}
                        min
                      </small>
                    </button>
                  );
                })}
              </div>
              {taskList(dayTasks)}
              <p className="panel-note">
                Your 7-day plan includes breaks and revision, respects exam
                dates and preserves completed tasks.
              </p>
            </section>
          )}
          {view === "Progress" && (
            <div className="subject-grid">
              <section className="panel">
                <h3>Overall completion</h3>
                <div className="big-number">{pct}%</div>
                <p>
                  {completed.length} of {data.tasks.length} study sessions
                  completed
                </p>
                {data.subjects.map((s, i) => (
                  <div className="progress-row" key={s.id}>
                    <h4>{s.name}</h4>
                    <div className="progress-track">
                      <i
                        className={colors[i % 4]}
                        style={{
                          width:
                            (s.completed_topics.length /
                              Math.max(1, s.topics.length)) *
                              100 +
                            "%",
                        }}
                      />
                    </div>
                    <small>
                      {s.completed_topics.length} / {s.topics.length} topics
                    </small>
                  </div>
                ))}
              </section>
              <section className="panel">
                <h3>Quiz score history</h3>
                {data.attempts.map((a) => (
                  <div className="exam" key={a.id}>
                    <span className="stat-icon purple">
                      <GraduationCap />
                    </span>
                    <div>
                      <h4>{subject(a.subject_id)?.name}</h4>
                      <small>
                        {new Date(a.created_at).toLocaleDateString()}
                      </small>
                    </div>
                    <b>{a.score}%</b>
                  </div>
                ))}
                {!data.attempts.length && <p>No quiz attempts yet.</p>}
                <h3>Revision priorities</h3>
                {weak.map((s) => (
                  <p key={s.id}>{s.name} · High priority</p>
                ))}
              </section>
            </div>
          )}
          {view === "AI quizzes" && (
            <section className="panel quiz-panel">
              <div className="panel-title">
                <h3>Turn knowledge into confidence</h3>
                <GraduationCap />
              </div>
              {!quiz ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    void act(async () => {
                      const j = await api(
                        "ai/generate-quiz",
                        Object.fromEntries(f),
                      );
                      setQuiz(j.data);
                      setAnswers([]);
                      setResult(null);
                    });
                  }}
                >
                  <label>
                    Subject
                    <select
                      required
                      name="subject_id"
                      value={quizSubject}
                      onChange={(e) => setQuizSubject(e.target.value)}
                    >
                      <option value="">Select subject</option>
                      {data.subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Topic
                    <select name="topic" required>
                      {subject(quizSubject)?.topics.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Difficulty
                    <select name="difficulty">
                      <option>Easy</option>
                      <option>Medium</option>
                      <option>Hard</option>
                    </select>
                  </label>
                  <label>
                    Questions
                    <input
                      name="count"
                      type="number"
                      min="1"
                      max="10"
                      defaultValue="5"
                      required
                    />
                  </label>
                  <button className="btn primary" disabled={busy}>
                    <Sparkles size={16} />
                    {busy ? "Generating…" : "Generate quiz"}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void act(async () => {
                      const j = await api("quiz/submit", {
                        quiz_id: quiz.id,
                        answers,
                      });
                      setResult(j.data);
                      await load();
                      notify(
                        "Quiz graded. Review your explanations, then improve your study plan.",
                      );
                    });
                  }}
                >
                  {quiz.questions.map((q, i) => (
                    <fieldset key={i}>
                      <legend>
                        {i + 1}. {q.question}
                      </legend>
                      {q.options.map((o, n) => (
                        <label className="option" key={n}>
                          <input
                            type="radio"
                            name={"q" + i}
                            required
                            disabled={!!result}
                            checked={answers[i] === n}
                            onChange={() =>
                              setAnswers((a) => {
                                const b = [...a];
                                b[i] = n;
                                return b;
                              })
                            }
                          />
                          {o}
                        </label>
                      ))}
                      {result && (
                        <p className="feedback">
                          {answers[i] === result.review[i].correct
                            ? "✓ Correct"
                            : "Review this answer"}{" "}
                          · {q.options[result.review[i].correct]}
                          <br />
                          {result.review[i].explanation}
                        </p>
                      )}
                    </fieldset>
                  ))}
                  {result ? (
                    <>
                      <h2>Your score: {result.score}%</h2>
                      <p className="panel-note">
                        {result.score < 50
                          ? "High revision priority: add more focused practice."
                          : result.score < 75
                            ? "Moderate revision priority: revisit the topics you missed."
                            : "Great progress. Keep a regular revision routine."}
                      </p>
                      <button
                        type="button"
                        className="btn primary"
                        disabled={busy}
                        onClick={generate}
                      >
                        Approve &amp; improve my plan
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setQuiz(null)}
                      >
                        Try another quiz
                      </button>
                    </>
                  ) : (
                    <button className="btn primary" disabled={busy}>
                      Submit answers
                    </button>
                  )}
                </form>
              )}
            </section>
          )}
          {view === "AI assistant" && (
            <section className="panel chat-panel">
              <div className="panel-title">
                <h3>
                  <Sparkles size={18} /> Your personal learning companion
                </h3>
                <span className="tag purple">English · తెలుగు</span>
              </div>
              <div className="chat-messages">
                {!messages.length && (
                  <div className="empty">
                    <Bot size={40} />
                    <h2>What would you like to learn today?</h2>
                    <p>
                      Explain a topic, review a quiz, or improve your study
                      plan.
                    </p>
                    <div className="button-row">
                      {[
                        "Which subject should I study today?",
                        "Improve my study plan",
                      ].map((s) => (
                        <button
                          key={s}
                          className="btn"
                          onClick={() => setChat(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={"message " + m.role}>
                    <b>{m.role === "user" ? "You" : "StudyMate AI"}</b>
                    <p>{m.content}</p>
                  </div>
                ))}
              </div>
              {busy && (
                <div className="assistant-loading" role="status">
                  StudyMate is working on your next step?
                </div>
              )}
              <form
                className="chat-input"
                onSubmit={(e) => {
                  e.preventDefault();
                  const content = chat;
                  setChat("");
                  setMessages((m) => [...m, { role: "user", content }]);
                  void act(async () => {
                    const j = await api("ai/chat", { message: content });
                    setMessages((m) => [
                      ...m,
                      { role: "assistant", content: j.data.message },
                    ]);
                    await load();
                  });
                }}
              >
                <input
                  value={chat}
                  onChange={(e) => setChat(e.target.value)}
                  maxLength={3000}
                  required
                  placeholder="Ask anything about your studies…"
                  aria-label="Message"
                />
                <button
                  className="btn primary"
                  disabled={busy}
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </form>
            </section>
          )}
          {view === "Agent activity" && (
            <section className="panel">
              <div className="panel-title">
                <h3>Actions you can understand</h3>
                <span className="tag green">Decision summaries</span>
              </div>
              {data.logs.map((l) => (
                <div className="log" key={l.id}>
                  <span className="stat-icon purple">
                    <Bot />
                  </span>
                  <div>
                    <h4>{l.action}</h4>
                    <p>{l.reason}</p>
                    {l.details &&
                      Object.entries(l.details.updated).map(([id, minutes]) => (
                        <p key={id}>
                          {subject(id)?.name || "Subject"}:{" "}
                          {l.details?.previous[id] || 0} → {minutes} minutes per
                          week
                        </p>
                      ))}
                    <span className="tag green">{l.status || "success"}</span>
                    <br />
                    <small>{new Date(l.created_at).toLocaleString()}</small>
                  </div>
                  <CheckCircle2 size={18} />
                </div>
              ))}
              {!data.logs.length && (
                <div className="empty">
                  <Activity />
                  <h3>A fresh start</h3>
                  <p>
                    Generate a study plan to see your agent’s activity here.
                  </p>
                </div>
              )}
            </section>
          )}
          {view === "Settings" && (
            <section className="panel settings-panel">
              <h3>Make StudyMate yours</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const profile = {
                    name: String(f.get("name")),
                    daily_hours: Number(f.get("daily_hours")),
                    preferred_time: String(f.get("preferred_time")),
                    auto_adjust: f.get("auto_adjust") === "on",
                  };
                  void act(async () => {
                    await api("profile", profile);
                    await load();
                    notify("Preferences saved.");
                  });
                }}
              >
                <label>
                  Your name
                  <input
                    name="name"
                    required
                    maxLength={80}
                    defaultValue={data.profile.name}
                  />
                </label>
                <label>
                  Available hours per day
                  <input
                    type="number"
                    name="daily_hours"
                    min="0.5"
                    max="12"
                    step="0.5"
                    defaultValue={data.profile.daily_hours}
                  />
                </label>
                <label>
                  Preferred study time
                  <select
                    name="preferred_time"
                    defaultValue={data.profile.preferred_time}
                  >
                    <option>Morning</option>
                    <option>Afternoon</option>
                    <option>Evening</option>
                  </select>
                </label>
                <label className="topic">
                  <input
                    name="auto_adjust"
                    type="checkbox"
                    defaultChecked={data.profile.auto_adjust}
                  />{" "}
                  Allow automatic plan adjustments after quizzes
                </label>
                <p className="muted">
                  Below 50%: high revision priority. 50–74%: moderate. 75% and
                  above: normal.
                </p>
                <button className="btn primary" disabled={busy}>
                  Save preferences
                </button>
              </form>
            </section>
          )}
          <footer>
            <span>
              <Brand /> <span className="footer-dot">•</span> A little smarter,
              every day.
            </span>
            <span>
              Built by Team 5 <span className="footer-dot">•</span>{" "}
              <Link href="/about">
                About the project <ArrowUpRight size={11} />
              </Link>
            </span>
          </footer>
        </main>
      </div>
      {notice && (
        <div className="toast" role="status">
          <Sparkles size={17} />
          {notice}
          <button
            className="icon-btn"
            onClick={() => setNotice("")}
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}
      {modal && (
        <div className="modal-backdrop">
          <section className="modal">
            <div className="panel-title">
              <h2>{edit ? "Edit" : "Add"} subject</h2>
              <button
                className="icon-btn"
                onClick={() => setModal(false)}
                aria-label="Close"
              >
                <X />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const s: Subject = {
                  id: edit?.id || crypto.randomUUID(),
                  name: String(f.get("name")),
                  topics: String(f.get("topics"))
                    .split("\n")
                    .map((t) => t.trim())
                    .filter(Boolean),
                  completed_topics: edit?.completed_topics || [],
                  difficulty: String(f.get("difficulty")),
                  exam_date: String(f.get("exam_date")),
                };
                void act(async () => {
                  await api("subjects", s);
                  await load();
                  setModal(false);
                  notify("Subject saved.");
                });
              }}
            >
              <label>
                Subject name
                <input
                  name="name"
                  required
                  maxLength={100}
                  defaultValue={edit?.name}
                />
              </label>
              <label>
                Topics (one per line)
                <textarea
                  name="topics"
                  required
                  maxLength={3000}
                  defaultValue={edit?.topics.join("\n")}
                />
              </label>
              <div className="form-grid">
                <label>
                  Exam date
                  <input
                    name="exam_date"
                    type="date"
                    min={today()}
                    required
                    defaultValue={edit?.exam_date}
                  />
                </label>
                <label>
                  Difficulty
                  <select
                    name="difficulty"
                    defaultValue={edit?.difficulty || "Medium"}
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </label>
              </div>
              <button className="btn primary" disabled={busy}>
                Save subject
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
