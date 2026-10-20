import { useState } from "react";
import { ArrowRight, Chrome, Eye, EyeOff, KeyRound, Mail, UserRound } from "lucide-react";
import { Button } from "./ui/button.jsx";
import { login, register, startGoogleLogin } from "../services/auth.js";

export function AuthCard({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const user = mode === "login"
        ? await login(form.email, form.password)
        : await register(form.email, form.password, form.name);
      onAuthenticated(user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-[2rem] border border-border bg-card/90 p-7 shadow-2xl shadow-primary/10 backdrop-blur">
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-accent">Your Matchy space awaits</p>
        <h2 className="text-3xl font-semibold">{mode === "login" ? "Welcome back." : "Create your space."}</h2>
        <p className="mt-2 text-sm text-muted-foreground">A thoughtful workspace that remembers what matters.</p>
      </div>
      <button type="button" onClick={() => startGoogleLogin()} className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold transition hover:border-accent hover:bg-accent/10">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-accent/20 text-accent"><Chrome size={15} /></span>
        Continue with Google
      </button>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && <label className="block text-sm font-medium">Name<div className="relative mt-1"><UserRound className="absolute left-3 top-3 text-muted-foreground" size={17} /><input required value={form.name} onChange={update("name")} className="w-full rounded-xl border border-border bg-background text-foreground py-2.5 pl-10 pr-3 outline-none placeholder:text-muted-foreground focus:border-accent" placeholder="How should we call you?" /></div></label>}
        <label className="block text-sm font-medium">Email<div className="relative mt-1"><Mail className="absolute left-3 top-3 text-muted-foreground" size={17} /><input required type="email" value={form.email} onChange={update("email")} className="w-full rounded-xl border border-border bg-background text-foreground py-2.5 pl-10 pr-3 outline-none placeholder:text-muted-foreground focus:border-accent" placeholder="you@example.com" /></div></label>
        <label className="block text-sm font-medium">Password<div className="relative mt-1"><KeyRound className="absolute left-3 top-3 text-muted-foreground" size={17} /><input required minLength={8} type={showPassword ? "text" : "password"} value={form.password} onChange={update("password")} className="w-full rounded-xl border border-border bg-background text-foreground py-2.5 pl-10 pr-10 outline-none placeholder:text-muted-foreground focus:border-accent" placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 text-muted-foreground">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        {error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
        <Button disabled={busy} className="w-full gap-2">{busy ? "One moment..." : mode === "login" ? "Enter your space" : "Create account"} <ArrowRight size={17} /></Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {mode === "login" ? "New here?" : "Already have an account?"}{" "}
        <button type="button" className="font-semibold text-accent hover:underline" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
