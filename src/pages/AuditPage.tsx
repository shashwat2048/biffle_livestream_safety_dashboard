import { useQuery } from "@tanstack/react-query"
import { getAudit } from "@/api/safety"
import { formatClock } from "@/lib/format"
import { safetyKeys } from "@/lib/query-keys"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export function AuditPage() {
  const audit = useQuery({
    queryKey: safetyKeys.audit(50, 0),
    queryFn: () => getAudit(50, 0),
    refetchInterval: 30_000,
  })

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold">Audit</h2>
        <span className="text-[11px] text-muted-foreground">GET safety/audit/ · append-only</span>
      </div>
      {audit.isPending ? (
        <Skeleton className="h-64" />
      ) : audit.isError ? (
        <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load audit</h3>
        </div>
      ) : (audit.data?.actions ?? []).length === 0 ? (
        <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">No audit rows</h3>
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
              <TableHead>Ids</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(audit.data?.actions ?? []).map((row) => (
              <TableRow key={row.id}>
                <TableCell className="mono">{formatClock(row.created_at)}</TableCell>
                <TableCell className="mono">{row.actor_user_id}</TableCell>
                <TableCell>{row.action_type}</TableCell>
                <TableCell className="mono">
                  {row.target_user_id ?? row.target_creator_id ?? row.room_id ?? "—"}
                </TableCell>
                <TableCell>{row.reason || "—"}</TableCell>
                <TableCell className="mono text-[11px] text-muted-foreground">
                  {[
                    row.room_id != null ? `room ${row.room_id}` : null,
                    row.report_id != null ? `report ${row.report_id}` : null,
                    row.ban_id != null ? `ban ${row.ban_id}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
