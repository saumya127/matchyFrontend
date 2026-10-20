import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils.js";

const variants = cva("inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors", {
  variants: { variant: { default: "bg-primary text-primary-foreground", outline: "border border-border hover:bg-muted" } },
  defaultVariants: { variant: "default" },
});

export function Button({ className, variant, ...props }) {
  return <button className={cn(variants({ variant }), className)} {...props} />;
}
