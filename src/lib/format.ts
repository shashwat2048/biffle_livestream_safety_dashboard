import type { SafetyReport } from "@/api/types"

export function formatDuration(seconds: number): string {
  const total = Math.floor(Math.abs(seconds))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }
  return `${m}:${String(s).padStart(2, "0")}`
}

export function formatAvgResponse(seconds: number | null): string {
  if (seconds === null) return "—"
  return formatDuration(seconds)
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    hour12: false,
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

export function slaDisplay(report: SafetyReport): {
  label: string
  tone: "overdue" | "ok" | "warn"
} {
  if (report.sla_state === "overdue") {
    return { label: "OVERDUE", tone: "overdue" }
  }
  const remaining = report.sla_remaining_seconds
  if (remaining == null) {
    return { label: "—", tone: "ok" }
  }
  const tone = remaining < 5 * 60 ? "warn" : "ok"
  return { label: `${formatDuration(remaining)} left`, tone }
}

export function tallyRail(tally: "flagged" | "watch" | "clean"): string {
  if (tally === "flagged") return "border-l-[3px] border-l-tally-flagged"
  if (tally === "watch") return "border-l-[3px] border-l-tally-watch"
  return "border-l-[3px] border-l-tally-clean"
}

export function hostLabel(username: string | null | undefined, fallback = "unknown"): string {
  return username || fallback
}

/** Username next to the id. Audit rows expose both. */
export function whoLabel(username: string | null | undefined, id: number | null | undefined): string {
  if (username && id != null) return `${username} · ${id}`
  if (username) return username
  if (id != null) return String(id)
  return "—"
}
