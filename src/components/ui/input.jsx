import { cn } from "../../lib/utils.js";

const fieldClass = "w-full rounded-[2px] border border-border bg-card px-3 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/80 hover:border-muted-foreground/50 focus:border-foreground disabled:cursor-not-allowed disabled:opacity-60";

export function Input({ className, ...props }) {
  return <input className={cn(fieldClass, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }) {
  return <textarea className={cn(fieldClass, "py-3 font-mono text-[13px] leading-6", className)} {...props} />;
}

export function FieldLabel({ className, children, ...props }) {
  return <label className={cn("block text-[13px] font-medium text-foreground", className)} {...props}>{children}</label>;
}
