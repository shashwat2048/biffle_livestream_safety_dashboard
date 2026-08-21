import { useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useMutation, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { assignReport, cutAndBan, getReports, resolveReport } from "@/api/safety"
import { ApiError } from "@/api/client"
import type { ReportStatus, SafetyReport, SlaState } from "@/api/types"
import { slaDisplay } from "@/lib/format"
import { safetyKeys } from "@/lib/query-keys"
import { useInvalidateSafety } from "@/hooks/useInvalidateSafety"
import { BorderBeam } from "@/components/magicui/border-beam"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/ui/hint"
import { Skeleton } from "@/components/ui/skeleton"
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"
import { cn } from "@/lib/utils"

type Filter = "open" | "reviewing" | "overdue" | "p1"

function queryFor(filter: Filter): { status?: ReportStatus; sla_state?: SlaState; priority?: number } {
  if (filter === "open") return { status: "open" }
  if (filter === "reviewing") return { status: "reviewing" }
  if (filter === "overdue") return { sla_state: "overdue" }
  return { priority: 1 }
}

function sevClass(priority: number) {
  if (priority <= 1) return "bg-tally-flagged"
  if (priority === 2) return "bg-tally-watch"
  return "bg-muted-foreground"
}

export function ReportsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { openWatch, openCut, openBan } = useSafetyActions()
  const invalidate = useInvalidateSafety()
  const [filter, setFilter] = useState<Filter>("open")
  const filters = queryFor(filter)
  const reportsQuery = useQuery({
    queryKey: safetyKeys.reports(filters),
    queryFn: () => getReports(filters),
    refetchInterval: 10_000,
  })

  const selected = useMemo(() => {
    const rows = reportsQuery.data?.reports ?? []
    if (id) {
      const match = rows.find((row) => String(row.id) === id)
      if (match) return match
    }
    return rows[0] ?? null
  }, [reportsQuery.data, id])

  const assign = useMutation({
    mutationFn: (report_id: number) => assignReport(report_id),
    onSuccess: async () => {
      toast.success("Assigned")
      await invalidate()
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.error_message : "Assign failed")
    },
  })

  const resolve = useMutation({
    mutationFn: (input: { report_id: number; status: "resolved" | "dismissed" }) =>
      resolveReport(input.report_id, input.status),
    onSuccess: async () => {
      toast.success("Updated")
      await invalidate()
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.error_message : "Resolve failed")
    },
  })

  const cutBan = useMutation({
    mutationFn: (report: SafetyReport) =>
      cutAndBan(report.id, { reason: report.reason || "Cut and ban from report" }),
    onSuccess: async (result) => {
      if (result.agora_kicked === false) {
        toast.message("Room ended in Biffle. Agora kick failed — retry kick.")
      } else {
        toast.success("Cut & ban complete")
      }
      await invalidate()
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.error_message : "Cut & ban failed")
    },
  })

  const chips: { id: Filter; label: string }[] = [
    { id: "open", label: "Open" },
    { id: "reviewing", label: "Reviewing" },
    { id: "overdue", label: "Overdue" },
    { id: "p1", label: "P1" },
  ]

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold">Report queue</h2>
        <span className="text-[11px] text-muted-foreground">GET safety/reports/ · sla_due_at ASC</span>
      </div>
      <div className="mb-3.5 flex w-fit border border-border">
        {chips.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={cn(
              "bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground",
              index < chips.length - 1 && "border-r border-border",
              filter === item.id && "bg-secondary text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[1fr_320px] items-start gap-2.5 max-[1100px]:grid-cols-1">
        <div>
          {reportsQuery.isPending ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="mb-1.5 h-14" />)
          ) : (reportsQuery.data?.reports ?? []).length === 0 ? (
            <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
              <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">No reports</h3>
              <p className="text-[13px]">Nothing in this filter.</p>
            </div>
          ) : (
            reportsQuery.data?.reports.map((report) => {
              const sla = slaDisplay(report)
              const active = selected?.id === report.id
              return (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => navigate(`/reports/${report.id}`)}
                  className={cn(
                    "relative mb-1.5 grid w-full grid-cols-[3px_1fr_auto_auto] items-center gap-3 border border-border bg-card px-3 py-2.5 text-left",
                    active && "bg-secondary",
                  )}
                >
                  {(report.priority <= 1 || report.sla_state === "overdue") && <BorderBeam />}
                  <span className={`self-stretch ${sevClass(report.priority)}`} />
                  <span>
                    <span className="block text-[13px] font-semibold capitalize">
                      {report.category} · {report.target_type}
                      {report.status === "reviewing" ? " · reviewing" : ""}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      <span className="mono">{report.room?.channel_id ?? `room ${report.room_id}`}</span>
                      {" · "}
                      {report.source}
                    </span>
                  </span>
                  {sla.tone === "overdue" ? (
                    <Hint content={HINT.slaOverdue}>
                      <span
                        tabIndex={0}
                        onClick={(e) => e.stopPropagation()}
                        className="mono whitespace-nowrap border border-tally-flagged px-2 py-1 text-[11px] text-tally-flagged"
                      >
                        {sla.label}
                      </span>
                    </Hint>
                  ) : (
                    <span
                      className={cn(
                        "mono whitespace-nowrap border px-2 py-1 text-[11px]",
                        sla.tone === "ok" && "border-tally-clean text-tally-clean",
                        sla.tone === "warn" && "border-tally-watch text-tally-watch",
                      )}
                    >
                      {sla.label}
                    </span>
                  )}
                  {report.status === "reviewing" ? (
                    <Hint content={HINT.resolve}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          resolve.mutate({ report_id: report.id, status: "resolved" })
                        }}
                      >
                        Resolve
                      </Button>
                    </Hint>
                  ) : (
                    <Hint content={HINT.assign}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          assign.mutate(report.id)
                        }}
                      >
                        Assign
                      </Button>
                    </Hint>
                  )}
                </button>
              )
            })
          )}
        </div>
        {selected ? (
          <aside className="sticky top-0 border border-border bg-card p-3.5">
            <h3 className="text-[13px] font-semibold capitalize">{selected.category} report</h3>
            <div className="mono mb-3 text-[11px] text-muted-foreground">
              id {selected.id} · sla_state {selected.sla_state ?? "—"}
            </div>
            <div className="mb-3 flex h-[132px] items-end border border-border bg-thumb p-2">
              {selected.room?.status === "live" ? (
                <span className="border border-tally-flagged bg-background px-1.5 py-0.5 font-mono text-[10px] text-tally-flagged">
                  LIVE · Watch
                </span>
              ) : (
                <span className="text-[11px] text-muted-foreground">Room not live</span>
              )}
            </div>
            <div className="mb-2.5">
              <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Room</div>
              <div className="text-[13px]">{selected.room?.title ?? selected.room_id}</div>
            </div>
            <div className="mb-2.5">
              <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Host</div>
              <div className="mono text-[13px]">host_id {selected.room?.host_id ?? "—"}</div>
            </div>
            <div className="mb-2.5">
              <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Reporter</div>
              <div className="mono text-[13px]">{selected.reporter_user_id}</div>
            </div>
            <div className="mb-2.5">
              <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Reason</div>
              <div className="text-[13px]">{selected.reason || "—"}</div>
            </div>
            <div className="mb-2.5">
              <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Evidence</div>
              <div className="text-[13px]">Watch live. No recording clip this increment.</div>
            </div>
            <div className="mt-3 flex gap-1.5">
              <Hint content={HINT.watch} className="flex-1">
                <Button
                  variant="ghost"
                  className="w-full"
                  disabled={selected.room?.status !== "live"}
                  onClick={() => {
                    if (!selected.room || selected.room.status !== "live") return
                    openWatch({
                      room_id: selected.room.id,
                      channel_id: selected.room.channel_id,
                      title: selected.room.title,
                      category: "",
                      status: "live",
                      is_featured: false,
                      current_viewers: 0,
                      peak_viewers: 0,
                      started_at: null,
                      scheduled_at: null,
                      duration_seconds: 0,
                      tally: "flagged",
                      open_report_count: 1,
                      auto_flag: null,
                      host_user_id: selected.target_user_id ?? 0,
                      host_username: null,
                      host: {
                        creator_id: selected.room.host_id,
                        user_id: selected.target_user_id ?? 0,
                        username: null,
                        profile_pic_url: null,
                        go_live_topic: "",
                      },
                    })
                  }}
                >
                  Watch
                </Button>
              </Hint>
              <Hint content={HINT.cut} className="flex-1">
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={selected.room?.status !== "live"}
                  onClick={() => {
                    if (!selected.room) return
                    openCut({
                      room_id: selected.room.id,
                      channel_id: selected.room.channel_id,
                      title: selected.room.title,
                      category: "",
                      status: "live",
                      is_featured: false,
                      current_viewers: 0,
                      peak_viewers: 0,
                      started_at: null,
                      scheduled_at: null,
                      duration_seconds: 0,
                      tally: "flagged",
                      open_report_count: 1,
                      auto_flag: null,
                      host_user_id: selected.target_user_id ?? 0,
                      host_username: null,
                      host: {
                        creator_id: selected.room.host_id,
                        user_id: selected.target_user_id ?? 0,
                        username: null,
                        profile_pic_url: null,
                        go_live_topic: "",
                      },
                    })
                  }}
                >
                  Cut
                </Button>
              </Hint>
              <Hint content={HINT.cutAndBan} className="flex-1">
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => {
                    if (!window.confirm(`Cut & ban for ${selected.room?.title ?? "this report"}?`)) return
                    cutBan.mutate(selected)
                  }}
                >
                  Cut &amp; ban
                </Button>
              </Hint>
            </div>
            <div className="mt-2 flex gap-1.5">
              <Hint content={HINT.assign} className="flex-1">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => assign.mutate(selected.id)}
                >
                  Assign me
                </Button>
              </Hint>
              <Hint content={HINT.dismiss} className="flex-1">
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => resolve.mutate({ report_id: selected.id, status: "dismissed" })}
                >
                  Dismiss
                </Button>
              </Hint>
              <Hint content={HINT.ban} className="flex-1">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    if (selected.target_user_id == null) return
                    openBan({
                      user_id: selected.target_user_id,
                      creator_id: selected.room?.host_id ?? null,
                      username: null,
                      room_id: selected.room_id,
                      title: selected.room?.title,
                    })
                  }}
                >
                  Ban
                </Button>
              </Hint>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  )
}
