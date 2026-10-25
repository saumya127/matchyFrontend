import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/navbar.jsx";

const PRINCIPLES = [
  {
    title: "One place",
    text: "Job openings are scattered across boards, feeds and WhatsApp channels. Matchy brings them together so you can spend less time searching.",
  },
  {
    title: "Less noise",
    text: "Repeated postings are grouped together and openings are listed newest first, with a direct link to the original application page.",
  },
  {
    title: "Your tools",
    text: "Matchy is being built to help you keep your resume ready and tailor it to the roles you care about, while keeping your own AI keys under your control.",
  },
];

export default function AboutPage({ theme, onToggleTheme }) {
  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-8 sm:pt-14">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground hover:text-foreground">
          <ArrowLeft size={15} /> Back to Matchy
        </Link>
        <div className="mt-6 border-b border-foreground pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">A better way to look for work</p>
          <h1 className="mt-3 font-serif text-[clamp(2.3rem,6vw,4rem)] font-medium leading-none tracking-[-0.03em]">
            About Matchy
          </h1>
          <p className="mt-5 max-w-2xl font-serif text-[20px] italic leading-relaxed text-muted-foreground">
            Matchy keeps the job hunt moving by putting the openings worth your attention in one clear list.
          </p>
        </div>
        <div className="max-w-2xl py-8">
          <p className="text-[15px] leading-relaxed">
            Finding a good opening should not mean keeping up with dozens of channels. Matchy collects job posts from the places people already look, removes the repeated listings, and sends you to the source when you are ready to apply.
          </p>
          <ol className="mt-8 border-t border-foreground">
            {PRINCIPLES.map((principle, index) => (
              <li key={principle.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-b border-border py-4">
                <span className="pt-1 font-mono text-[11.5px] text-muted-foreground">0{index + 1}</span>
                <div>
                  <h2 className="font-serif text-[19px] font-medium">{principle.title}</h2>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-muted-foreground">{principle.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 border-t border-border pt-6 text-[14.5px] leading-relaxed text-muted-foreground">
            Matchy is an independent project, still growing. If something looks wrong or a listing needs attention, please <Link to="/report-issue" className="link-rule text-foreground">report it</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
