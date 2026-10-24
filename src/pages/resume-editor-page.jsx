import {
  ArrowLeft,
  Check,
  Download,
  LoaderCircle,
  RefreshCw,
  Save,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Navbar } from "../components/navbar.jsx";
import { Button } from "../components/ui/button.jsx";
import { FieldLabel, Input, Textarea } from "../components/ui/input.jsx";
import { Notice } from "../components/ui/notice.jsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select.jsx";
import { getJobs } from "../services/jobs.js";
import { callLlm, getLlmProviders } from "../services/llm.js";
import {
  compileResume,
  getResumeContent,
  updateResume,
} from "../services/resumes.js";
import { cn } from "../lib/utils.js";
import toast from "react-hot-toast";

export default function ResumeEditorPage({ theme, onToggleTheme }) {
  const { resumeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  // Set by "Tailor resume" on the openings list: { job: { id, title, company }, tailor: true }.
  const listingJob = location.state?.job;
  const autoTailor = useRef(Boolean(location.state?.tailor));
  const tailorForm = useRef(null);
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
  const [jobs, setJobs] = useState(() => (listingJob ? [listingJob] : []));
  const [providers, setProviders] = useState([]);
  const [selectedProviderId, setSelectedProviderId] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedJobId, setSelectedJobId] = useState(listingJob?.id || "");
  const [manualJobDescription, setManualJobDescription] = useState("");
  const [requiresManualJD, setRequiresManualJD] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [missingKeywords, setMissingKeywords] = useState([]);
  const [tailoring, setTailoring] = useState(false);
  const [tailorError, setTailorError] = useState("");
  const [tailorMessage, setTailorMessage] = useState("");
  const [tailorOptionsLoaded, setTailorOptionsLoaded] = useState(false);

  useEffect(() => {
    Promise.all([getJobs({ page: 1, limit: 50 }), getLlmProviders()])
      .then(([jobsResult, providersResult]) => {
        const savedJobs = jobsResult.jobs || [];
        // Only the newest 50 are fetched, so keep the job picked on the list even if it is older.
        setJobs(listingJob && !savedJobs.some((job) => job.id === listingJob.id) ? [listingJob, ...savedJobs] : savedJobs);
        const configuredProviders = providersResult.flatMap((provider) =>
          (provider.credentials || []).map((credential) => ({
            ...credential,
            providerId: provider.id,
            providerLabel: provider.label,
          })),
        );
        setProviders(configuredProviders);
        setSelectedProviderId(
          (current) => current || configuredProviders[0]?.id || "",
        );
        setSelectedModel(
          (current) => current || configuredProviders[0]?.model || "",
        );
      })
      .catch((requestError) => setTailorError(requestError.message))
      .finally(() => setTailorOptionsLoaded(true));
  }, []);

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
    return () => {
      mounted = false;
    };
  }, [resumeId]);

  useEffect(() => () => pdfUrl && URL.revokeObjectURL(pdfUrl), [pdfUrl]);

  // Coming from the openings list, start the review once the resume and keys have loaded. The `tailor`
  // flag is dropped from history so a reload keeps the job selected without spending another request.
  useEffect(() => {
    if (!autoTailor.current || loading || !tailorOptionsLoaded) return;
    autoTailor.current = false;
    navigate(location.pathname, { replace: true, state: { job: listingJob } });
    tailorForm.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (content && providers.length) tailorResume();
  }, [loading, tailorOptionsLoaded]);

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
      toast.error(
        "We couldn't render your resume. Please check the LaTeX code and try again.",
      );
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
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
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

  async function tailorResume(event) {
    event?.preventDefault();
    if (!selectedJobId) {
      setTailorError(
        "Choose a job before asking Matchy to tailor this resume.",
      );
      return;
    }

    const provider = providers.find((item) => item.id === selectedProviderId);
    if (!provider) {
      setTailorError(
        "Save an LLM API key before asking Matchy to tailor this resume.",
      );
      return;
    }
    setTailoring(true);
    setTailorError("");
    setTailorMessage("");
    setRequiresManualJD(false);
    try {
      const result = await callLlm({
        provider: provider.providerId,
        model: selectedModel || provider.model,
        credentialId: provider.id,
        jobId: selectedJobId,
        resumeContent: content,
        manualJobDescription,
      });
      if (result.requiresManualJD) {
        setRequiresManualJD(true);
        setTailorMessage(result.message);
        setSuggestions([]);
        setMissingKeywords([]);
        return;
      }
      setSuggestions(result.patches || []);
      setMissingKeywords(result.missingKeywordsFound || []);
      setTailorMessage(
        result.totalPatches
          ? `${result.totalPatches} surgical suggestion${result.totalPatches === 1 ? "" : "s"} found. Review them below; your resume has not been changed.`
          : "No targeted changes were found for this opening.",
      );
    } catch (requestError) {
      setTailorError(requestError.message);
    } finally {
      setTailoring(false);
    }
  }

  const applySuggestion = async () => {
    const orderedSuggestions = [...suggestions].sort(
      (left, right) => right.charRange.startChar - left.charRange.startChar,
    );
    let updatedContent = content;
    for (const suggestion of orderedSuggestions) {
      const { startChar, endChar } = suggestion.charRange;
      if (
        updatedContent.slice(startChar, endChar) !==
        suggestion.originalSubstring
      ) {
        setTailorError(
          "The resume changed after these suggestions were generated. Ask Matchy to review the latest version again.",
        );
        return;
      }
      updatedContent = `${updatedContent.slice(0, startChar)}${suggestion.replacementSubstring}${updatedContent.slice(endChar)}`;
    }
    setContent(updatedContent);
    setSuggestions([]);
    setMissingKeywords([]);
    setTailorError("");
    setTailorMessage(
      "Suggestions applied to the editor. Save the resume to keep these changes.",
    );
    await compile(updatedContent);
  };

  if (loading) {
    return (
      <main>
        <Navbar theme={theme} onToggleTheme={onToggleTheme} />
        <p
          role="status"
          className="mx-auto max-w-6xl px-4 py-16 font-mono text-[12px] text-muted-foreground sm:px-8"
        >
          Loading resume…
        </p>
      </main>
    );
  }

  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-[1400px] px-4 pt-8 sm:px-8">
        <Link
          to="/resume-catalog"
          className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={15} strokeWidth={1.75} /> Your resumes
        </Link>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 border-b border-foreground pb-5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-2">
            {renaming ? (
              <Input
                autoFocus
                aria-label="Resume name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && save()}
                className="h-12 max-w-md font-serif text-2xl"
              />
            ) : (
              <h1 className="font-serif text-[clamp(2rem,4vw,2.75rem)] font-medium leading-tight tracking-[-0.02em]">
                {resume?.name}
              </h1>
            )}
            <button
              type="button"
              onClick={() => setRenaming((value) => !value)}
              className="link-rule text-[13.5px] text-muted-foreground hover:text-foreground"
            >
              {renaming ? "Cancel" : "Rename"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button
              type="button"
              variant="quiet"
              onClick={() => compile(content)}
              disabled={compiling}
            >
              <RefreshCw
                size={15}
                strokeWidth={1.75}
                className={cn(compiling && "animate-spin")}
              />{" "}
              {compiling ? "Compiling…" : "Recompile"}
            </Button>
            <Button type="button" variant="quiet" onClick={download}>
              <Download size={15} strokeWidth={1.75} /> .tex
            </Button>
            <Button
              type="button"
              variant="quiet"
              onClick={downloadPdf}
              disabled={!pdfUrl}
            >
              <Download size={15} strokeWidth={1.75} /> .pdf
            </Button>
            <Button type="button" onClick={save} disabled={saving}>
              <Save size={15} strokeWidth={1.75} />{" "}
              {saving ? "Saving…" : "Save resume"}
            </Button>
          </div>
        </div>
        <Notice tone="error" className="mt-5">
          {error}
        </Notice>
        <Notice className="mt-5">{message}</Notice>
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="source-heading" className="min-w-0">
            <h2
              id="source-heading"
              className="mb-3 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground"
            >
              LaTeX source{" "}
              <span className="normal-case tracking-normal">
                {content.length.toLocaleString("en-IN")} characters
              </span>
            </h2>
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              spellCheck="false"
              className="min-h-[36rem] resize-y"
            />
          </section>
          <section aria-labelledby="preview-heading" className="min-w-0">
            <h2
              id="preview-heading"
              className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground"
            >
              Rendered PDF
            </h2>
            {compiling && (
              <div
                role="status"
                className="flex min-h-[36rem] items-center justify-center gap-2 border border-border bg-white font-mono text-[12px] text-neutral-500"
              >
                <LoaderCircle className="animate-spin" size={16} /> Compiling
                with Tectonic…
              </div>
            )}
            {!compiling && pdfUrl && (
              <iframe
                title="Rendered resume preview"
                src={pdfUrl}
                className="min-h-[36rem] w-full border border-border bg-white"
              />
            )}
            {!compiling && !pdfUrl && (
              <div className="flex min-h-[36rem] items-center justify-center border border-dashed border-border px-6 text-center font-serif text-[17px] italic text-muted-foreground">
                The preview appears here once the LaTeX compiles.
              </div>
            )}
          </section>
        </div>
        <form
          ref={tailorForm}
          onSubmit={tailorResume}
          className="mt-8 scroll-mt-6 border-y border-border py-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:gap-5">
            <FieldLabel className="min-w-0 flex-1">
              Tailor to an opening
              <Select
                value={selectedJobId}
                onValueChange={(value) => {
                  setSelectedJobId(value);
                  setRequiresManualJD(false);
                  setTailorMessage("");
                }}
              >
                <SelectTrigger aria-label="Select a job opening">
                  <SelectValue placeholder="Choose a saved job" />
                </SelectTrigger>
                <SelectContent>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {job.title || "Untitled role"}
                      {job.company ? ` · ${job.company}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldLabel>
            <FieldLabel className="min-w-0 flex-1">
              Use model
              <Select
                value={selectedProviderId}
                onValueChange={(value) => {
                  const nextProvider = providers.find(
                    (item) => item.id === value,
                  );
                  setSelectedProviderId(value);
                  setSelectedModel(nextProvider?.model || "");
                }}
              >
                <SelectTrigger aria-label="Select an LLM key and provider">
                  <SelectValue placeholder="Choose a saved key" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.label} · {item.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldLabel>
            <Button type="submit" disabled={tailoring || !providers.length}>
              <Sparkles size={15} strokeWidth={1.75} />{" "}
              {tailoring ? "Reviewing…" : "Ask Matchy"}
            </Button>
          </div>
          {!providers.length && (
            <p className="mt-3 font-mono text-[12px] text-muted-foreground">
              Save an API key in your desk before using resume tailoring.
            </p>
          )}
          {requiresManualJD && (
            <FieldLabel className="mt-5 block">
              Paste the job description
              <Textarea
                required
                value={manualJobDescription}
                onChange={(event) =>
                  setManualJobDescription(event.target.value)
                }
                placeholder="Copy and paste the full job description here…"
                rows={7}
                className="mt-1.5 resize-y"
              />
            </FieldLabel>
          )}
          <Notice tone="error" className="mt-4">
            {tailorError}
          </Notice>
          <Notice className="mt-4">{tailorMessage}</Notice>
          {suggestions.length > 0 && (
            <div className="mt-5 border-t border-border pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Suggested edits
                </h3>
                {missingKeywords.length > 0 && (
                  <p className="font-mono text-[12px] text-accent">
                    Keywords: {missingKeywords.join(", ")}
                  </p>
                )}
              </div>
              <Button
                type="button"
                className="mt-4"
                onClick={applySuggestion}
                disabled={compiling}
              >
                <Check size={15} strokeWidth={1.75} /> Apply suggestions
              </Button>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {suggestions.map((suggestion) => (
                  <li key={suggestion.id} className="py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-serif text-lg font-medium">
                        {suggestion.targetContext || suggestion.section}
                      </p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Lines {suggestion.lineRange.startLine}–
                        {suggestion.lineRange.endLine}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                      {suggestion.reasoning}
                    </p>
                    <div className="mt-3 grid gap-2 font-mono text-[12px] leading-5 sm:grid-cols-2">
                      <pre className="overflow-x-auto border border-border bg-muted p-3 whitespace-pre-wrap">
                        {suggestion.originalSubstring}
                      </pre>
                      <pre className="overflow-x-auto border border-accent/40 p-3 whitespace-pre-wrap">
                        {suggestion.replacementSubstring}
                      </pre>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      </section>
    </main>
  );
}
