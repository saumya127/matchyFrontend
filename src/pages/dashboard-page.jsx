import { Navbar } from "../components/navbar.jsx";
import { PageHeading, todayLine } from "../components/page-heading.jsx";
import { ResumeWorkspace } from "../components/resume-workspace.jsx";
import { JobsList } from "../components/jobs-list.jsx";

export default function DashboardPage({ theme, onToggleTheme }) {
  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-8 sm:pt-14">
        <PageHeading kicker={todayLine()} title="Latest openings">
          Collected from every source Matchy follows and listed once, newest first.
        </PageHeading>
        <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
          <JobsList />
          <ResumeWorkspace />
        </div>
      </div>
    </main>
  );
}
