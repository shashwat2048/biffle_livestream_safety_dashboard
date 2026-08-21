import { cn } from "@/lib/utils"

export function BorderBeam({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
    >
      <span className="absolute inset-px border border-tally-flagged/40" />
    </span>
  )
}
