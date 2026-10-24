import { Menu, X } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { signOut } from "../store/auth-slice.js";
import { ThemeToggle } from "./theme-toggle.jsx";

const LINKS = [
  { to: "/dashboard", label: "Openings" },
  { to: "/resume-catalog", label: "Resumes" },
  { to: "/configure-keys", label: "API keys" },
];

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

  return <header className="border-b border-foreground">
    <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4 sm:px-8">
      <Link to={user ? "/dashboard" : "/"} onClick={() => setMenuOpen(false)} className="flex items-baseline gap-2.5">
        <span className="font-serif text-[27px] font-semibold leading-none tracking-[-0.02em]">Matchy</span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Beta</span>
      </Link>
      <div className="hidden items-center gap-7 md:flex">
        {user && LINKS.map((link) => <NavLink key={link.to} to={link.to} className="link-rule text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground">{link.label}</NavLink>)}
        {user && <span aria-hidden className="h-4 w-px bg-border" />}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        {user && <button type="button" onClick={handleSignOut} className="text-sm text-muted-foreground transition-colors hover:text-foreground">Sign out</button>}
      </div>
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-controls="mobile-navigation"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        onClick={() => setMenuOpen((open) => !open)}
        className="-mr-2 p-2 text-muted-foreground transition-colors hover:text-foreground md:hidden"
      >
        {menuOpen ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
      </button>
    </nav>
    {menuOpen && <div id="mobile-navigation" className="border-t border-border px-4 pb-4 md:hidden">
      <div className="flex flex-col">
        {user && LINKS.map((link) => <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)} className="border-b border-border py-3 font-serif text-xl aria-[current=page]:italic">{link.label}</NavLink>)}
        <div className="flex items-center justify-between pt-4">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          {user && <button type="button" onClick={handleSignOut} className="text-sm text-muted-foreground hover:text-foreground">Sign out</button>}
        </div>
      </div>
    </div>}
  </header>;
}
