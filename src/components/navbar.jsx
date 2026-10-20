import { Menu, Sparkles, UserCircle, X } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "../store/auth-slice.js";
import { ThemeToggle } from "./theme-toggle.jsx";

export function Navbar({ theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  async function handleSignOut() {
    setMenuOpen(false);
    await dispatch(signOut()).unwrap();
    navigate("/");
  }

  return <header className="border-b border-border/70 bg-background/95">
    <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setMenuOpen((open) => !open)}
        className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground md:hidden"
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      <Link to={user ? "/dashboard" : "/"} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 font-semibold">
        <Sparkles className="text-accent" size={20} />
        <span>Matchy</span>
      </Link>
      <div className="hidden items-center gap-3 md:flex">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        {user && <button type="button" aria-label="Open profile" onClick={() => navigate("/dashboard")} className="rounded-full text-muted-foreground transition hover:text-accent"><UserCircle size={27} /></button>}
      </div>
    </nav>
    {menuOpen && <div id="mobile-navigation" className="border-t border-border/70 px-4 py-4 md:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3">
        {user && <button type="button" onClick={() => { setMenuOpen(false); navigate("/dashboard"); }} className="flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-muted"><UserCircle size={20} /> Profile</button>}
        {user && <button type="button" onClick={handleSignOut} className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-accent hover:bg-muted">Sign out</button>}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </div>}
  </header>;
}
