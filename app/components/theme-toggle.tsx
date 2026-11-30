"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const value = localStorage.getItem("studymate-theme") === "dark";
    document.documentElement.dataset.theme = value ? "dark" : "light";
    const t = setTimeout(() => setDark(value), 0);
    return () => clearTimeout(t);
  }, []);
  return (
    <button
      className="icon-btn theme-switch"
      aria-label="Toggle color theme"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.dataset.theme = next ? "dark" : "light";
        localStorage.setItem("studymate-theme", next ? "dark" : "light");
      }}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
