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
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"

export function UsersPage() {
  const [params, setParams] = useSearchParams()
  const qParam = params.get("q") ?? ""
  const [q, setQ] = useState(qParam)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const { openBan } = useSafetyActions()
  const invalidate = useInvalidateSafety()

  useEffect(() => {
    setQ(qParam)
  }, [qParam])

  const users = useQuery({
    queryKey: safetyKeys.users(qParam),
    queryFn: () => searchUsers(qParam),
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

  const roleOf = (user: SafetyUserListItem) => {
    if (user.is_staff) return "Staff"
    if (user.creator_id != null) return "Host"
    return "Viewer"
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13px] font-semibold">Users</h2>
        <span className="text-[11px] text-muted-foreground">GET safety/users/?q= · lift via ban_id</span>
      </div>
      <form
        className="mb-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          submitSearch(q.trim())
        }}
      >
        <Hint content={HINT.search}>
          <Input
            className="h-8 max-w-xs"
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
        ) : (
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
        )}
        <aside className="sticky top-0 border border-border bg-card p-3.5">
          {!selectedId ? (
            <p className="text-[13px] text-muted-foreground">Select a user to load bans.</p>
          ) : detail.isPending ? (
            <Skeleton className="h-32" />
          ) : detail.data ? (
            <>
              <h3 className="text-[13px] font-semibold">{detail.data.username ?? detail.data.user_id}</h3>
              <div className="mono mb-3 text-[11px] text-muted-foreground">user_id {detail.data.user_id}</div>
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
                      <Button variant="ghost" size="sm" onClick={() => lift.mutate(ban.id)}>
                        Lift
                      </Button>
                    </Hint>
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
