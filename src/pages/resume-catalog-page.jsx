import { ArrowRight, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "../components/navbar.jsx";
import { PageHeading } from "../components/page-heading.jsx";
import { Button } from "../components/ui/button.jsx";
import { FieldLabel, Input, Textarea } from "../components/ui/input.jsx";
import { Notice } from "../components/ui/notice.jsx";
import { deleteResume, getResumes, uploadResume } from "../services/resumes.js";

function formatSize(sizeBytes) {
  return `${(sizeBytes / 1024).toFixed(1)} KB`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function ResumeCatalogPage({ theme, onToggleTheme }) {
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

  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-8 sm:pt-14">
        <PageHeading kicker="Your desk · Resumes" title="Your resumes">
          Store your resumes as pure LaTeX. The active one is the starting point Matchy tailors from.
        </PageHeading>
        <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20">
          <form onSubmit={submit} className="min-w-0 space-y-5">
            <h2 className="font-serif text-2xl font-medium">Add a resume</h2>
            <FieldLabel>
              Resume name
              <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Software engineer resume" className="mt-1.5" />
            </FieldLabel>
            <div className="flex flex-wrap items-center gap-4">
              <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
                <Upload size={15} strokeWidth={1.75} /> Choose .tex file
              </Button>
              <span className="text-[13.5px] text-muted-foreground">or paste the LaTeX below</span>
              <input ref={fileInput} type="file" accept=".tex,text/plain" onChange={selectFile} className="hidden" />
            </div>
            <Textarea required aria-label="LaTeX source" value={content} onChange={(event) => setContent(event.target.value)} rows={16} spellCheck="false" placeholder={"\\documentclass{article}\n\\begin{document}\nYour resume…\n\\end{document}"} className="resize-y" />
            <Notice tone="error">{error}</Notice>
            <Notice>{message}</Notice>
            <Button disabled={busy}>{busy ? "Uploading…" : "Upload base resume"}</Button>
          </form>
          <section aria-labelledby="saved-resumes-heading">
            <h2 id="saved-resumes-heading" className="border-b border-foreground pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Saved · {resumes.length}</h2>
            <ul className="divide-y divide-border border-b border-border">
              {resumes.map((resume) => (
                <li key={resume.id} className="flex items-start justify-between gap-4 py-4">
                  <Link to={`/resume-catalog/${resume.id}`} className="group min-w-0">
                    <p className="flex flex-wrap items-baseline gap-x-2 font-serif text-xl font-medium">
                      <span className="link-rule">{resume.name}</span>
                      {resume.isActive && <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">Active</span>}
                    </p>
                    <p className="mt-1 font-mono text-[12px] text-muted-foreground">{formatSize(resume.sizeBytes)} · {formatDate(resume.createdAt)}</p>
                  </Link>
                  <div className="mt-1 flex shrink-0 items-center gap-4">
                    <button type="button" disabled={busy} onClick={() => removeResume(resume.id)} className="text-[13.5px] text-muted-foreground transition-colors hover:text-accent disabled:opacity-50">Remove</button>
                    <Link to={`/resume-catalog/${resume.id}`} aria-label={`Open ${resume.name}`} className="text-muted-foreground hover:text-foreground"><ArrowRight size={16} strokeWidth={1.75} /></Link>
                  </div>
                </li>
              ))}
              {!resumes.length && <li className="py-4 font-serif text-[17px] italic text-muted-foreground">No resumes uploaded yet.</li>}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
