import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
    setDark(next);
  };
  return (
    <button onClick={toggle} className="flex items-center gap-3 rounded-full p-2.5 hover:bg-[var(--surface-2)]" aria-label={dark ? "Use light theme" : "Use dark theme"}>
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
      {withLabel && <span>{dark ? "Light theme" : "Dark theme"}</span>}
    </button>
  );
}
