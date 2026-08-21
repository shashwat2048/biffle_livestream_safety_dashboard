import type { SafetyReport } from "@/api/types"
import { formatClock } from "@/lib/format"

export function ReportSubline({ report }: { report: SafetyReport }) {
  const hostName = report.room?.host?.username
  const place = hostName || report.room?.channel_id || `room ${report.room_id}`
  return (
    <span className="mt-0.5 block text-[11px] leading-snug break-words text-muted-foreground">
      {hostName ? place : <span className="mono">{place}</span>}
      {" · reporter "}
      {report.reporter_username ?? <span className="mono">{report.reporter_user_id}</span>}
      {" · "}
      {formatClock(report.created_at)}
    </span>
  )
}

function PersonBlock({
  label,
  username,
  id,
  empty,
}: {
  label: string
  username: string | null | undefined
  id: number | null | undefined
  empty?: string
}) {
  if (!username && id == null) {
    return (
      <div className="mb-2.5">
        <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">{label}</div>
        <div className="text-[13px] text-muted-foreground">{empty ?? "—"}</div>
      </div>
    )
  }
  return (
    <div className="mb-2.5">
      <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">{label}</div>
      {username ? <div className="text-[13px]">{username}</div> : null}
      {id != null ? <div className="mono text-[11px] text-muted-foreground">{id}</div> : null}
    </div>
  )
}

export function ReportPeople({ report }: { report: SafetyReport }) {
  const closed = report.status === "resolved" || report.status === "dismissed"
  return (
    <>
      <PersonBlock label="Host" username={report.room?.host?.username} id={report.room?.host?.user_id ?? null} />
      <PersonBlock label="Reporter" username={report.reporter_username} id={report.reporter_user_id} />
      {report.target_user_id != null ? (
        <PersonBlock label="Target" username={report.target_username} id={report.target_user_id} />
      ) : null}
      <PersonBlock
        label="Assigned"
        username={report.assigned_to_username}
        id={report.assigned_to_user_id}
        empty="Unassigned"
      />
      {closed ? (
        <PersonBlock label="Resolved by" username={report.resolved_by_username} id={report.resolved_by_user_id} />
      ) : null}
    </>
  )
}
