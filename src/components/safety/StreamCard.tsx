import { Ban, Eye, Scissors, Users, Video } from "lucide-react"
import { formatDuration, hostLabel, tallyRail } from "@/lib/format"
import { HINT } from "@/lib/hint-copy"
import type { RoomTally, SafetyRoom } from "@/api/types"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/ui/hint"
import { useSafetyActions } from "@/components/safety/SafetyActions"

function tallyChip(tally: RoomTally) {
  if (tally === "flagged") {
    return "bg-tally-flagged text-white"
  }
  if (tally === "watch") {
    return "border border-tally-watch bg-background text-tally-watch"
  }
  return "border border-tally-clean bg-background text-tally-clean"
}

function HostMark({ url, name }: { url: string | null; name: string }) {
  const initial = name.slice(0, 1).toUpperCase()
  if (url) {
    return (
      <img
        src={url}
        alt=""
        className="size-5 shrink-0 border border-border object-cover"
      />
    )
  }
  return (
    <span className="grid size-5 shrink-0 place-items-center border border-border bg-secondary text-[10px] font-semibold">
      {initial}
    </span>
  )
}

export function StreamCard({ room, compact }: { room: SafetyRoom; compact?: boolean }) {
  const { openWatch, openCut, openBanFromRoom } = useSafetyActions()
  const host = hostLabel(room.host_username)
  const pic = room.host.profile_pic_url

  return (
    <article className={`border border-border bg-card ${tallyRail(room.tally)}`}>
      <div className="relative h-28 border-b border-border bg-thumb">
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-muted-foreground/35">
          <Video className="size-8" strokeWidth={1.25} />
        </div>
        <div className="relative z-10 flex items-start justify-between p-2">
          <span className="mono border border-tally-flagged bg-background px-1.5 py-0.5 text-[10px] text-tally-flagged">
            LIVE {formatDuration(room.duration_seconds)}
          </span>
          <span className="mono flex items-center gap-1 border border-border bg-background px-1.5 py-0.5 text-[10px] tabular-nums">
            <Users className="size-3" strokeWidth={1.8} />
            {room.current_viewers}
          </span>
        </div>
        <div className="absolute bottom-2 left-2 z-10 flex flex-wrap gap-1">
          <Hint
            content={
              room.tally === "flagged"
                ? HINT.tallyFlagged
                : room.tally === "watch"
                  ? HINT.tallyWatch
                  : HINT.tallyClean
            }
          >
            <span tabIndex={0} className={`px-1.5 py-0.5 font-mono text-[10px] outline-none ${tallyChip(room.tally)}`}>
              {room.tally}
              {room.tally === "flagged" && room.category ? ` · ${room.category}` : ""}
            </span>
          </Hint>
          {room.open_report_count > 0 ? (
            <span className="border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
              {room.open_report_count} open
            </span>
          ) : null}
          {room.is_featured ? (
            <span className="border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
              featured
            </span>
          ) : null}
        </div>
      </div>
      <div className="p-3">
        <div className="text-[13px] font-semibold leading-snug">{room.title}</div>
        <div className="mt-1.5 mb-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <HostMark url={pic} name={host} />
          <span className="min-w-0 truncate">
            <span className="mono text-foreground">{host}</span>
            {compact ? (
              <>
                {" · "}
                <span className="mono">{room.channel_id}</span>
              </>
            ) : (
              <>
                {" · "}
                {room.category}
              </>
            )}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Hint content={HINT.watch}>
            <Button variant="ghost" className="min-w-0 flex-1" onClick={() => openWatch(room)}>
              <Eye />
              Watch
            </Button>
          </Hint>
          <Hint content={HINT.cut}>
            <Button variant="secondary" className="min-w-0 flex-1" onClick={() => openCut(room)}>
              <Scissors />
              Cut
            </Button>
          </Hint>
          <Hint content={HINT.ban}>
            <Button variant="danger" className="min-w-0 flex-1" onClick={() => openBanFromRoom(room)}>
              <Ban />
              Ban
            </Button>
          </Hint>
        </div>
      </div>
    </article>
  )
}
