import { Sparkles } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AuthCard } from "../components/auth-card.jsx";
import { ThemeToggle } from "../components/theme-toggle.jsx";
import { setUser } from "../store/auth-slice.js";

export default function HomePage({ theme, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  function handleAuthenticated(authenticatedUser) {
    dispatch(setUser(authenticatedUser));
    navigate("/dashboard");
  }

  return <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
    <nav className="mx-auto flex max-w-6xl justify-between px-6 py-5"><div className="flex items-center gap-2 font-semibold"><Sparkles className="text-accent" size={20} /> Matchy</div><div className="flex items-center gap-3">{user && <span className="hidden text-sm text-muted-foreground sm:inline">Hi, {user.name}</span>}<ThemeToggle theme={theme} onToggle={onToggleTheme} /></div></nav>
    <section className="mx-auto grid max-w-6xl gap-8 px-6 pb-10 pt-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:pb-14 md:pt-12"><div><p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-accent">Human-centered tools</p><h1 className="max-w-2xl text-4xl font-semibold tracking-tight md:text-7xl">Software with a little more soul.</h1><p className="mt-4 max-w-xl text-lg text-muted-foreground">A warm, expressive workspace for your platform, extension, and shared services.</p></div>{user ? <button onClick={() => navigate("/dashboard")} className="rounded-[2rem] border border-border bg-card p-8 text-left shadow-xl shadow-primary/10"><div className="mb-8 h-28 w-28 rounded-full bg-primary/20 p-5"><div className="h-full w-full rounded-full bg-accent/80" /></div><h2 className="text-2xl font-semibold">Welcome, {user.name}.</h2><p className="mt-2 text-muted-foreground">Open your companion workspace.</p></button> : <AuthCard onAuthenticated={handleAuthenticated} />}</section>
  </main>;
}
