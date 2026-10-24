import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button.jsx";
import { Notice } from "./ui/notice.jsx";
import { getResumes } from "../services/resumes.js";

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Asks which saved resume to tailor for `job`, then opens it in the editor with that job chosen.
// Open while `job` is set; same native <dialog> pattern as the developer note.
export function ResumePicker({ job, onClose }) {
  const dialog = useRef(null);
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    if (job && !element.open) element.showModal();
    if (!job && element.open) element.close();
  }, [job]);

  useEffect(() => {
    if (!job) return;
    let mounted = true;
    setLoading(true);
    setError("");
    getResumes()
      .then((result) => {
        if (!mounted) return;
        setResumes(result.resumes);
        setSelectedId((current) => result.resumes.some((resume) => resume.id === current)
          ? current
          : (result.resumes.find((resume) => resume.isActive) || result.resumes[0])?.id || "");
      })
      .catch((requestError) => mounted && setError(requestError.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [job]);

  function closeOnBackdrop(event) {
    if (event.target === dialog.current) onClose();
  }

  function go(path, state) {
    dialog.current.close();
    navigate(path, { state });
  }

  function submit(event) {
    event.preventDefault();
    if (selectedId) go(`/resume-catalog/${selectedId}`, { job: { id: job.id, title: job.title, company: job.company }, tailor: true });
  }

  const empty = !loading && !error && !resumes.length;

  return (
    <dialog ref={dialog} onClose={onClose} onClick={closeOnBackdrop} aria-labelledby="resume-picker-title" className="note-dialog w-full">
      <form onSubmit={submit} className="border border-foreground bg-card px-7 pb-7 pt-8 sm:px-10 sm:pb-9 sm:pt-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Tailor a resume</p>
        <h2 id="resume-picker-title" className="mt-4 font-serif text-[2rem] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[2.25rem]">Which resume should Matchy start from?</h2>
        {job && (
          <p className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground">
            For <span className="text-foreground">{job.title || "Untitled role"}</span>{job.company && ` at ${job.company}`}.
          </p>
        )}

        <fieldset className="mt-6 min-w-0">
          <legend className="w-full border-b border-foreground pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Saved · {loading ? "…" : resumes.length}</legend>
          {loading && <p role="status" className="border-b border-border py-4 font-mono text-[12px] text-muted-foreground">Loading your resumes…</p>}
          {empty && <p className="border-b border-border py-4 font-serif text-[17px] italic text-muted-foreground">No resumes uploaded yet.</p>}
          {!loading && resumes.length > 0 && (
            <ul className="max-h-[min(20rem,45vh)] divide-y divide-border overflow-y-auto border-b border-border">
              {resumes.map((resume) => (
                <li key={resume.id}>
                  <label className="flex cursor-pointer items-start gap-3 px-3 py-3.5 transition-colors hover:bg-muted/60 has-checked:bg-muted">
                    <input type="radio" name="resume" value={resume.id} checked={selectedId === resume.id} onChange={() => setSelectedId(resume.id)} className="mt-1.5 shrink-0 accent-foreground" />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-2 font-serif text-xl font-medium">
                        <span className="break-words">{resume.name}</span>
                        {resume.isActive && <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">Active</span>}
                      </span>
                      <span className="mt-0.5 block font-mono text-[12px] text-muted-foreground">Added {formatDate(resume.createdAt)}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        <Notice tone="error" className="mt-4">{error}</Notice>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-x-6 gap-y-3">
          <Button type="button" variant="quiet" onClick={onClose}>Cancel</Button>
          {empty
            ? <Button type="button" onClick={() => go("/resume-catalog")}>Add a resume <ArrowRight size={15} strokeWidth={1.75} /></Button>
            : <Button type="submit" disabled={!selectedId}>Tailor this resume <ArrowRight size={15} strokeWidth={1.75} /></Button>}
        </div>
      </form>
    </dialog>
  );
}
