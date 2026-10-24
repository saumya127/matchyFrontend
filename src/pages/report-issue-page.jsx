import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "../components/navbar.jsx";
import { Button } from "../components/ui/button.jsx";
import { FieldLabel, Input, Textarea } from "../components/ui/input.jsx";
import { Notice } from "../components/ui/notice.jsx";
import { submitIssueReport } from "../services/issue-reports.js";

export default function ReportIssuePage({ theme, onToggleTheme }) {
  const [form, setForm] = useState({ name: "", email: "", description: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await submitIssueReport(form);
      setMessage(result.message);
      setForm({ name: "", email: "", description: "" });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-8 sm:pt-14">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground hover:text-foreground"><ArrowLeft size={15} /> Back to Matchy</Link>
        <div className="mt-6 border-b border-foreground pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Help make Matchy better</p>
          <h1 className="mt-3 font-serif text-[clamp(2.3rem,6vw,4rem)] font-medium leading-none tracking-[-0.03em]">Report an issue</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">Tell me what went wrong. I’ll use your email only to follow up if I need more context—there’s no OTP verification for now.</p>
        </div>
        <form onSubmit={submit} className="mt-8 max-w-xl space-y-5">
          <FieldLabel>Your name<Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Sanyam" className="mt-1.5" /></FieldLabel>
          <FieldLabel>Your email<Input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" className="mt-1.5" /></FieldLabel>
          <FieldLabel>What happened?<Textarea required rows={8} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe the issue, what you expected, and what happened instead…" className="mt-1.5 resize-y" /></FieldLabel>
          <Notice tone="error">{error}</Notice>
          <Notice>{message}</Notice>
          <Button disabled={busy}>{busy ? "Sending…" : "Send report"}</Button>
        </form>
      </div>
    </main>
  );
}
