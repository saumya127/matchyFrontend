import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils.js";

const variants = cva("inline-flex h-10 items-center justify-center gap-2 rounded-[2px] px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground hover:bg-primary/85",
      outline: "border border-foreground/80 text-foreground hover:bg-foreground hover:text-background disabled:hover:bg-transparent disabled:hover:text-foreground",
      quiet: "h-auto px-0 text-muted-foreground hover:text-foreground",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Button({ className, variant, ...props }) {
  return <button className={cn(variants({ variant }), className)} {...props} />;
}
