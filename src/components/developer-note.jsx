import { useEffect, useRef } from "react";
import { Button } from "./ui/button.jsx";

// First-visit letter from the developer. Uses a native <dialog> for focus trapping, Escape and the backdrop.
export function DeveloperNote({ open, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  function closeOnBackdrop(event) {
    if (event.target === dialog.current) onClose();
  }

  return (
    <dialog ref={dialog} onClose={onClose} onClick={closeOnBackdrop} aria-labelledby="developer-note-title" className="note-dialog">
      <div autoFocus tabIndex={-1} className="relative border border-foreground bg-card px-7 pb-7 pt-8 outline-none sm:px-10 sm:pb-9 sm:pt-10">
        <span aria-hidden className="stamp mb-6 px-2.5 py-1.5 text-[11px] sm:absolute sm:right-8 sm:top-8 sm:mb-0">In development</span>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">A note from the developer</p>
        <h2 id="developer-note-title" className="mt-4 max-w-[13ch] font-serif text-[2.4rem] font-medium leading-[1.02] tracking-[-0.02em] sm:text-[2.75rem]">
          Matchy is still being built.
        </h2>
        <div className="mt-5 space-y-3.5 text-[15.5px] leading-relaxed">
          <p>Hi, We're a team. Thank you for trying Matchy while I build it piece by piece.</p>
          <p>Matchy is still under development, so a few things might break from time to time. I’ll keep improving the rough edges, but I can assure you that the job openings are verified and the jobs list itself will remain reliable.</p>
        </div>
        <div className="mt-6 border-y border-border py-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">A small promise</p>
          <p className="mt-2 font-serif text-[21px] font-medium leading-snug">Good jobs, carefully collected.</p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">The product may be early, but the openings are checked before they make it into the list.</p>
        </div>
        <p className="mt-5 text-[14px] text-muted-foreground">Thanks for being here early and helping make Matchy better.</p>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p className="font-serif text-lg italic">— Devansh Srivastava, Ayosz Deep Mishra, Ankit Singh Lingwal and Sanyam Pandey</p>
          <Button type="button" onClick={onClose}>Continue to Matchy</Button>
        </div>
      </div>
    </dialog>
  );
}
