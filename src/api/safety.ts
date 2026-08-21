import { apiRequest } from "@/api/client"
import { getToken } from "@/lib/auth"
import type {
  AuditListData,
  BanBody,
  BanResultData,
  ForceEndAllData,
  ForceEndData,
  HeartbeatData,
  LiftBanData,
  ReportsListData,
  ReportsQuery,
  RoomsListData,
  RoomsQuery,
  SafetyMe,
  SafetyReport,
  SafetySummary,
  SafetyUserDetail,
  UsersListData,
  WatchTokenData,
} from "@/api/types"

const SAFETY = "/live_manager/safety"

function authed<T>(path: string, init?: { method?: string; body?: unknown }) {
  const token = getToken()
  return apiRequest<T>(path, { ...init, token })
}

function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue
    search.set(key, String(value))
  }
  const qs = search.toString()
  return qs ? `?${qs}` : ""
}

export function getSummary() {
  return authed<SafetySummary>(`${SAFETY}/summary/`)
}

export function getMe() {
  return authed<SafetyMe>(`${SAFETY}/me/`)
}

export function getRooms(query: RoomsQuery = {}) {
  return authed<RoomsListData>(
    `${SAFETY}/rooms/${queryString({
      tally: query.tally,
      limit: query.limit ?? 100,
      offset: query.offset,
    })}`,
  )
}

export function getWatchToken(room_id: number) {
  return authed<WatchTokenData>(`${SAFETY}/rooms/watch-token/`, {
    method: "POST",
    body: { room_id },
  })
}

export function forceEnd(room_id: number, reason?: string) {
  return authed<ForceEndData>(`${SAFETY}/force-end/`, {
    method: "POST",
    body: reason ? { room_id, reason } : { room_id },
  })
}

export function retryKick(room_id: number) {
  return authed<ForceEndData>(`${SAFETY}/force-end/retry-kick/`, {
    method: "POST",
    body: { room_id },
  })
}

export function forceEndAll(reason: string) {
  return authed<ForceEndAllData>(`${SAFETY}/force-end-all/`, {
    method: "POST",
    body: { reason },
  })
}

export function getReports(query: ReportsQuery = {}) {
  return authed<ReportsListData>(
    `${SAFETY}/reports/${queryString({
      status: query.status,
      category: query.category,
      priority: query.priority,
      priority_max: query.priority_max,
      sla_state: query.sla_state,
      assigned_to: query.assigned_to,
      id: query.id,
      limit: query.limit ?? 100,
      offset: query.offset,
    })}`,
  )
}

export function getReport(report_id: number) {
  return authed<SafetyReport>(`${SAFETY}/report/${queryString({ report_id })}`)
}

export function assignReport(report_id: number, assigned_to_user_id?: number) {
  return authed<SafetyReport>(`${SAFETY}/reports/assign/`, {
    method: "POST",
    body: assigned_to_user_id
      ? { report_id, assigned_to_user_id }
      : { report_id },
  })
}

export function resolveReport(
  report_id: number,
  status: "reviewing" | "resolved" | "dismissed",
  resolution_note?: string,
) {
  return authed<SafetyReport>(`${SAFETY}/reports/resolve/`, {
    method: "POST",
    body: resolution_note
      ? { report_id, status, resolution_note }
      : { report_id, status },
  })
}

export function cutAndBan(
  report_id: number,
  body: { reason: string; duration_minutes?: number; scope?: string },
) {
  return authed<ForceEndData>(`${SAFETY}/reports/cut-and-ban/`, {
    method: "POST",
    body: {
      report_id,
      reason: body.reason,
      ...(body.duration_minutes != null ? { duration_minutes: body.duration_minutes } : {}),
      ...(body.scope ? { scope: body.scope } : {}),
    },
  })
}

export function banHost(body: BanBody) {
  return authed<BanResultData>(`${SAFETY}/host/ban/`, {
    method: "POST",
    body,
  })
}

export function liftBan(ban_id: number) {
  return authed<LiftBanData>(`${SAFETY}/bans/lift/`, {
    method: "POST",
    body: { ban_id },
  })
}

export function searchUsers(q: string, limit?: number, offset?: number) {
  return authed<UsersListData>(`${SAFETY}/users/${queryString({ q, limit, offset })}`)
}

export function getUser(user_id: number) {
  return authed<SafetyUserDetail>(`${SAFETY}/user/${queryString({ user_id })}`)
}

export function getAudit(limit?: number, offset?: number) {
  return authed<AuditListData>(`${SAFETY}/audit/${queryString({ limit, offset })}`)
}

export function postHeartbeat() {
  return authed<HeartbeatData>(`${SAFETY}/heartbeat/`, {
    method: "POST",
    body: {},
  })
}
