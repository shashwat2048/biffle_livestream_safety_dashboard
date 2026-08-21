import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useMutation, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { getUser, liftBan, searchUsers } from "@/api/safety"
import { ApiError } from "@/api/client"
import type { SafetyUserListItem } from "@/api/types"
import { safetyKeys } from "@/lib/query-keys"
import { useInvalidateSafety } from "@/hooks/useInvalidateSafety"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Hint } from "@/components/ui/hint"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListPager } from "@/components/safety/ListPager"
import { ReportSubline } from "@/components/safety/ReportPeople"
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"

const PAGE_SIZE = 100

export function UsersPage() {
  const [params, setParams] = useSearchParams()
  const qParam = params.get("q") ?? ""
  const [q, setQ] = useState(qParam)
  const [offset, setOffset] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const { openBan } = useSafetyActions()
  const invalidate = useInvalidateSafety()

  useEffect(() => {
    setQ(qParam)
    setOffset(0)
  }, [qParam])

  const users = useQuery({
    queryKey: safetyKeys.users(qParam, offset),
    queryFn: () => searchUsers(qParam, PAGE_SIZE, offset),
  })

  const detail = useQuery({
    queryKey: safetyKeys.user(selectedId ?? 0),
    queryFn: () => getUser(selectedId!),
    enabled: selectedId != null,
  })

  const lift = useMutation({
    mutationFn: (ban_id: number) => liftBan(ban_id),
    onSuccess: async () => {
      toast.success("Ban lifted")
      await invalidate()
    },
    onError: (error) => {
      if (error instanceof ApiError && error.error_code === "live_ban_already_lifted") {
        toast.error(error.error_message)
      } else {
        toast.error(error instanceof ApiError ? error.error_message : "Lift failed")
      }
    },
  })

  const submitSearch = (value: string) => {
    setParams(value ? { q: value } : {})
  }

  const roleOf = (user: SafetyUserListItem) => (user.is_host ? "Host" : "Viewer")

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold">Users</h2>
        <span className="text-[11px] text-muted-foreground">
          <span className="hidden min-[700px]:inline">GET safety/users/?q= · lift via ban_id · </span>
          {users.data?.total != null ? `${users.data.users.length} of ${users.data.total}` : ""}
        </span>
      </div>
      <form
        className="mb-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          submitSearch(q.trim())
        }}
      >
        <Hint content={HINT.search} className="min-w-0 flex-1 max-[640px]:max-w-none min-[641px]:max-w-xs">
          <Input
            className="h-8 w-full text-[16px] min-[640px]:text-sm"
            value={q}
            placeholder="uid, username"
            onChange={(e) => setQ(e.target.value)}
          />
        </Hint>
        <Hint content={HINT.search}>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </Hint>
      </form>
      <div className="grid grid-cols-[1fr_320px] items-start gap-2.5 max-[1100px]:grid-cols-1">
        {users.isPending ? (
          <Skeleton className="h-64" />
        ) : users.isError ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
            <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load users</h3>
          </div>
        ) : (users.data?.users ?? []).length === 0 ? (
          <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
            <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">No users</h3>
            <p className="text-[13px]">Search by uid or username.</p>
          </div>
        ) : (
          <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>UID</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(users.data?.users ?? []).map((user) => (
                <TableRow
                  key={user.user_id}
                  className={selectedId === user.user_id ? "bg-secondary" : "cursor-pointer"}
                  onClick={() => setSelectedId(user.user_id)}
                >
                  <TableCell>{user.username ?? "—"}</TableCell>
                  <TableCell className="mono">{user.user_id}</TableCell>
                  <TableCell>{roleOf(user)}</TableCell>
                  <TableCell className="mono">{user.status}</TableCell>
                  <TableCell>
                    <Hint content={HINT.ban}>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          openBan({
                            user_id: user.user_id,
                            creator_id: user.creator_id,
                            username: user.username,
                          })
                        }}
                      >
                        Ban
                      </Button>
                    </Hint>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ListPager
            offset={offset}
            pageSize={PAGE_SIZE}
            count={users.data?.users.length ?? 0}
            total={users.data?.total}
            onOffset={setOffset}
          />
          </>
        )}
        <aside className="border border-border bg-card p-3.5 min-[1100px]:sticky min-[1100px]:top-0">
          {!selectedId ? (
            <p className="text-[13px] text-muted-foreground">Select a user to load bans.</p>
          ) : detail.isPending ? (
            <Skeleton className="h-32" />
          ) : detail.data ? (
            <>
              <h3 className="text-[13px] font-semibold">{detail.data.username ?? detail.data.user_id}</h3>
              <div className="mono mb-1 text-[11px] text-muted-foreground">user_id {detail.data.user_id}</div>
              <div className="mb-3 text-[13px]">{detail.data.is_host ? "Host" : "Viewer"}</div>
              <div className="text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Active bans</div>
              {detail.data.active_bans.length === 0 ? (
                <p className="mt-1 text-[13px] text-muted-foreground">None</p>
              ) : (
                detail.data.active_bans.map((ban) => (
                  <div key={ban.id} className="mt-2 flex items-center justify-between gap-2 border border-border p-2">
                    <span
                      className={`border px-1.5 py-0.5 text-[11px] font-semibold ${
                        ban.is_active ? "border-tally-flagged text-tally-flagged" : "border-tally-clean text-tally-clean"
                      }`}
                    >
                      {ban.scope} · {ban.is_permanent ? "permanent" : "timed"}
                    </span>
                    <Hint content={HINT.lift}>
                      <Button variant="ghost" size="sm" disabled={lift.isPending} onClick={() => lift.mutate(ban.id)}>
                        Lift
                      </Button>
                    </Hint>
                  </div>
                ))
              )}
              <div className="mt-4 text-[10px] tracking-[0.06em] text-muted-foreground uppercase">Recent reports</div>
              {detail.data.recent_reports.length === 0 ? (
                <p className="mt-1 text-[13px] text-muted-foreground">None</p>
              ) : (
                detail.data.recent_reports.map((report) => (
                  <div key={report.id} className="mt-2 border border-border p-2 text-[12px]">
                    <div className="font-semibold capitalize">
                      {report.category} · {report.status}
                    </div>
                    <ReportSubline report={report} />
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {report.assigned_to_username ?? "Unassigned"}
                      {report.target_user_id != null ? (
                        <>
                          {" · target "}
                          {report.target_username ?? <span className="mono">{report.target_user_id}</span>}
                        </>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </>
          ) : (
            <p className="text-[13px] text-tally-flagged">Could not load user.</p>
          )}
        </aside>
      </div>
    </div>
  )
}
