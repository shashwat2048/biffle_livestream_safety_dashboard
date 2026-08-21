import { useState } from "react"
import { toast } from "sonner"
import { forceEnd, retryKick } from "@/api/safety"
import { ApiError } from "@/api/client"
import { hostLabel } from "@/lib/format"
import { useInvalidateSafety } from "@/hooks/useInvalidateSafety"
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

export function CutDialog() {
  const { cutRoom, closeCut } = useSafetyActions()
  const invalidate = useInvalidateSafety()
  const [busy, setBusy] = useState(false)
  const [kickFailed, setKickFailed] = useState(false)

  const onOpenChange = (open: boolean) => {
    if (!open) {
      setKickFailed(false)
      closeCut()
    }
  }

  const cut = async () => {
    if (!cutRoom) return
    setBusy(true)
    try {
      const result = await forceEnd(cutRoom.room_id, `Cut from console · ${cutRoom.channel_id}`)
      if (result.agora_kicked === false) {
        setKickFailed(true)
        await invalidate()
        toast.message("Room ended in Biffle. Agora kick failed — retry kick.")
        return
      }
      toast.success("Stream cut")
      await invalidate()
      setKickFailed(false)
      closeCut()
    } catch (error) {
      const message =
        error instanceof ApiError ? error.error_message : "Cut did not complete. Room may still be live."
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  const retry = async () => {
    if (!cutRoom) return
    setBusy(true)
    try {
      const result = await retryKick(cutRoom.room_id)
      if (result.agora_kicked === false) {
        toast.message("Room ended in Biffle. Agora kick failed — retry kick.")
        return
      }
      toast.success("Agora kick succeeded")
      await invalidate()
      setKickFailed(false)
      closeCut()
    } catch (error) {
      const message =
        error instanceof ApiError ? error.error_message : "Retry kick failed. Publishers may still be in the channel."
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={Boolean(cutRoom)} onOpenChange={onOpenChange}>
      <DialogContent>
        {cutRoom ? (
          kickFailed ? (
            <>
              <DialogHeader>
                <DialogTitle>Room ended in Biffle</DialogTitle>
                <DialogDescription>
                  Agora kick failed — publishers may still be in the channel.{" "}
                  <span className="mono">agora_kicked: false</span>
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="ghost" onClick={() => onOpenChange(false)}>
                  Close
                </Button>
                <Hint content={HINT.retryKick}>
                  <Button onClick={() => void retry()} disabled={busy}>
                    Retry kick
                  </Button>
                </Hint>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Cut this stream?</DialogTitle>
                <DialogDescription>
                  <strong className="text-foreground">{cutRoom.title}</strong>
                  {" · "}
                  <span className="mono">{hostLabel(cutRoom.host_username)}</span>. Room ends in Biffle. If Agora
                  kick fails, Retry kick stays available.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="ghost" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Hint content={HINT.cut}>
                  <Button variant="danger" onClick={() => void cut()} disabled={busy}>
                    Cut stream
                  </Button>
                </Hint>
              </DialogFooter>
            </>
          )
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
