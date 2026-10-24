import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/navbar.jsx";

// Shown instead of the resume and API key pages while VITE_RESUME_TOOLS_IN_DEVELOPMENT is "true".
export default function InDevelopmentPage({ theme, onToggleTheme, section }) {
  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-8 sm:pt-24">
        <div className="max-w-2xl">
          <span className="stamp px-4 py-2.5 text-[15px] sm:text-[17px]">In development</span>
          <p className="mt-12 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{section}</p>
          <h1 className="mt-3 font-serif text-[clamp(2.5rem,6vw,4.25rem)] font-medium leading-[1.02] tracking-[-0.025em] text-balance">
            This part of Matchy is still being built.
          </h1>
          <p className="mt-5 font-serif text-[19px] italic leading-relaxed text-muted-foreground">
            This is where you’ll keep your LaTeX resumes and connect your own AI key, so Matchy can tailor a resume to any opening in one click. It isn’t ready yet. It will be live soon.
          </p>
          <p className="mt-8 border-t border-border pt-6 text-[15px] leading-relaxed">
            In the meantime, every opening is already listed and links straight to the company’s application page.
          </p>
          <Link to="/dashboard" className="mt-6 inline-flex h-10 items-center gap-2 rounded-[2px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85">
            <ArrowLeft size={15} strokeWidth={1.75} /> Back to the openings
          </Link>
        </div>
      </section>
    </main>
  );
}
