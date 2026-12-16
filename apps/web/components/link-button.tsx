import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 border px-5 font-mono text-sm tracking-wider whitespace-nowrap uppercase no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  primary: "border-glow bg-glow text-on-glow hover:border-ink hover:bg-ink",
  ghost: "border-glow bg-transparent text-glow hover:bg-glow hover:text-on-glow",
} as const;

type Variant = keyof typeof variants;

export function LinkButton({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`.trim()} {...props} />;
}
