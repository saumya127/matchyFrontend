import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/navbar.jsx";

const TERMS = [
  {
    title: "Using Matchy",
    text: "You may use Matchy to discover job opportunities and manage features made available through the service. Please provide accurate information, keep your account secure, and use the service lawfully.",
  },
  {
    title: "Job listings",
    text: "Matchy collects and organizes information from third-party sources. We do not employ the companies that post these openings, make hiring decisions, or guarantee that a listing is current, accurate, or available. Always review the original posting before applying.",
  },
  {
    title: "Your content and keys",
    text: "You remain responsible for the information, resumes, and other content you provide. If you connect an AI provider key, you are responsible for that key and for any provider charges or usage limits that apply to it. Never share your credentials with anyone.",
  },
  {
    title: "Service availability",
    text: "Matchy is provided as an evolving service. Features may change, be paused, or be removed as the project develops. To the extent permitted by law, Matchy is provided without warranties and we are not responsible for decisions you make based on a listing or generated content.",
  },
  {
    title: "Respectful use",
    text: "Do not misuse the service, interfere with its operation, attempt unauthorized access, scrape it in a way that harms the service, or use it to break the law or infringe someone else’s rights.",
  },
];

export default function TermsOfServicePage({ theme, onToggleTheme }) {
  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-8 sm:pt-14">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground hover:text-foreground">
          <ArrowLeft size={15} /> Back to Matchy
        </Link>
        <div className="mt-6 border-b border-foreground pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">The fine print</p>
          <h1 className="mt-3 font-serif text-[clamp(2.3rem,6vw,4rem)] font-medium leading-none tracking-[-0.03em]">
            Terms of service
          </h1>
          <p className="mt-4 text-[14px] text-muted-foreground">Last updated: October 26, 2026</p>
        </div>
        <div className="max-w-2xl py-8">
          <p className="text-[15px] leading-relaxed">
            These terms explain the basic rules for using Matchy. By accessing or using the service, you agree to these terms. If you do not agree, please do not use Matchy.
          </p>
          <ol className="mt-8 border-t border-foreground">
            {TERMS.map((term, index) => (
              <li key={term.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-b border-border py-5">
                <span className="pt-1 font-mono text-[11.5px] text-muted-foreground">0{index + 1}</span>
                <div>
                  <h2 className="font-serif text-[19px] font-medium">{term.title}</h2>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">{term.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-t border-border pt-6 text-[14.5px] leading-relaxed text-muted-foreground">
            We may update these terms as Matchy changes. Continued use of the service after an update means you accept the revised terms. Questions or concerns? <Link to="/report-issue" className="link-rule text-foreground">Get in touch</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
