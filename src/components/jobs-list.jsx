import { BriefcaseBusiness, ChevronLeft, ChevronRight, ExternalLink, LoaderCircle, MapPin, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select.jsx";
import { getJobs, syncJobs } from "../services/jobs.js";

const PAGE_SIZE = 10;
const ALL_JOB_TYPES = "all";
const JOB_TYPE_OPTIONS = [
  { value: ALL_JOB_TYPES, label: "All job types" },
  { value: "full-time", label: "Full-time" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
  { value: "part-time", label: "Part-time" },
];
const JOB_TYPE_LABELS = Object.fromEntries(JOB_TYPE_OPTIONS.slice(1).map((option) => [option.value, option.label]));
const WORK_TYPE_LABELS = { onsite: "On-site", remote: "Remote", hybrid: "Hybrid" };
const SOURCE_LABELS = { debugwithshubham: "DebugWithShubham", whatsapp: "WhatsApp" };

function postedDate(value) {
  if (!value) return "Recently posted";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function sourceLabel(source) {
  return SOURCE_LABELS[source] || source;
}

function summarizeSync(results) {
  const inserted = results.reduce((total, result) => total + result.inserted, 0);
  const duplicates = results.reduce((total, result) => total + result.duplicates, 0);
  return `${inserted} new ${inserted === 1 ? "job" : "jobs"} saved · ${duplicates} already in your list.`;
}

export function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [jobType, setJobType] = useState(ALL_JOB_TYPES);
  const [total, setTotal] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [syncError, setSyncError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    getJobs({ page, limit: PAGE_SIZE, jobType: jobType === ALL_JOB_TYPES ? undefined : jobType })
      .then((result) => {
        if (!mounted) return;
        setJobs(result.jobs);
        setTotal(result.total);
        setHasNextPage(result.hasNextPage);
      })
      .catch((requestError) => mounted && setError(requestError.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [page, jobType, reloadKey]);

  function selectJobType(value) {
    setJobType(value);
    setPage(1);
  }

  async function fetchNewJobs() {
    setSyncing(true);
    setSyncMessage("");
    setSyncError("");
    try {
      const { results } = await syncJobs();
      const failed = results.filter((result) => result.error);
      setSyncMessage(summarizeSync(results));
      if (failed.length) setSyncError(failed.map((result) => `${sourceLabel(result.source)}: ${result.error}`).join(" "));
      setPage(1);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setSyncError(requestError.message);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <section className="mt-8 rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-primary/10 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Latest opportunities</p>
            <h2 className="mt-2 text-2xl font-semibold">Find your next role</h2>
            <p className="mt-2 text-muted-foreground">Fresh openings from all your sources, each saved only once.</p>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="w-full sm:w-48">
            <Select value={jobType} onValueChange={selectJobType}>
              <SelectTrigger aria-label="Filter jobs by type" className="mt-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {JOB_TYPE_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button type="button" variant="outline" className="gap-2" disabled={syncing} onClick={fetchNewJobs}>
            {syncing ? <LoaderCircle className="animate-spin" size={16} /> : <RefreshCw size={16} />}
            {syncing ? "Fetching..." : "Fetch new jobs"}
          </Button>
        </div>
      </div>

      {syncMessage && <p role="status" className="mt-6 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">{syncMessage}</p>}
      {syncError && <p role="alert" className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{syncError}</p>}
      {loading && <p className="mt-6 text-sm text-muted-foreground">Loading jobs...</p>}
      {error && <p role="alert" className="mt-6 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
      {!loading && !error && !jobs.length && <p className="mt-6 text-sm text-muted-foreground">No jobs saved yet. Use “Fetch new jobs” to pull the latest openings.</p>}
      {!loading && !error && jobs.length > 0 && (
        <div className="mt-6 space-y-3">
          {jobs.map((job) => (
            <article key={job.id} className="flex flex-col gap-4 rounded-xl border border-border bg-background/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                {job.companyLogo ? <img src={job.companyLogo} alt="" className="h-10 w-10 shrink-0 rounded-lg object-contain" /> : <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><BriefcaseBusiness size={18} /></div>}
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{job.title || "Untitled role"}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{job.company || "Company not listed"}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {job.location && <span className="inline-flex items-center gap-1"><MapPin size={13} />{job.location}</span>}
                    {job.experience && <span>{job.experience}</span>}
                    {job.salary && <span>{job.salary}</span>}
                    <span>{postedDate(job.postedAt)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[JOB_TYPE_LABELS[job.jobType], WORK_TYPE_LABELS[job.workType], ...(job.sources || []).map((source) => `via ${sourceLabel(source)}`)]
                      .filter(Boolean)
                      .map((label) => <span key={label} className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{label}</span>)}
                  </div>
                  {job.description && (
                    <details className="mt-2 text-xs text-muted-foreground">
                      <summary className="cursor-pointer font-semibold text-accent">Original post</summary>
                      <p className="mt-2 whitespace-pre-line break-words">{job.description}</p>
                    </details>
                  )}
                </div>
              </div>
              {job.applyUrl
                ? (
                  <a href={job.applyUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
                    Apply <ExternalLink size={15} />
                  </a>
                )
                : <span className="shrink-0 text-sm text-muted-foreground">No apply link</span>}
            </article>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
        <span className="text-sm text-muted-foreground">Page {page}{total > 0 && ` · ${total} jobs`}</span>
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={loading || page === 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /> Previous</Button>
          <Button type="button" variant="outline" disabled={loading || !hasNextPage} onClick={() => setPage((current) => current + 1)}>Next <ChevronRight size={16} /></Button>
        </div>
      </div>
    </section>
  );
}
