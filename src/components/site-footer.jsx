import { PageViewCounter } from "./page-view-counter.jsx";
import { Link } from "react-router-dom";

export function SiteFooter({ onOpenNote }) {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-6 text-[13px] text-muted-foreground sm:px-8">
        <p>
          <span className="font-serif text-[15px] font-semibold text-foreground">
            Matchy
          </span>
          <span className="mx-2">·</span>
          <button
            type="button"
            onClick={onOpenNote}
            className="link-rule text-foreground"
          >
            Read the note
          </button>
          <span className="mx-2">·</span>
          <Link to="/buy-me-a-coffee" className="link-rule text-foreground">
            Buy me a coffee
          </Link>
          <span className="mx-2">·</span>
          <Link to="/report-issue" className="link-rule text-foreground">
            Report an issue
          </Link>
        </p>
        <PageViewCounter />
      </div>
    </footer>
  );
}
