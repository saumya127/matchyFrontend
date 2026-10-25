import { PageViewCounter } from "./page-view-counter.jsx";
import { Link } from "react-router-dom";

export function SiteFooter({ onOpenNote }) {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-4 py-6 text-[13px] text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-8 sm:gap-y-3 sm:px-8">
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-serif text-[15px] font-semibold text-foreground">
            Matchy
          </span>
          <span aria-hidden className="hidden sm:inline">·</span>
          <button
            type="button"
            onClick={onOpenNote}
            className="link-rule text-foreground"
          >
            Read the note
          </button>
          <span aria-hidden className="hidden sm:inline">·</span>
          <Link to="/buy-me-a-coffee" className="link-rule text-foreground">
            Buy me a coffee
          </Link>
          <span aria-hidden className="hidden sm:inline">·</span>
          <Link to="/report-issue" className="link-rule text-foreground">
            Report an issue
          </Link>
          <span aria-hidden className="hidden sm:inline">·</span>
          <Link to="/about" className="link-rule text-foreground">
            About
          </Link>
          <span aria-hidden className="hidden sm:inline">·</span>
          <Link to="/terms-of-service" className="link-rule text-foreground">
            Terms
          </Link>
        </nav>
        <PageViewCounter />
      </div>
    </footer>
  );
}
