import { ArrowLeft, Download, LoaderCircle, RefreshCw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../components/navbar.jsx";
import { Button } from "../components/ui/button.jsx";
import { Input, Textarea } from "../components/ui/input.jsx";
import { Notice } from "../components/ui/notice.jsx";
import { compileResume, getResumeContent, updateResume } from "../services/resumes.js";
import { cn } from "../lib/utils.js";
import toast from "react-hot-toast";

export default function ResumeEditorPage({ theme, onToggleTheme }) {
  const { resumeId } = useParams();
  const [resume, setResume] = useState(null);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [compiling, setCompiling] = useState(false);

  useEffect(() => {
    let mounted = true;
    getResumeContent(resumeId)
      .then((result) => {
        if (!mounted) return;
        setResume(result.resume);
        setName(result.resume.name);
        setContent(result.content);
        compile(result.content);
      })
      .catch((requestError) => mounted && setError(requestError.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [resumeId]);

  useEffect(() => () => pdfUrl && URL.revokeObjectURL(pdfUrl), [pdfUrl]);

  async function compile(source) {
    setCompiling(true);
    setError("");
    try {
      const blob = await compileResume(source);
      setPdfUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(blob);
      });
    } catch (requestError) {
      setError(requestError.message);
      toast.error("We couldn't render your resume. Please check the LaTeX code and try again.");
    } finally {
      setCompiling(false);
    }
  }

  async function save() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const result = await updateResume(resumeId, name, content);
      setResume(result.resume);
      setName(result.resume.name);
      setRenaming(false);
      setMessage("Resume saved successfully.");
      await compile(content);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.trim() || "resume"}.tex`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadPdf() {
    if (!pdfUrl) return;
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = `${name.trim() || "resume"}.pdf`;
    link.click();
  }

  if (loading) {
    return <main><Navbar theme={theme} onToggleTheme={onToggleTheme} /><p role="status" className="mx-auto max-w-6xl px-4 py-16 font-mono text-[12px] text-muted-foreground sm:px-8">Loading resume…</p></main>;
  }

  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-8">
        <Link to="/resume-catalog" className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft size={15} strokeWidth={1.75} /> Your resumes</Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b border-foreground pb-5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-2">
            {renaming
              ? <Input autoFocus aria-label="Resume name" value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && save()} className="h-12 max-w-md font-serif text-2xl" />
              : <h1 className="font-serif text-[clamp(2rem,4vw,2.75rem)] font-medium leading-tight tracking-[-0.02em]">{resume?.name}</h1>}
            <button type="button" onClick={() => setRenaming((value) => !value)} className="link-rule text-[13.5px] text-muted-foreground hover:text-foreground">{renaming ? "Cancel" : "Rename"}</button>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button type="button" variant="quiet" onClick={() => compile(content)} disabled={compiling}>
              <RefreshCw size={15} strokeWidth={1.75} className={cn(compiling && "animate-spin")} /> {compiling ? "Compiling…" : "Recompile"}
            </Button>
            <Button type="button" variant="quiet" onClick={download}><Download size={15} strokeWidth={1.75} /> .tex</Button>
            <Button type="button" variant="quiet" onClick={downloadPdf} disabled={!pdfUrl}><Download size={15} strokeWidth={1.75} /> .pdf</Button>
            <Button type="button" onClick={save} disabled={saving}><Save size={15} strokeWidth={1.75} /> {saving ? "Saving…" : "Save resume"}</Button>
          </div>
        </div>
        <Notice tone="error" className="mt-5">{error}</Notice>
        <Notice className="mt-5">{message}</Notice>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="source-heading" className="min-w-0">
            <h2 id="source-heading" className="mb-3 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              LaTeX source <span className="normal-case tracking-normal">{content.length.toLocaleString("en-IN")} characters</span>
            </h2>
            <Textarea value={content} onChange={(event) => setContent(event.target.value)} spellCheck="false" className="min-h-[36rem] resize-y" />
          </section>
          <section aria-labelledby="preview-heading" className="min-w-0">
            <h2 id="preview-heading" className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Rendered PDF</h2>
            {compiling && <div role="status" className="flex min-h-[36rem] items-center justify-center gap-2 border border-border bg-white font-mono text-[12px] text-neutral-500"><LoaderCircle className="animate-spin" size={16} /> Compiling with Tectonic…</div>}
            {!compiling && pdfUrl && <iframe title="Rendered resume preview" src={pdfUrl} className="min-h-[36rem] w-full border border-border bg-white" />}
            {!compiling && !pdfUrl && <div className="flex min-h-[36rem] items-center justify-center border border-dashed border-border px-6 text-center font-serif text-[17px] italic text-muted-foreground">The preview appears here once the LaTeX compiles.</div>}
          </section>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-y border-border py-5 sm:flex-row sm:items-center sm:gap-5">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">In development</span>
          <Input disabled aria-label="Ask AI (in development)" placeholder="Ask AI to tailor this resume to an opening" className="flex-1" />
          <Button disabled type="button">Ask AI</Button>
        </div>
      </section>
    </main>
  );
}
