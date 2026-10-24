import { ArrowLeft, ArrowRight, ArrowUpRight, FilePen, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button.jsx";
import { Notice } from "./ui/notice.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select.jsx";
import { ResumePicker } from "./resume-picker.jsx";
import { getJobCategories, getJobs } from "../services/jobs.js";
import { cn } from "../lib/utils.js";
import { resumeToolsInDevelopment } from "../lib/features.js";

const PAGE_SIZE = 10;
const NEW_FOR_MS = 24 * 60 * 60 * 1000;
const ALL_JOB_TYPES = "all";
const JOB_TYPE_OPTIONS = [
  { value: ALL_JOB_TYPES, label: "All" },
  { value: "full-time", label: "Full-time" },
  { value: "internship", label: "Internship" },
  { value: "contract", label: "Contract" },
  { value: "part-time", label: "Part-time" },
];
const JOB_TYPE_LABELS = Object.fromEntries(JOB_TYPE_OPTIONS.slice(1).map((option) => [option.value, option.label]));
const WORK_TYPE_LABELS = { onsite: "On-site", remote: "Remote", hybrid: "Hybrid" };
const ALL_CATEGORIES = "all";
const SOURCE_LABELS = { debugwithshubham: "DebugWithShubham", whatsapp: "WhatsApp", artha: "artha.link" };
const ROW_ACTION_CLASS = "inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-[2px] border border-foreground px-4 text-sm font-medium transition-colors hover:bg-foreground hover:text-background";

function postedDate(value) {
  if (!value) return "Recently posted";
  const date = new Date(value);
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return `Posted ${date.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }) })}`;
}

function isNew(value) {
  return Boolean(value) && Date.now() - new Date(value).getTime() < NEW_FOR_MS;
}

function sourceLabel(source) {
  return SOURCE_LABELS[source] || source;
}

// Categories are saved as lowercase keywords: "data-analyst" reads "Data analyst" and "hr" reads "HR".
function categoryLabel(category) {
  if (category.length <= 3) return category.toUpperCase();
  const words = category.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function JobRow({ job, number, onTailor }) {
  const facts = [job.location, JOB_TYPE_LABELS[job.jobType], WORK_TYPE_LABELS[job.workType], job.experience, job.salary].filter(Boolean);
  const sources = (job.sources || []).map(sourceLabel);
  const title = job.title || "Untitled role";
  const company = job.company || "Company not listed";

  return (
    <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-6 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto] sm:gap-x-5">
      <span className="pt-[3px] font-mono text-[11.5px] text-muted-foreground">{String(number).padStart(2, "0")}</span>
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
          <span className="truncate">{company}</span>
          {isNew(job.postedAt) && <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">New</span>}
        </p>
        <h3 className="mt-1.5 font-serif text-[21px] font-medium leading-snug tracking-[-0.01em] sm:text-[23px]">{title}</h3>
        {facts.length > 0 && <p className="mt-2 font-mono text-[12px] leading-5 text-foreground/75">{facts.join(" · ")}</p>}
        <p className="mt-1 font-mono text-[12px] leading-5 text-muted-foreground">
          {postedDate(job.postedAt)}{sources.length > 0}
        </p>
        {job.description && (
          <details className="group mt-3">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[13px] text-foreground [&::-webkit-details-marker]:hidden">
              <Plus size={13} strokeWidth={2} className="transition-transform duration-200 group-open:rotate-45" />
              <span className="link-rule">Original post</span>
            </summary>
            <p className="mt-3 max-w-2xl whitespace-pre-line break-words bg-muted px-4 py-3.5 text-[13.5px] leading-relaxed text-muted-foreground">{job.description}</p>
          </details>
        )}
      </div>
      <div className="col-start-2 mt-4 flex flex-wrap items-center gap-2.5 sm:col-start-3 sm:mt-0 sm:flex-nowrap sm:pt-6">
        {job.applyUrl
          ? (
            <a href={job.applyUrl} target="_blank" rel="noreferrer" aria-label={`Apply for ${title} at ${company} (opens in a new tab)`} className={ROW_ACTION_CLASS}>
              Apply <ArrowUpRight size={15} strokeWidth={1.75} />
            </a>
          )
          : <span className="font-mono text-[11.5px] text-muted-foreground">No apply link</span>}
        {!resumeToolsInDevelopment && (
          <button type="button" onClick={() => onTailor(job)} aria-label={`Tailor a resume for ${title} at ${company}`} className={ROW_ACTION_CLASS}>
            Tailor resume <FilePen size={15} strokeWidth={1.75} />
          </button>
        )}
      </div>
    </li>
  );
}

function LoadingRows() {
  return (
    <ol aria-hidden className="divide-y divide-border">
      {[0, 1, 2, 3].map((row) => (
        <li key={row} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-6 sm:grid-cols-[2.75rem_minmax(0,1fr)] sm:gap-x-5">
          <span />
          <div className="animate-pulse space-y-3">
            <div className="h-3 w-28 bg-muted" />
            <div className="h-5 w-3/4 max-w-md bg-muted" />
            <div className="h-3 w-1/2 max-w-xs bg-muted" />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [jobType, setJobType] = useState(ALL_JOB_TYPES);
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [tailoringJob, setTailoringJob] = useState(null);
  const listTop = useRef(null);

  // The field filter lists only categories that saved jobs have. If they fail to load, the list works without it.
  useEffect(() => {
    let mounted = true;
    getJobCategories()
      .then((result) => mounted && setCategories(result.categories))
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    getJobs({
      page,
      limit: PAGE_SIZE,
      jobType: jobType === ALL_JOB_TYPES ? undefined : jobType,
      category: category === ALL_CATEGORIES ? undefined : category,
    })
      .then((result) => {
        if (!mounted) return;
        setJobs(result.jobs);
        setTotal(result.total);
        setHasNextPage(result.hasNextPage);
      })
      .catch((requestError) => mounted && setError(requestError.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [page, jobType, category, reloadKey]);

  function selectJobType(value) {
    setJobType(value);
    setPage(1);
  }

  function selectCategory(value) {
    setCategory(value);
    setPage(1);
  }

  function goToPage(nextPage) {
    setPage(nextPage);
    const top = listTop.current.getBoundingClientRect().top;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 24, behavior: "smooth" });
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeLabel = JOB_TYPE_LABELS[jobType];
  const activeCategory = category === ALL_CATEGORIES ? null : categoryLabel(category);
  const retryHint = [activeLabel && "type", activeCategory && "field"].filter(Boolean).join(" or ");

  return (
    <section ref={listTop} aria-labelledby="openings-heading" className="min-w-0">
      <h2 id="openings-heading" className="sr-only">Openings</h2>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-foreground">
        <div className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none]">
          {JOB_TYPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={jobType === option.value}
              onClick={() => selectJobType(option.value)}
              className={cn(
                "shrink-0 border-b-2 pb-3 text-[14.5px] transition-colors",
                jobType === option.value ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-5 pb-3">
          {categories.length > 0 && (
            <Select value={category} onValueChange={selectCategory}>
              <SelectTrigger aria-label="Filter openings by field" className="mt-0 h-9 w-44 text-[13.5px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value={ALL_CATEGORIES}>All fields</SelectItem>
                {categories.map((item) => (
                  <SelectItem key={item.value} value={item.value} hint={item.count.toLocaleString("en-IN")}>{categoryLabel(item.value)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {!loading && !error && <span className="font-mono text-[11.5px] text-muted-foreground">{total.toLocaleString("en-IN")} {total === 1 ? "opening" : "openings"}</span>}
        </div>
      </div>

      {loading && <><p role="status" className="sr-only">Loading openings…</p><LoadingRows /></>}
      <Notice tone="error" className="mt-6">{!loading && error}</Notice>
      {!loading && !error && !jobs.length && (
        <div className="py-16">
          <p className="font-serif text-2xl italic">
            {retryHint ? `No ${activeLabel ? `${activeLabel.toLowerCase()} ` : ""}openings${activeCategory ? ` under “${activeCategory}”` : ""} right now.` : "No openings saved yet."}
          </p>
          <p className="mt-2 text-[14.5px] text-muted-foreground">{retryHint ? `Try another ${retryHint}.` : "No openings have been saved yet."}</p>
        </div>
      )}
      {!loading && !error && jobs.length > 0 && (
        <ol className="divide-y divide-border border-b border-border">
          {jobs.map((job, index) => <JobRow key={job.id} job={job} number={(page - 1) * PAGE_SIZE + index + 1} onTailor={setTailoringJob} />)}
        </ol>
      )}

      {total > 0 && (
        <nav aria-label="Pages" className="flex items-center justify-between pt-6">
          <Button type="button" variant="quiet" disabled={loading || page === 1} onClick={() => goToPage(page - 1)}><ArrowLeft size={15} strokeWidth={1.75} /> Newer</Button>
          <span className="font-mono text-[11.5px] text-muted-foreground">Page {page} of {totalPages}</span>
          <Button type="button" variant="quiet" disabled={loading || !hasNextPage} onClick={() => goToPage(page + 1)}>Older <ArrowRight size={15} strokeWidth={1.75} /></Button>
        </nav>
      )}
      <ResumePicker job={tailoringJob} onClose={() => setTailoringJob(null)} />
    </section>
  );
}
