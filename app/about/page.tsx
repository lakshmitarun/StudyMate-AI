import { Brand } from "../components/brand";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  BrainCircuit,
  GraduationCap,
  ChartNoAxesCombined,
  MessagesSquare,
  ScanLine,
  Check,
  ShieldCheck,
  Workflow,
  SlidersHorizontal,
} from "lucide-react";
import { ThemeToggle } from "../components/theme-toggle";
const features = [
  {
    icon: BrainCircuit,
    title: "A plan with a purpose.",
    label: "AGENTIC STUDY PLANNER",
    copy: "Turn subjects, exam dates and available hours into a focused plan. More direction. Less decision fatigue.",
    wide: true,
  },
  {
    icon: GraduationCap,
    title: "Practice. Understand. Repeat.",
    label: "INTELLIGENT QUIZZES",
    copy: "Topic-specific questions and clear explanations turn every attempt into a learning opportunity.",
  },
  {
    icon: ScanLine,
    title: "Find your next focus.",
    label: "WEAK TOPIC INSIGHTS",
    copy: "Use quiz performance to uncover where a little more practice can make a difference.",
  },
  {
    icon: SlidersHorizontal,
    title: "Life changes. Your plan can too.",
    label: "ADAPTIVE SCHEDULING",
    copy: "Revision priorities adapt to your progress, with your permission and within your daily capacity.",
    wide: true,
  },
  {
    icon: MessagesSquare,
    title: "Work through the tricky parts.",
    label: "PERSONAL AI ASSISTANT",
    copy: "Ask for explanations and study guidance in English or Telugu, with your learning context in mind.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "See the bigger picture.",
    label: "LEARNING ANALYTICS",
    copy: "Connect completed topics, study sessions and quiz results in one clear workspace.",
  },
];
export default function About() {
  return (
    <div className="marketing reference-direction">
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header className="marketing-nav">
        <Brand />
        <nav aria-label="Main navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#about">About</a>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <Link href="/auth" className="login-link">
            Log in
          </Link>
          <Link href="/auth?mode=signup" className="btn primary">
            Get started <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>
      <main id="content" className="marketing-main">
        <section className="hero">
          <div className="hero-copy">
            <span className="overline">
              <span className="status-dot" /> BUILT FOR THE WAY YOU LEARN
            </span>
            <h1>
              Study smarter.
              <br />
              Stress less.
              <br />
              <span>Achieve more.</span>
            </h1>
            <h2>Your Personal Agentic AI Study Companion.</h2>
            <p>
              StudyMate AI creates personalized study plans, identifies your
              weak topics, generates intelligent quizzes and adapts your
              learning schedule as you progress.
            </p>
            <div className="hero-actions">
              <Link className="btn primary" href="/auth?mode=signup">
                Get started free <ArrowRight size={17} />
              </Link>
              <a className="btn secondary" href="#features">
                Explore features
              </a>
            </div>
            <div className="hero-note">
              <ShieldCheck size={15} /> Your goals. Your pace. You’re in
              control.
            </div>
          </div>
          <div className="product-stage">
            <div className="reference-spark" aria-hidden="true">
              ?
            </div>
            <div className="phone-label">
              A little clarity.
              <br />
              Every single day.
              <svg
                width="70"
                height="45"
                viewBox="0 0 70 45"
                aria-hidden="true"
              >
                <path
                  d="M2 3 Q55 0 54 34 M44 26 L54 37 L63 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
            <div className="preview-caption">
              <span>THE STUDYMATE WORKSPACE</span>
              <span>Illustrative preview</span>
            </div>
            <div
              className="product-preview"
              aria-label="Illustrative study planner interface, not live student data"
            >
              <div className="preview-side">
                <Brand iconOnly linked={false} />
                <span className="preview-nav-active">
                  <CalendarDays size={18} />
                </span>
                <GraduationCap size={18} />
                <ChartNoAxesCombined size={18} />
                <MessagesSquare size={18} />
              </div>
              <div className="preview-content">
                <div className="preview-top">
                  <span>
                    <Brand iconOnly linked={false} /> StudyMate AI
                  </span>
                  <span className="preview-avatar">S</span>
                </div>
                <div className="preview-greeting">
                  <span className="overline">ONE FOCUSED STEP AT A TIME</span>
                  <h3>
                    Create your
                    <br />
                    own success story.
                  </h3>
                  <p>One focused session at a time.</p>
                </div>
                <div className="preview-week">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <span className={i === 2 ? "selected" : ""} key={i}>
                      {d}
                      <i />
                    </span>
                  ))}
                </div>
                <div className="preview-section-label">
                  YOUR STUDY ROUTINE <span>Planned with purpose</span>
                </div>
                {[
                  "Understand a new concept",
                  "Put your knowledge to work",
                  "Make time for revision",
                ].map((t, i) => (
                  <div className="preview-task" key={t}>
                    <span className={"preview-check " + (!i ? "complete" : "")}>
                      {!i && <Check size={12} />}
                    </span>
                    <div>
                      <b>{t}</b>
                      <small>
                        {
                          [
                            "Focused learning",
                            "Practice quiz",
                            "Review & reflect",
                          ][i]
                        }
                      </small>
                    </div>
                    <span className="preview-task-line" />
                  </div>
                ))}
                <div className="preview-agent">
                  <BrainCircuit size={23} />
                  <div>
                    <b>A plan that adapts with you</b>
                    <p>Analyze → Plan → Act → Evaluate → Adapt</p>
                  </div>
                  <span className="agent-signal" />
                </div>
              </div>
            </div>
            <div className="stage-foot">
              <Workflow size={15} /> Thoughtful planning. Meaningful progress.
            </div>
          </div>
        </section>
        <div className="principles">
          <span>LESS GUESSWORK. MORE INTENTION.</span>
          <b>
            <Check size={16} /> Personalized to your goals
          </b>
          <b>
            <Check size={16} /> Built around your time
          </b>
          <b>
            <Check size={16} /> Adaptable by design
          </b>
        </div>
        <section id="features" className="marketing-section">
          <div className="section-heading">
            <div>
              <span className="overline">A CONNECTED LEARNING SYSTEM</span>
              <h2>
                Everything you need.
                <br />
                <span>Working together.</span>
              </h2>
            </div>
            <p>
              From the first study session to the final revision, bring
              structure to every step of your preparation.
            </p>
          </div>
          <div className="bento">
            {features.map((f, i) => (
              <article
                className={"feature-tile " + (f.wide ? "feature-wide" : "")}
                key={f.label}
              >
                <div className="feature-top">
                  <span className="feature-icon">
                    <f.icon size={23} />
                  </span>
                  <span className="feature-number">0{i + 1}</span>
                </div>
                <span className="overline">{f.label}</span>
                <h3>{f.title}</h3>
                <p>{f.copy}</p>
                {i === 0 && (
                  <div className="mini-timeline">
                    <span>Learn</span>
                    <i />
                    <span>Practice</span>
                    <i />
                    <span>Revise</span>
                  </div>
                )}
                {i === 3 && (
                  <div className="adaptive-visual">
                    <span>Available time</span>
                    <div>
                      <i />
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                    <ShieldCheck size={19} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
        <section
          id="how-it-works"
          className="marketing-section workflow-section"
        >
          <span className="overline">FROM INTENTION TO ACTION</span>
          <h2>
            Your next chapter,
            <br />
            in four simple steps.
          </h2>
          <div className="steps">
            {[
              [
                "Make it yours",
                "Add your subjects, topics and exam dates. Set the time you can realistically commit.",
              ],
              [
                "Find your rhythm",
                "Create a personalized plan that balances deadlines, difficulty and revision.",
              ],
              [
                "Learn by doing",
                "Complete focused study tasks and take quizzes to check your understanding.",
              ],
              [
                "Keep moving forward",
                "The agent reviews performance and adapts your plan with your authorization.",
              ],
            ].map(([title, copy], i) => (
              <article key={title}>
                <span className="step-number">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="agent-section">
          <div>
            <span className="overline">MORE THAN A CONVERSATION</span>
            <h2>
              An assistant answers.
              <br />
              <span>An agent connects the dots.</span>
            </h2>
            <p>
              StudyMate uses authorized tools to understand your learning
              context, build a practical plan and evaluate it before making
              changes. You decide whether adjustments happen automatically.
            </p>
            <span className="agent-permission">
              <ShieldCheck size={16} /> Bounded tools. Validated plans. Your
              authorization.
            </span>
          </div>
          <div className="agent-flow">
            {["Analyze", "Plan", "Act", "Evaluate", "Adapt"].map((s, i) => (
              <div key={s}>
                <span>0{i + 1}</span>
                <b>{s}</b>
                <small>
                  {
                    [
                      "Subjects, exams & quiz results",
                      "A realistic study schedule",
                      "Execute authorized tools",
                      "Check capacity & deadlines",
                      "Improve with your permission",
                    ][i]
                  }
                </small>
                {i < 4 && <ArrowRight size={14} />}
              </div>
            ))}
          </div>
        </section>
        <section className="final-cta">
          <span className="overline">MAKE SPACE FOR WHAT’S NEXT</span>
          <h2>
            Your smarter study
            <br />
            journey starts here.
          </h2>
          <p>Turn your learning goals into a plan you can follow.</p>
          <Link href="/auth?mode=signup" className="btn primary">
            Get started free <ArrowRight size={17} />
          </Link>
        </section>
        <section id="about" className="team-section">
          <span className="overline">BUILT WITH PURPOSE</span>
          <h3>Team 5 · Innovision AP 2026</h3>
          <p>
            Kakinada Institute of Engineering and Technology
            <br />
            Artificial Intelligence and Data Science
          </p>
          <p>
            Palivela Lakshmi Tarun · Chappa Arvinda Siva Rama Krishna
            <br />
            Koyya Bhavya Akshaya · Surampudi Naveen
          </p>
        </section>
      </main>
      <footer className="marketing-footer">
        <Brand />
        <span>A clearer path to your learning goals.</span>
        <nav>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a
            href="https://github.com/lakshmitarun/StudyMate-AI"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ArrowUpRight size={12} />
          </a>
        </nav>
      </footer>
    </div>
  );
}
