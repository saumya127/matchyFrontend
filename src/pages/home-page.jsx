import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthCard } from "../components/auth-card.jsx";
import { Navbar } from "../components/navbar.jsx";
import { todayLine } from "../components/page-heading.jsx";
import { setUser } from "../store/auth-slice.js";

const STEPS = [
  { title: "Collected", text: "Matchy reads job feeds and WhatsApp channels and keeps the list fresh." },
  { title: "Listed once", text: "The same opening posted in five places shows up a single time." },
  { title: "Tailored", text: "Pick an opening and get a resume rewritten for that role.", soon: true },
];

export default function HomePage({ theme, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleAuthenticated(authenticatedUser) {
    dispatch(setUser(authenticatedUser));
    navigate("/dashboard");
  }

  return (
    <main className="overflow-x-hidden">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto grid max-w-6xl gap-x-20 gap-y-12 px-4 pt-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:pt-20">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{todayLine()}</p>
          <h1 className="mt-5 font-serif text-[clamp(3.1rem,7vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.035em]">
            Every job post,<br /><em className="font-normal">in one place.</em>
          </h1>
          <p className="mt-7 max-w-xl text-[18px] leading-relaxed text-muted-foreground">
            Openings get scattered across WhatsApp channels, job boards and feeds. Matchy collects them, drops the duplicates and lists them newest first, each with a direct link to apply.
          </p>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-8">
          <AuthCard onAuthenticated={handleAuthenticated} />
        </div>
        <ol className="max-w-xl border-t border-foreground">
          {STEPS.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-b border-border py-4">
              <span className="pt-1 font-mono text-[11.5px] text-muted-foreground">0{index + 1}</span>
              <div>
                <p className="flex flex-wrap items-baseline gap-x-3 font-serif text-[19px] font-medium">
                  {step.title}
                  {step.soon && <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">In development</span>}
                </p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
