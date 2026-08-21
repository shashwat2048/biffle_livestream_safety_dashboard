import { useQuery } from "@tanstack/react-query"
import { getAudit, getRooms } from "@/api/safety"
import { formatAvgResponse, formatClock, whoLabel } from "@/lib/format"
import { safetyKeys } from "@/lib/query-keys"
import { useSummary } from "@/hooks/useSummary"
import { NumberTicker } from "@/components/magicui/number-ticker"
import { StreamCard } from "@/components/safety/StreamCard"
import { Hint } from "@/components/ui/hint"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { HINT } from "@/lib/hint-copy"

function Stat({
  value,
  label,
  rail,
  text,
  hint,
}: {
  value: number
  label: string
  rail?: "flagged" | "watch" | "clean"
  text?: string
  hint?: string
}) {
  const railClass =
    rail === "flagged"
      ? "border-l-tally-flagged"
      : rail === "watch"
        ? "border-l-tally-watch"
        : rail === "clean"
          ? "border-l-tally-clean"
          : "border-l-border"
  const tile = (
    <div
      tabIndex={hint ? 0 : undefined}
      className={`border border-border border-l-[3px] bg-card px-3.5 py-3 outline-none ${railClass}`}
    >
      <div className="mono text-[22px] font-medium tracking-tight tabular-nums">
        {text ?? <NumberTicker value={value} />}
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">{label}</div>
    </div>
  )
  return hint ? <Hint content={hint}>{tile}</Hint> : tile
}

export function OverviewPage() {
  const summary = useSummary()
  const flagged = useQuery({
    queryKey: safetyKeys.rooms("flagged"),
    queryFn: () => getRooms({ tally: "flagged" }),
    refetchInterval: 15_000,
  })
  const watch = useQuery({
    queryKey: safetyKeys.rooms("watch"),
    queryFn: () => getRooms({ tally: "watch" }),
    refetchInterval: 15_000,
  })
  const audit = useQuery({
    queryKey: safetyKeys.audit(8, 0),
    queryFn: () => getAudit(8, 0),
    refetchInterval: 15_000,
  })

  if (summary.isPending && !summary.data) {
    return (
      <div className="grid grid-cols-2 gap-2 min-[640px]:grid-cols-3 min-[1100px]:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[72px]" />
        ))}
      </div>
    )
  }

  if (!summary.data) {
    return (
      <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
        <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load summary</h3>
        <p className="text-[13px]">Polling will retry. If this stays empty, check the API.</p>
      </div>
    )
  }

  const s = summary.data
  const attention = [...(flagged.data?.rooms ?? []), ...(watch.data?.rooms ?? [])]
  const roomsPending = flagged.isPending || watch.isPending
  const roomsError = flagged.isError || watch.isError

  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-2 min-[640px]:grid-cols-3 min-[1100px]:grid-cols-6">
        <Stat value={s.live_now} label="Live now" />
        <Stat value={s.flagged_streams} label="Flagged" rail="flagged" hint={HINT.tallyFlagged} />
        <Stat value={s.open_reports} label="Open reports" rail="watch" />
        <Stat value={s.mods_online} label="Mods online" rail="clean" hint={HINT.heartbeat} />
        <Stat
          value={s.avg_response_seconds ?? 0}
          label="Avg response"
          text={formatAvgResponse(s.avg_response_seconds)}
        />
        <Stat value={s.concurrent_viewers} label="Concurrent viewers" />
      </div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold">Needs attention</h2>
        <span className="hidden text-[11px] text-muted-foreground min-[700px]:inline">BE tally · flagged first · poll 15s</span>
      </div>
      {roomsPending ? (
        <div className="mb-6 grid grid-cols-1 gap-2.5 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : roomsError ? (
        <div className="mb-6 border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load rooms</h3>
          <p className="text-[13px]">Needs attention failed to load.</p>
        </div>
      ) : attention.length === 0 ? (
        <div className="mb-6 border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Nothing needs attention</h3>
          <p className="text-[13px]">No flagged or watch rooms live right now.</p>
        </div>
      ) : (
        <div className="mb-6 grid grid-cols-1 gap-2.5 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-3">
          {attention.map((room) => (
            <StreamCard key={room.room_id} room={room} />
          ))}
        </div>
      )}
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold">Recent actions</h2>
        <span className="text-[11px] text-muted-foreground">
          <span className="hidden min-[700px]:inline">GET safety/audit/ · </span>
          {audit.data?.total != null ? `${audit.data.actions.length} of ${audit.data.total}` : ""}
        </span>
      </div>
      {audit.isPending ? (
        <Skeleton className="h-40" />
      ) : audit.isError ? (
        <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load audit</h3>
        </div>
      ) : (audit.data?.actions ?? []).length === 0 ? (
        <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">No recent actions</h3>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Time</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(audit.data?.actions ?? []).map((row) => (
              <TableRow key={row.id}>
                <TableCell className="mono">{formatClock(row.created_at)}</TableCell>
                <TableCell>{whoLabel(row.actor_username, row.actor_user_id)}</TableCell>
                <TableCell>{row.action_type}</TableCell>
                <TableCell>
                  {whoLabel(row.target_username, row.target_user_id ?? row.target_creator_id)}
                </TableCell>
                <TableCell>{row.reason || "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
