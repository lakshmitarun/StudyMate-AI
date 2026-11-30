import { Brand } from "./components/brand";
export default function Loading() {
  return (
    <div className="auth-shell">
      <div className="auth-card" role="status">
        <Brand />
        <h1>Opening your workspace…</h1>
        <p>Getting your study plan ready.</p>
      </div>
    </div>
  );
}
