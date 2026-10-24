import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Coffee, Copy } from "lucide-react";
import { Navbar } from "../components/navbar.jsx";

const UPI_ID = import.meta.env.VITE_UPI_ID || "your-upi-id@bank";

export default function BuyMeACoffeePage({ theme, onToggleTheme }) {
  const [copyState, setCopyState] = useState("idle");

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <main>
      <Navbar theme={theme} onToggleTheme={onToggleTheme} />
      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-8 sm:pt-14">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] text-muted-foreground hover:text-foreground"><ArrowLeft size={15} /> Back to Matchy</Link>
        <div className="mt-6 max-w-xl border-y border-foreground py-8">
          <Coffee className="text-accent" size={24} strokeWidth={1.75} />
          <h1 className="mt-4 font-serif text-[clamp(2.3rem,6vw,4rem)] font-medium leading-none tracking-[-0.03em]">Buy me a coffee</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">If Matchy helped you find something useful, you can support the project directly via UPI.</p>
          <div className="mt-6 flex items-center justify-between gap-4 border border-border bg-muted py-1.5 pl-4 pr-1.5">
            <p className="min-w-0 break-all font-mono text-[14px]">{UPI_ID}</p>
            <button type="button" onClick={copyUpiId} aria-label="Copy UPI ID" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[2px] border border-foreground/80 bg-card px-3 text-[13px] font-medium transition-colors hover:bg-foreground hover:text-background">
              {copyState === "copied" ? <Check size={14} strokeWidth={1.75} /> : <Copy size={14} strokeWidth={1.75} />}
              {copyState === "copied" ? "Copied" : "Copy"}
            </button>
          </div>
          <p role="status" className="sr-only">{copyState === "copied" ? "UPI ID copied to clipboard." : ""}</p>
          {copyState === "failed" && <p role="alert" className="mt-2 font-mono text-[12px] text-accent">Couldn’t copy. Select the ID and copy it by hand.</p>}
          <p className="mt-3 text-[12px] text-muted-foreground">Replace this UPI ID with your own value using <code>VITE_UPI_ID</code>.</p>
        </div>
      </div>
    </main>
  );
}
