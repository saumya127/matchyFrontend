import { useSelector } from "react-redux";
import { Navbar } from "../components/navbar.jsx";
import { ResumeWorkspace } from "../components/resume-workspace.jsx";
import { JobsList } from "../components/jobs-list.jsx";

export default function DashboardPage({ theme, onToggleTheme }) {
  const user = useSelector((state) => state.auth.user);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-12 sm:px-6">
        <div className="rounded-[2rem] border border-border bg-card p-8 shadow-xl shadow-primary/10">
          <h1 className="text-3xl font-semibold">Welcome, {user.name}.</h1>
          <p className="mt-2 text-muted-foreground">
            Your companion workspace is ready.
          </p>
        </div>
        <div className="mt-8">
          <div className="mx-auto max-w-6xl">
            <ResumeWorkspace />
          </div>
        </div>
        <div className="mx-auto max-w-6xl">
          <JobsList />
        </div>
      </section>
    </main>
  );
}
