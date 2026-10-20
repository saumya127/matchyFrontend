import { FileCode2, UploadCloud } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "../components/navbar.jsx";
import { Button } from "../components/ui/button.jsx";
import { deleteResume, getResumes, uploadResume } from "../services/resumes.js";

function formatSize(sizeBytes) {
  return `${(sizeBytes / 1024).toFixed(1)} KB`;
}

export default function ResumeCatalogPage({ theme, onToggleTheme }) {
  const navigate = useNavigate();
  const fileInput = useRef(null);
  const [resumes, setResumes] = useState([]);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadResumes() {
    try {
      const result = await getResumes();
      setResumes(result.resumes);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    loadResumes();
  }, []);

  async function selectFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".tex")) {
      setError("Please choose a pure LaTeX .tex file.");
      return;
    }
    setError("");
    setName(file.name.replace(/\.tex$/i, ""));
    setContent(await file.text());
  }

  async function submit(event) {
    event.preventDefault();
    if (!content.trim()) {
      setError("Paste your LaTeX resume or choose a .tex file first.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await uploadResume(name, content);
      setName("");
      setContent("");
      if (fileInput.current) fileInput.current.value = "";
      setMessage("Base resume uploaded and set as active.");
      await loadResumes();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeResume(resumeId) {
    setBusy(true);
    setError("");
    try {
      await deleteResume(resumeId);
      setMessage("Resume removed.");
      await loadResumes();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  const activeResume = resumes.find((resume) => resume.isActive);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6">
        <div className="rounded-[2rem] border border-border bg-card p-8 shadow-xl shadow-primary/10">
          <FileCode2 className="text-accent" size={32} />
          <h1 className="mt-4 text-3xl font-semibold">Resume catalog</h1>
          <p className="mt-2 text-muted-foreground">
            Store pure LaTeX resumes. Your active base resume is used as the starting point for Matchy.
          </p>

          {activeResume && (
            <div className="mt-8 rounded-xl border border-accent/40 bg-accent/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">Active base resume</p>
              <p className="mt-2 font-semibold">{activeResume.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{formatSize(activeResume.sizeBytes)} · uploaded {new Date(activeResume.createdAt).toLocaleDateString()}</p>
            </div>
          )}

          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block text-sm font-medium">
              Resume name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Software engineer resume" className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-foreground outline-none placeholder:text-muted-foreground focus:border-accent" />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
                <UploadCloud size={16} /> Choose .tex file
              </Button>
              <span className="text-sm text-muted-foreground">or paste the LaTeX below</span>
              <input ref={fileInput} type="file" accept=".tex,text/plain" onChange={selectFile} className="hidden" />
            </div>
            <textarea required value={content} onChange={(event) => setContent(event.target.value)} rows={14} placeholder={"\\\\documentclass{article}\n\\\\begin{document}\nYour resume...\n\\\\end{document}"} className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2.5 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-accent" />
            {error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
            {message && <p role="status" className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">{message}</p>}
            <Button disabled={busy}>{busy ? "Uploading..." : "Upload base resume"}</Button>
          </form>

          <div className="mt-10 border-t border-border pt-6">
            <h2 className="text-xl font-semibold">Your resumes</h2>
            <div className="mt-4 space-y-3">
              {resumes.map((resume) => (
                <div key={resume.id} className="flex items-center justify-between rounded-xl border border-border bg-background/70 px-4 py-3">
                  <button type="button" onClick={() => navigate(`/resume-catalog/${resume.id}`)} className="text-left">
                    <p className="font-semibold">{resume.name} {resume.isActive && <span className="ml-2 rounded-full bg-accent/15 px-2 py-1 text-xs text-accent">Active</span>}</p>
                    <p className="text-sm text-muted-foreground">{formatSize(resume.sizeBytes)} · {new Date(resume.createdAt).toLocaleDateString()}</p>
                  </button>
                  <button type="button" disabled={busy} onClick={() => removeResume(resume.id)} className="text-sm font-semibold text-accent hover:underline">Remove</button>
                </div>
              ))}
              {!resumes.length && <p className="text-sm text-muted-foreground">No base resumes uploaded yet.</p>}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
