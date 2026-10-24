import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { resumeToolsInDevelopment } from "../lib/features.js";

const DESK_LINKS = [
  { to: "/resume-catalog", title: "Resumes", text: "Keep your LaTeX resumes here, ready to tailor." },
  { to: "/configure-keys", title: "API keys", text: "Connect your own AI key. It’s encrypted before it’s stored." },
];

// The "Your desk" side column on the openings page.
export function ResumeWorkspace() {
  return (
    <aside aria-labelledby="desk-heading" className="lg:sticky lg:top-8 lg:self-start">
      <h2 id="desk-heading" className="border-b border-foreground pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Your desk</h2>
      <ul className="divide-y divide-border border-b border-border">
        {DESK_LINKS.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="group flex items-start justify-between gap-4 py-4">
              <span>
                <span className="flex items-baseline gap-2 font-serif text-xl font-medium">
                  {link.title}
                  {resumeToolsInDevelopment && <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">Soon</span>}
                </span>
                <span className="mt-1 block text-[13.5px] leading-snug text-muted-foreground">{link.text}</span>
              </span>
              <ArrowRight size={16} strokeWidth={1.75} className="mt-1.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 bg-muted px-5 py-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">Coming next</p>
        <p className="mt-2 font-serif text-[19px] font-medium leading-snug">One-click resume tailoring</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">Pick an opening and Matchy rewrites your resume for that role. Until then, apply straight from the list.</p>
      </div>
    </aside>
  );
}
