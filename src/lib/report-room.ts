import type { SafetyReport, SafetyRoom } from "@/api/types"
import type { BanTarget } from "@/components/safety/SafetyActions"

/** Map a report's nested room onto SafetyRoom for Watch/Cut. Host is the room host, never the report target. */
export function roomFromReport(report: SafetyReport): SafetyRoom | null {
  const room = report.room
  if (!room) return null
  const host = room.host
  const hostId = host?.user_id ?? room.host_id
  const creatorId = host?.creator_id ?? room.host_id
  return {
    room_id: room.id,
    channel_id: room.channel_id,
    title: room.title,
    category: report.category,
    status: "live",
    is_featured: false,
    current_viewers: 0,
    peak_viewers: 0,
    started_at: null,
    scheduled_at: null,
    host: {
      creator_id: creatorId,
      user_id: hostId,
      username: host?.username ?? null,
      profile_pic_url: null,
      go_live_topic: "",
    },
    duration_seconds: 0,
    tally: report.priority <= 1 ? "flagged" : "watch",
    open_report_count: 1,
    auto_flag: null,
    host_user_id: hostId,
    host_username: host?.username ?? null,
  }
}

export function banTargetFromReport(report: SafetyReport): BanTarget | null {
  if (report.target_type === "viewer") {
    if (report.target_user_id == null) return null
    return {
      user_id: report.target_user_id,
      creator_id: null,
      username: null,
      room_id: report.room_id,
      title: report.room?.title,
    }
  }
  const host = report.room?.host
  const userId = host?.user_id ?? report.target_user_id ?? null
  const creatorId = host?.creator_id ?? report.room?.host_id ?? null
  if (userId == null && creatorId == null) return null
  return {
    user_id: userId,
    creator_id: creatorId,
    username: host?.username ?? null,
    room_id: report.room_id,
    title: report.room?.title,
  }
}
