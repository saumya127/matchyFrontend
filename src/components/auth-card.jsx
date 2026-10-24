import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/button.jsx";
import { FieldLabel, Input } from "./ui/input.jsx";
import { Notice } from "./ui/notice.jsx";
import { login, register, startGoogleLogin } from "../services/auth.js";

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" width="18" height="18">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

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
    <div className="border border-foreground bg-card px-6 py-8 sm:px-9 sm:py-10">
      <h2 className="font-serif text-[2rem] font-medium leading-tight tracking-[-0.015em]">{mode === "login" ? "Sign in" : "Create an account"}</h2>
      <p className="mt-1.5 text-[14.5px] text-muted-foreground">{mode === "login" ? "Welcome back. The openings are waiting." : "Free, and it takes under a minute."}</p>
      <button type="button" onClick={() => startGoogleLogin()} className="mt-7 flex h-11 w-full items-center justify-center gap-3 rounded-[2px] border border-border bg-background text-[14.5px] font-medium transition-colors hover:border-foreground">
        <GoogleMark />
        Continue with Google
      </button>
      <div className="my-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground"><span className="h-px flex-1 bg-border" />or with email<span className="h-px flex-1 bg-border" /></div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && <FieldLabel>Name<Input required value={form.name} onChange={update("name")} autoComplete="name" className="mt-1.5" placeholder="Your name" /></FieldLabel>}
        <FieldLabel>Email<Input required type="email" value={form.email} onChange={update("email")} autoComplete="email" className="mt-1.5" placeholder="you@example.com" /></FieldLabel>
        <FieldLabel>
          Password
          <span className="relative mt-1.5 block">
            <Input required minLength={8} type={showPassword ? "text" : "password"} value={form.password} onChange={update("password")} autoComplete={mode === "login" ? "current-password" : "new-password"} className="pr-11" placeholder="At least 8 characters" />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground">{showPassword ? <EyeOff size={17} strokeWidth={1.75} /> : <Eye size={17} strokeWidth={1.75} />}</button>
          </span>
        </FieldLabel>
        <Notice tone="error">{error}</Notice>
        <Button disabled={busy} className="mt-2 h-11 w-full">{busy ? "One moment…" : mode === "login" ? "Sign in" : "Create account"} {!busy && <ArrowRight size={16} strokeWidth={1.75} />}</Button>
      </form>
      <p className="mt-6 text-center text-[14px] text-muted-foreground">
        {mode === "login" ? "New to Matchy?" : "Already have an account?"}{" "}
        <button type="button" className="link-rule font-medium text-foreground" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}
