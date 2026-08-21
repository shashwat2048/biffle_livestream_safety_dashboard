import { useEffect, useRef, useState } from "react"
import AgoraRTC from "agora-rtc-sdk-ng"
import type { IAgoraRTCClient } from "agora-rtc-sdk-ng"
import { getWatchToken } from "@/api/safety"
import { ApiError } from "@/api/client"
import { hostLabel } from "@/lib/format"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/ui/hint"
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"

AgoraRTC.setLogLevel(4)

export function WatchDialog() {
  const { watchRoom, closeWatch, openCut, openBanFromRoom } = useSafetyActions()
  const frameRef = useRef<HTMLDivElement>(null)
  const clientRef = useRef<IAgoraRTCClient | null>(null)
  const [status, setStatus] = useState("Connecting…")
  const [ended, setEnded] = useState(false)

  useEffect(() => {
    if (!watchRoom) return
    let cancelled = false
    const room = watchRoom
    setEnded(false)
    setStatus("Connecting…")

    const run = async () => {
      try {
        const token = await getWatchToken(room.room_id)
        if (cancelled) return
        const appId = import.meta.env.VITE_AGORA_APP_ID?.trim()
        if (!appId) {
          setStatus("Agora subscriber · App ID not set · empty video is expected")
          return
        }
        const client = AgoraRTC.createClient({ mode: "live", codec: "vp8" })
        clientRef.current = client
        await client.setClientRole("audience")
        client.on("user-published", async (user, mediaType) => {
          await client.subscribe(user, mediaType)
          if (mediaType === "video" && frameRef.current) {
            user.videoTrack?.play(frameRef.current)
            setEnded(false)
            setStatus("")
          }
          if (mediaType === "audio") user.audioTrack?.play()
        })
        client.on("user-unpublished", (_user, mediaType) => {
          if (mediaType === "video") {
            setStatus("No video · audio may still be on")
          }
        })
        client.on("user-left", () => {
          if (client.remoteUsers.length === 0) {
            setEnded(true)
            setStatus("Stream ended")
          }
        })
        await client.join(appId, token.channel_id, token.rtc_token, token.uid)
        if (!cancelled) {
          setStatus("Agora subscriber · no publisher")
        }
      } catch (error) {
        if (cancelled) return
        if (error instanceof ApiError && error.error_code === "live_room_not_active") {
          setEnded(true)
          setStatus("Stream ended")
          return
        }
        setStatus("Cannot attach to channel")
      }
    }

    void run()

    return () => {
      cancelled = true
      const client = clientRef.current
      clientRef.current = null
      if (client) {
        client.removeAllListeners()
        void client.leave()
      }
    }
  }, [watchRoom])

  return (
    <Dialog open={Boolean(watchRoom)} onOpenChange={(open) => !open && closeWatch()}>
      <DialogContent wide>
        {watchRoom ? (
          <>
            <DialogHeader>
              <DialogTitle className="break-all">
                Watch · <span className="mono">{watchRoom.channel_id}</span>
              </DialogTitle>
              <DialogDescription>
                Subscriber token only. Empty video is expected on seed rooms (no Agora publisher).
                Cut stays available. Host <span className="mono">{hostLabel(watchRoom.host_username)}</span>.
              </DialogDescription>
            </DialogHeader>
            <div
              ref={frameRef}
              className="relative mb-3 grid h-[min(360px,42dvh)] place-items-center border border-border bg-black text-xs text-muted-foreground min-[640px]:h-[360px]"
            >
              {ended ? "Stream ended" : status}
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={closeWatch}>
                Close
              </Button>
              <Hint content={HINT.cut}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    const room = watchRoom
                    closeWatch()
                    openCut(room)
                  }}
                >
                  Cut
                </Button>
              </Hint>
              <Hint content={HINT.ban}>
                <Button
                  variant="danger"
                  onClick={() => {
                    const room = watchRoom
                    closeWatch()
                    openBanFromRoom(room)
                  }}
                >
                  Ban
                </Button>
              </Hint>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
