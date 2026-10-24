import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ theme, onToggle }) {
  return (
    <button type="button" onClick={onToggle} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
      {theme === "dark" ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
      {theme === "dark" ? "Light" : "Dark"}
    </button>
  );
}
