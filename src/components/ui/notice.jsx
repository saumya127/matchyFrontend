import { cn } from "../../lib/utils.js";

// Inline status line: errors are announced as alerts, everything else as status.
export function Notice({ tone = "info", className, children }) {
  if (!children) return null;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "border-y py-2.5 font-mono text-[12.5px] leading-5",
        tone === "error" ? "border-accent/40 text-accent" : "border-border text-muted-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}
