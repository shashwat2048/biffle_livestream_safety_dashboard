import { NavLink } from "react-router-dom"
import {
  LayoutGrid,
  MonitorPlay,
  TriangleAlert,
  Users,
  IdCard,
  Activity,
  CircleHelp,
  X,
} from "lucide-react"
import { useSummary } from "@/hooks/useSummary"
import { SHOW_KYC } from "@/lib/flags"
import { HINT } from "@/lib/hint-copy"
import { cn } from "@/lib/utils"
import { Hint } from "@/components/ui/hint"

const items = [
  { to: "/", label: "Overview", icon: LayoutGrid, end: true, section: "Monitor", hint: HINT.navOverview },
  { to: "/streams", label: "Streams", icon: MonitorPlay, badge: "streams", section: "Monitor", hint: HINT.navStreams },
  { to: "/reports", label: "Reports", icon: TriangleAlert, badge: "reports", section: "Monitor", hint: HINT.navReports },
  { to: "/users", label: "Users", icon: Users, section: "Manage", hint: HINT.navUsers },
  { to: "/kyc", label: "KYC", icon: IdCard, section: "Manage", hint: HINT.navKyc },
  { to: "/audit", label: "Audit", icon: Activity, section: "Manage", hint: HINT.navAudit },
  { to: "/help", label: "Help", icon: CircleHelp, section: "Manage", hint: HINT.navHelp },
] as const

export function Sidebar({
  compact,
  onNavigate,
}: {
  compact?: boolean
  onNavigate?: () => void
}) {
  const { data } = useSummary()
  const mods = data?.mods_online ?? 0

  return (
    <aside className="flex h-svh w-[min(220px,88vw)] shrink-0 flex-col overflow-y-auto border-r border-border bg-popover px-2.5 py-4 min-[1100px]:w-[220px]">
      <div className="mb-2 flex items-start justify-between gap-2 border-b border-border px-2.5 pb-4">
        <div>
          <img
            src="/biffle-logo.png"
            alt="Biffle"
            className="mb-3 size-10 border border-border object-cover"
          />
          <div className="text-[13px] font-semibold tracking-tight">Biffle Live</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">Trust &amp; Safety</div>
        </div>
        {compact ? (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onNavigate}
            className="grid size-10 shrink-0 place-items-center border border-border bg-card text-foreground"
          >
            <X className="size-4" strokeWidth={1.8} />
          </button>
        ) : null}
      </div>
      {(["Monitor", "Manage"] as const).map((section) => (
        <div key={section}>
          <div className="px-2.5 pt-3.5 pb-1.5 text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
            {section}
          </div>
          {items
            .filter((item) => item.section === section)
            .filter((item) => item.to !== "/kyc" || SHOW_KYC)
            .map((item) => (
              <Hint key={item.to} content={item.hint} side="right" className="w-full">
                <NavLink
                  to={item.to}
                  end={"end" in item ? item.end : false}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "mb-px flex min-h-11 w-full items-center gap-2.5 px-2.5 py-2.5 text-left text-[13px] font-medium text-muted-foreground min-[1100px]:min-h-0 min-[1100px]:py-2",
                      isActive && "border border-border bg-secondary text-foreground",
                      !isActive && "border border-transparent hover:bg-secondary hover:text-foreground",
                    )
                  }
                >
                  <item.icon className="size-4 shrink-0" strokeWidth={1.8} />
                  {item.label}
                  {"badge" in item && item.badge === "streams" && data ? (
                    <span className="mono ml-auto border border-border px-1.5 py-px text-[10px] text-muted-foreground">
                      {data.live_now}
                    </span>
                  ) : null}
                  {"badge" in item && item.badge === "reports" && data ? (
                    <span className="mono ml-auto border border-tally-flagged px-1.5 py-px text-[10px] text-tally-flagged">
                      {data.open_reports}
                    </span>
                  ) : null}
                </NavLink>
              </Hint>
            ))}
        </div>
      ))}
      <Hint content={HINT.heartbeat}>
        <div tabIndex={0} className="mt-auto border-t border-border px-2.5 pt-3 text-xs text-muted-foreground outline-none">
          <span className="mr-2 inline-block size-1.5 bg-tally-clean align-middle" />
          you · shift · {mods} mod{mods === 1 ? "" : "s"}
        </div>
      </Hint>
    </aside>
  )
}
