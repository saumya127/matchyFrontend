import { ArrowLeft, Download, FileCode2, LoaderCircle, RefreshCw, Save, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "../components/navbar.jsx";
import { Button } from "../components/ui/button.jsx";
import { compileResume, getResumeContent, updateResume } from "../services/resumes.js";
import toast from "react-hot-toast";

export default function ResumeEditorPage({ theme, onToggleTheme }) {
  const { resumeId } = useParams();
  const navigate = useNavigate();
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
    return <main className="min-h-screen bg-background text-foreground"><Navbar theme={theme} onToggleTheme={onToggleTheme} /><p className="mx-auto max-w-6xl px-4 py-12 text-muted-foreground">Loading resume...</p></main>;
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => navigate("/resume-catalog")} className="flex items-center gap-1 text-sm font-semibold text-accent hover:underline"><ArrowLeft size={16} /> Your resumes</button>
            {renaming ? <input autoFocus value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && save()} className="rounded-lg border border-border bg-background px-3 py-2 font-semibold text-foreground outline-none focus:border-accent" /> : <h1 className="text-2xl font-semibold">{resume?.name}</h1>}
            <button type="button" onClick={() => setRenaming((value) => !value)} className="text-sm font-semibold text-accent hover:underline">{renaming ? "Cancel" : "Rename"}</button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="outline" onClick={() => compile(content)} disabled={compiling}>
              {compiling ? <LoaderCircle className="animate-spin" size={16} /> : <RefreshCw size={16} />} {compiling ? "Compiling..." : "Recompile"}
            </Button>
            <Button type="button" variant="outline" onClick={download}><Download size={16} /> Download .tex</Button>
            <Button type="button" variant="outline" onClick={downloadPdf} disabled={!pdfUrl}><Download size={16} /> Download .pdf</Button>
            <Button type="button" onClick={save} disabled={saving}><Save size={16} /> {saving ? "Saving..." : "Save resume"}</Button>
          </div>
        </div>
        {error && <p role="alert" className="mb-5 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
        {message && <p role="status" className="mb-5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">{message}</p>}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-border bg-card p-4 shadow-xl shadow-primary/5">
            <div className="mb-3 flex items-center gap-2 font-semibold"><FileCode2 className="text-accent" size={19} /> LaTeX source</div>
            <textarea value={content} onChange={(event) => setContent(event.target.value)} spellCheck="false" className="min-h-[34rem] w-full resize-y rounded-xl border border-border bg-background p-4 font-mono text-sm leading-6 text-foreground outline-none focus:border-accent" />
          </section>
          <section className="rounded-2xl border border-border bg-card p-4 shadow-xl shadow-primary/5">
            <div className="mb-3 flex items-center gap-2 font-semibold"><Sparkles className="text-accent" size={19} /> Rendered resume</div>
            {compiling && <div className="flex min-h-[34rem] items-center justify-center gap-2 rounded-xl border border-border bg-white text-sm text-slate-600"><LoaderCircle className="animate-spin" size={18} /> Compiling with Tectonic...</div>}
            {!compiling && pdfUrl && <iframe title="Rendered resume preview" src={pdfUrl} className="min-h-[34rem] w-full rounded-xl border border-border bg-white" />}
          </section>
        </div>
        <div className="mt-6 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input disabled placeholder="Ask AI to improve this resume (coming soon)" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground opacity-70" />
            <Button disabled type="button">Ask AI</Button>
          </div>
          <div className="mt-4 flex justify-end"><Button type="button" onClick={save} disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button></div>
        </div>
      </section>
    </main>
  );
}
