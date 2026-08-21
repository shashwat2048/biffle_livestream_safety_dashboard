import { useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useMutation, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { assignReport, cutAndBan, getReport, getReports, resolveReport } from "@/api/safety"
import { ApiError } from "@/api/client"
import type { ReportStatus, SafetyReport, SlaState } from "@/api/types"
import { slaDisplay } from "@/lib/format"
import { banTargetFromReport, roomFromReport } from "@/lib/report-room"
import { safetyKeys } from "@/lib/query-keys"
import { useInvalidateSafety } from "@/hooks/useInvalidateSafety"
import { BorderBeam } from "@/components/magicui/border-beam"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/ui/hint"
import { Skeleton } from "@/components/ui/skeleton"
import { ListPager } from "@/components/safety/ListPager"
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"
import { cn } from "@/lib/utils"

type Filter = "open" | "reviewing" | "overdue" | "p1"

const PAGE_SIZE = 100

function queryFor(filter: Filter): { status?: ReportStatus; sla_state?: SlaState; priority_max?: number } {
  if (filter === "open") return { status: "open" }
  if (filter === "reviewing") return { status: "reviewing" }
  if (filter === "overdue") return { sla_state: "overdue" }
  return { priority_max: 1 }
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
  const [offset, setOffset] = useState(0)
  const filters = { ...queryFor(filter), limit: PAGE_SIZE, offset }
  const reportsQuery = useQuery({
    queryKey: safetyKeys.reports(filters),
    queryFn: () => getReports(filters),
    refetchInterval: 10_000,
  })

  const rows = reportsQuery.data?.reports ?? []
  const fromList = useMemo(() => {
    if (id) return rows.find((row) => String(row.id) === id) ?? null
    return rows[0] ?? null
  }, [rows, id])
  const reportId = id ? Number(id) : NaN
  const detail = useQuery({
    queryKey: safetyKeys.report(reportId),
    queryFn: () => getReport(reportId),
    enabled: Number.isFinite(reportId),
    placeholderData: fromList ?? undefined,
  })
  const selected = Number.isFinite(reportId) ? (detail.data ?? null) : (rows[0] ?? null)
  const detailMissing =
    Number.isFinite(reportId) &&
    detail.isError &&
    detail.error instanceof ApiError &&
    detail.error.status === 404
  const detailFailed = Number.isFinite(reportId) && detail.isError && !detailMissing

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
        <span className="text-[11px] text-muted-foreground">
          GET safety/reports/ · sla_due_at ASC
          {reportsQuery.data?.total != null ? ` · ${rows.length} of ${reportsQuery.data.total}` : ""}
        </span>
      </div>
      <div className="mb-3.5 flex w-fit border border-border">
        {chips.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setFilter(item.id)
              setOffset(0)
            }}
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
          ) : reportsQuery.isError ? (
            <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
              <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load reports</h3>
              <p className="text-[13px]">
                {reportsQuery.error instanceof ApiError ? reportsQuery.error.error_message : "Request failed."}
              </p>
            </div>
          ) : rows.length === 0 ? (
            <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
              <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">No reports</h3>
              <p className="text-[13px]">Nothing in this filter.</p>
            </div>
          ) : (
            <>
            {rows.map((report) => {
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
                        disabled={resolve.isPending}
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
                        disabled={assign.isPending}
                      >
                        Assign
                      </Button>
                    </Hint>
                  )}
                </button>
              )
            })}
            <ListPager
              offset={offset}
              pageSize={PAGE_SIZE}
              count={rows.length}
              total={reportsQuery.data?.total}
              onOffset={setOffset}
            />
            </>
          )}
        </div>
        {detailMissing ? (
          <aside className="sticky top-0 border border-border bg-card p-3.5">
            <p className="text-[13px] text-muted-foreground">
              Report <span className="mono">{id}</span> was not found.
            </p>
          </aside>
        ) : detailFailed ? (
          <aside className="sticky top-0 border border-border bg-card p-3.5">
            <p className="text-[13px] text-muted-foreground">
              Could not load report <span className="mono">{id}</span>.
            </p>
          </aside>
        ) : Number.isFinite(reportId) && detail.isPending && !selected ? (
          <aside className="sticky top-0 border border-border bg-card p-3.5">
            <Skeleton className="h-64" />
          </aside>
        ) : selected ? (
          <aside className="sticky top-0 border border-border bg-card p-3.5">
            <h3 className="text-[13px] font-semibold capitalize">{selected.category} report</h3>
            <div className="mono mb-3 text-[11px] text-muted-foreground">
              id {selected.id} · sla_state {selected.sla_state ?? "—"}
              {fromList == null && id ? " · not in this filter" : ""}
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
              <div className="text-[13px]">
                {selected.room?.host?.username ? (
                  <span className="mono">{selected.room.host.username}</span>
                ) : (
                  <span className="mono">user {selected.room?.host?.user_id ?? selected.room?.host_id ?? "—"}</span>
                )}
              </div>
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
                    const room = roomFromReport(selected)
                    if (!room || selected.room?.status !== "live") return
                    openWatch(room)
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
                    const room = roomFromReport(selected)
                    if (!room) return
                    openCut(room)
                  }}
                >
                  Cut
                </Button>
              </Hint>
              <Hint content={HINT.cutAndBan} className="flex-1">
                <Button
                  variant="danger"
                  className="w-full"
                  disabled={cutBan.isPending}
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
              {selected.status === "reviewing" ? (
                <Hint content={HINT.resolve} className="flex-1">
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={resolve.isPending}
                    onClick={() => resolve.mutate({ report_id: selected.id, status: "resolved" })}
                  >
                    Resolve
                  </Button>
                </Hint>
              ) : (
                <Hint content={HINT.assign} className="flex-1">
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={assign.isPending}
                    onClick={() => assign.mutate(selected.id)}
                  >
                    Assign me
                  </Button>
                </Hint>
              )}
              <Hint content={HINT.dismiss} className="flex-1">
                <Button
                  variant="ghost"
                  className="w-full"
                  disabled={resolve.isPending}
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
                    const target = banTargetFromReport(selected)
                    if (!target) {
                      toast.error("No person to ban on this report.")
                      return
                    }
                    openBan(target)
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
