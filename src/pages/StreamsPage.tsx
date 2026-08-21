import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { getRooms } from "@/api/safety"
import type { RoomTally } from "@/api/types"
import { safetyKeys } from "@/lib/query-keys"
import { StreamCard } from "@/components/safety/StreamCard"
import { ListPager } from "@/components/safety/ListPager"
import { Skeleton } from "@/components/ui/skeleton"
import { Hint } from "@/components/ui/hint"
import { HINT } from "@/lib/hint-copy"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 100

const TALLIES: { id: "all" | RoomTally; label: string; hint: string }[] = [
  { id: "all", label: "All", hint: HINT.tallyAll },
  { id: "flagged", label: "Flagged", hint: HINT.tallyFlagged },
  { id: "watch", label: "Watch", hint: HINT.tallyWatch },
  { id: "clean", label: "Clean", hint: HINT.tallyClean },
]

export function StreamsPage() {
  const [tally, setTally] = useState<"all" | RoomTally>("all")
  const [offset, setOffset] = useState(0)
  const rooms = useQuery({
    queryKey: safetyKeys.rooms(tally, offset),
    queryFn: () => getRooms(tally === "all" ? { offset, limit: PAGE_SIZE } : { tally, offset, limit: PAGE_SIZE }),
    refetchInterval: 15_000,
  })

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold">Live streams</h2>
        <span className="text-[11px] text-muted-foreground">
          <span className="hidden min-[700px]:inline">GET safety/rooms/?tally= · </span>
          {rooms.data?.total != null ? `${rooms.data.rooms.length} of ${rooms.data.total}` : ""}
        </span>
      </div>
      <div className="mb-3.5 flex w-fit max-w-full overflow-x-auto border border-border">
        {TALLIES.map((item, index) => (
          <Hint key={item.id} content={item.hint}>
            <button
              type="button"
              onClick={() => {
                setTally(item.id)
                setOffset(0)
              }}
              className={cn(
                "shrink-0 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground",
                index < TALLIES.length - 1 && "border-r border-border",
                tally === item.id && "bg-secondary text-foreground",
              )}
            >
              {item.label}
            </button>
          </Hint>
        ))}
      </div>
      {rooms.isPending ? (
        <div className="grid grid-cols-1 gap-2.5 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : rooms.isError ? (
        <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">Could not load rooms</h3>
          <p className="text-[13px]">Polling will retry.</p>
        </div>
      ) : (rooms.data?.rooms ?? []).length === 0 ? (
        <div className="border border-dashed border-border bg-card px-5 py-12 text-center text-muted-foreground">
          <h3 className="mb-1.5 text-[14px] font-semibold text-foreground">No live rooms</h3>
          <p className="text-[13px]">If this is empty, the seed command has not been run on dev.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-2.5 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-3">
            {rooms.data?.rooms.map((room) => (
              <StreamCard key={room.room_id} room={room} compact />
            ))}
          </div>
          <ListPager
            offset={offset}
            pageSize={PAGE_SIZE}
            count={rooms.data?.rooms.length ?? 0}
            total={rooms.data?.total}
            onOffset={setOffset}
          />
        </>
      )}
    </div>
  )
}
