import type { SafetyReport, SafetyRoom } from "@/api/types"
import type { BanTarget } from "@/components/safety/SafetyActions"

/** Map a report's nested room onto SafetyRoom for Watch/Cut. Host is the room host, never the report target. */
export function roomFromReport(report: SafetyReport): SafetyRoom | null {
  const room = report.room
  if (!room) return null
  const hostId = room.host_id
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
      creator_id: hostId,
      user_id: hostId,
      username: null,
      profile_pic_url: null,
      go_live_topic: "",
    },
    duration_seconds: 0,
    tally: report.priority <= 1 ? "flagged" : "watch",
    open_report_count: 1,
    auto_flag: null,
    host_user_id: hostId,
    host_username: null,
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
  const hostId = report.room?.host_id ?? report.target_user_id
  if (hostId == null) return null
  return {
    user_id: report.target_user_id ?? hostId,
    creator_id: hostId,
    username: null,
    room_id: report.room_id,
    title: report.room?.title,
  }
}
