import { PageViewCounter } from "./page-view-counter.jsx";

export function SiteFooter({ onOpenNote }) {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 py-6 text-[13px] text-muted-foreground sm:px-8">
        <p>
          <span className="font-serif text-[15px] font-semibold text-foreground">Matchy</span>
          <span className="mx-2">·</span>
          Built and run by one developer.
          <span className="mx-2">·</span>
          <button type="button" onClick={onOpenNote} className="link-rule text-foreground">Read the note</button>
        </p>
        <PageViewCounter />
      </div>
    </footer>
  );
}
