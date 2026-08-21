/** Types generated from live JSON at https://dev.biffle.ai/api/v1 on 2026-08-22. */

export type ApiSuccess<T> = {
  success: true
  data: T
  success_message: string | null
  organisation_id: string
  message?: string
  token?: string
}

export type ApiFailure = {
  success: false
  data: null
  error_message: string
  error_code: string
  organisation_id: string
}

export type ApiEnvelope<T> = ApiSuccess<T> | ApiFailure

export type VerifyOtpData = {
  token: string
}

export type SafetyMe = {
  user_id: number
  username: string | null
  is_staff: boolean
  is_senior: boolean
}

export type SafetySummary = {
  live_now: number
  flagged_streams: number
  open_reports: number
  avg_response_seconds: number | null
  concurrent_viewers: number
  mods_online: number
  is_staff: boolean
  is_senior: boolean
}

export type RoomTally = "flagged" | "watch" | "clean"

export type RoomHost = {
  creator_id: number
  user_id: number
  username: string | null
  profile_pic_url: string | null
  go_live_topic: string
}

export type SafetyRoom = {
  room_id: number
  channel_id: string
  title: string
  category: string
  status: "live"
  is_featured: boolean
  current_viewers: number
  peak_viewers: number
  started_at: string | null
  scheduled_at: string | null
  host: RoomHost
  duration_seconds: number
  tally: RoomTally
  open_report_count: number
  auto_flag: null
  host_user_id: number
  host_username: string | null
}

export type RoomsListData = {
  rooms: SafetyRoom[]
  limit: number
  offset: number
  total: number
}

export type ReportCategory =
  | "nudity"
  | "harassment"
  | "hate"
  | "violence"
  | "underage"
  | "csam"
  | "scam"
  | "other"

export type ReportSource = "user" | "auto_flag" | "csam_pipeline"

export type ReportTargetType = "stream" | "host" | "viewer"

export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed"

export type SlaState = "overdue" | "ok"

export type ReportRoomHost = {
  creator_id: number
  user_id: number
  username: string | null
}

export type ReportRoom = {
  id: number
  title: string
  status: string
  channel_id: string
  host_id: number
  host: ReportRoomHost | null
}

export type SafetyReport = {
  id: number
  room_id: number
  reporter_user_id: number
  reporter_username: string | null
  target_type: ReportTargetType
  target_user_id: number | null
  target_username: string | null
  reason: string
  category: ReportCategory
  source: ReportSource
  priority: number
  sla_due_at: string | null
  assigned_to_user_id: number | null
  assigned_to_username: string | null
  first_action_at: string | null
  status: ReportStatus
  resolved_by_user_id: number | null
  resolved_by_username: string | null
  resolved_at: string | null
  resolution_note: string
  created_at: string
  room: ReportRoom | null
  sla_remaining_seconds?: number | null
  sla_state?: SlaState | null
}

export type ReportsListData = {
  reports: SafetyReport[]
  limit: number
  offset: number
  total: number
  status: ReportStatus | null
  category: ReportCategory | null
  priority: number | null
  priority_max: number | null
  sla_state: SlaState | null
  id: number | null
}

export type UserStatus = "live" | "online" | "offline"

export type SafetyUserListItem = {
  user_id: number
  username: string | null
  is_staff: boolean
  is_host: boolean
  creator_id: number | null
  status: UserStatus
}

export type UsersListData = {
  users: SafetyUserListItem[]
  limit: number
  offset: number
  total: number
}

export type BanScope = "live_host" | "live_app" | "channel"

export type SafetyBan = {
  id: number
  user_id: number
  creator_id: number | null
  room_id: number | null
  scope: BanScope
  reason: string
  category: string | null
  starts_at: string
  expires_at: string | null
  created_by_user_id: number
  lifted_at: string | null
  lifted_by_user_id: number | null
  is_permanent: boolean
  is_active: boolean
}

export type SafetyUserDetail = SafetyUserListItem & {
  active_bans: SafetyBan[]
  recent_reports: SafetyReport[]
}

export type AuditAction = {
  id: number
  actor_user_id: number
  actor_username: string | null
  action_type: string
  target_user_id: number | null
  target_creator_id: number | null
  target_username: string | null
  room_id: number | null
  report_id: number | null
  ban_id: number | null
  reason: string
  payload: Record<string, unknown>
  created_at: string
}

export type AuditListData = {
  actions: AuditAction[]
  limit: number
  offset: number
  total: number
}

export type HeartbeatData = {
  ok: boolean
  ttl_seconds: number
  mods_online: number
}

export type WatchTokenData = {
  room_id: number
  channel_id: string
  uid: number
  role: "subscriber"
  rtc_token: string
  rtm_token: string
  token_ttl_seconds: number
  is_host: false
  is_staff: true
  joined: false
  current_viewers: number
  peak_viewers: number
}

export type ForceEndData = {
  room_id: number
  status: string
  agora_kicked: boolean
  agora_error_code: string | null
}

export type ForceEndAllRoom = {
  room_id: number
  status: string
  agora_kicked: boolean
}

export type ForceEndAllData = {
  ended_count: number
  rooms: ForceEndAllRoom[]
}

export type BanResultData = {
  ban: SafetyBan
}

export type LiftBanData = {
  ban: SafetyBan
  restored_host: boolean
}

export type RoomsQuery = {
  tally?: RoomTally
  limit?: number
  offset?: number
}

export type ReportsQuery = {
  status?: ReportStatus
  category?: ReportCategory
  priority?: number
  priority_max?: number
  sla_state?: SlaState
  assigned_to?: number
  id?: number
  limit?: number
  offset?: number
}

export type BanBody = {
  creator_id?: number
  user_id?: number
  scope?: BanScope
  duration_minutes?: number
  reason: string
  category?: string
  room_id?: number
  force_end?: boolean
}
