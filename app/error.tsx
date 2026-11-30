"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>Let’s try that again.</h1>
        <p>
          Your workspace couldn’t load. Check your configuration and connection.
        </p>
        <button className="btn primary" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
