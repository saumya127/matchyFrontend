// Three-deck heading used on every page: small mono kicker, serif headline, italic serif standfirst.
export function PageHeading({ kicker, title, children, aside }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-border pb-8">
      <div className="max-w-3xl">
        {kicker && <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{kicker}</p>}
        <h1 className="mt-3 font-serif text-[clamp(2.5rem,5.5vw,4rem)] font-medium leading-[1.02] tracking-[-0.025em] text-balance">{title}</h1>
        {children && <p className="mt-4 max-w-2xl font-serif text-[19px] italic leading-relaxed text-muted-foreground">{children}</p>}
      </div>
      {aside}
    </header>
  );
}

export function todayLine() {
  return new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
