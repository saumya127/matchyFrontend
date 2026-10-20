import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button.jsx";

export function ThemeToggle({ theme, onToggle }) {
  return <Button variant="outline" className="gap-2" onClick={onToggle}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light" : "Dark"}</Button>;
}
