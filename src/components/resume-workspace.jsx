import { ArrowRight, FileCode2, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function ResumeWorkspace() {
  const navigate = useNavigate();

  return (
    <div className="rounded-[2rem] border border-dashed border-border bg-card/60 p-6 shadow-xl shadow-primary/10 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
          <FileCode2 size={22} />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
            Resume workspace
          </p>
          <h2 className="mt-2 text-2xl font-semibold">
            Bring your resume to Matchy.
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Paste your LaTeX resume here or upload it when the resume
            workspace is ready. This placeholder will be connected to
            job-specific tailoring next.
          </p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => navigate("/configure-keys")}
          className="group flex min-h-32 items-center justify-between rounded-xl border border-border bg-background/70 p-5 text-left transition hover:border-accent hover:bg-accent/5"
        >
          <span className="flex items-center gap-4">
            <KeyRound className="shrink-0 text-accent" size={26} />
            <span>
              <span className="block text-lg font-semibold">Click here to configure your API keys</span>
              <span className="mt-1 block text-sm text-muted-foreground">Connect the services you use.</span>
            </span>
          </span>
          <ArrowRight className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" size={20} />
        </button>
        <button
          type="button"
          onClick={() => navigate("/resume-catalog")}
          className="group flex min-h-32 items-center justify-between rounded-xl border border-border bg-background/70 p-5 text-left transition hover:border-accent hover:bg-accent/5"
        >
          <span className="flex items-center gap-4">
            <FileCode2 className="shrink-0 text-accent" size={26} />
            <span>
              <span className="block text-lg font-semibold">Click here to paste your resume</span>
              <span className="mt-1 block text-sm text-muted-foreground">Add a resume to your catalog.</span>
            </span>
          </span>
          <ArrowRight className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" size={20} />
        </button>
      </div>
    </div>
  );
}
