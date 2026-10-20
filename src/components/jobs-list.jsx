import { BriefcaseBusiness, ChevronLeft, ChevronRight, ExternalLink, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "./ui/button.jsx";
import { getJobs } from "../services/jobs.js";

const PAGE_SIZE = 10;

function postedDate(value) {
  if (!value) return "Recently posted";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    getJobs(page, PAGE_SIZE)
      .then((result) => {
        if (!mounted) return;
        setJobs(result.jobs);
        setHasNextPage(result.hasNextPage);
      })
      .catch((requestError) => mounted && setError(requestError.message))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [page]);

  return (
    <section className="mt-8 rounded-[2rem] border border-border bg-card p-6 shadow-xl shadow-primary/10 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
          <BriefcaseBusiness size={22} />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Latest opportunities</p>
          <h2 className="mt-2 text-2xl font-semibold">Find your next role</h2>
          <p className="mt-2 text-muted-foreground">Fresh full-time opportunities, updated from the jobs feed.</p>
        </div>
      </div>

      {loading && <p className="mt-6 text-sm text-muted-foreground">Loading jobs...</p>}
      {error && <p role="alert" className="mt-6 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-300">{error}</p>}
      {!loading && !error && !jobs.length && <p className="mt-6 text-sm text-muted-foreground">No jobs found.</p>}
      {!loading && !error && jobs.length > 0 && (
        <div className="mt-6 space-y-3">
          {jobs.map((job) => (
            <article key={job.id} className="flex flex-col gap-4 rounded-xl border border-border bg-background/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                {job.company_logo ? <img src={job.company_logo} alt="" className="h-10 w-10 shrink-0 rounded-lg object-contain" /> : <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><BriefcaseBusiness size={18} /></div>}
                <div className="min-w-0">
                  <h3 className="truncate font-semibold">{job.role || "Untitled role"}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{job.company_name || "Company not listed"}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {job.location && <span className="inline-flex items-center gap-1"><MapPin size={13} />{job.location}</span>}
                    {job.experience && <span>{job.experience}</span>}
                    <span>{postedDate(job.posted_at)}</span>
                  </div>
                </div>
              </div>
              <a href={job.apply_url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
                Apply <ExternalLink size={15} />
              </a>
            </article>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <div className="flex gap-2">
          <Button type="button" variant="outline" disabled={loading || page === 1} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={16} /> Previous</Button>
          <Button type="button" variant="outline" disabled={loading || !hasNextPage} onClick={() => setPage((current) => current + 1)}>Next <ChevronRight size={16} /></Button>
        </div>
      </div>
    </section>
  );
}
