import { useState } from "react"
import { toast } from "sonner"
import { forceEndAll } from "@/api/safety"
import { ApiError } from "@/api/client"
import { useSummary } from "@/hooks/useSummary"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Hint } from "@/components/ui/hint"
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"

export function StopAllDialog() {
  const { stopAllOpen, closeStopAll } = useSafetyActions()
  const { data } = useSummary(stopAllOpen)
  const invalidate = useInvalidateSafety()
  const [typed, setTyped] = useState("")
  const [busy, setBusy] = useState(false)
  const liveNow = data?.live_now
  const matches = liveNow !== undefined && typed === String(liveNow)

  const close = () => {
    setTyped("")
    setBusy(false)
    closeStopAll()
  }

  const submit = async () => {
    if (!matches) return
    setBusy(true)
    try {
      const result = await forceEndAll("Stop all from Trust & Safety console")
      const kickFailed = result.rooms.filter((room) => room.agora_kicked === false).length
      if (kickFailed > 0) {
        toast.message(
          `Ended ${result.ended_count} stream${result.ended_count === 1 ? "" : "s"}. Agora kick failed on ${kickFailed}.`,
        )
      } else {
        toast.success(`Ended ${result.ended_count} stream${result.ended_count === 1 ? "" : "s"}`)
      }
      await invalidate()
      close()
    } catch (error) {
      if (error instanceof ApiError && error.error_code === "live_senior_required") {
        toast.error("Senior moderator required.")
      } else if (error instanceof ApiError) {
        toast.error(error.error_message)
      } else {
        toast.error("Stop all did not complete")
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={stopAllOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Stop all live streams?</DialogTitle>
          <DialogDescription>
            Senior only. Type the live count from summary to confirm. Current{" "}
            <span className="mono">live_now</span> is{" "}
            <strong className="text-foreground">{liveNow ?? "—"}</strong>.
          </DialogDescription>
        </DialogHeader>
        <div>
          <Label htmlFor="stop-all-confirm">Type {liveNow ?? "live_now"}</Label>
          <Input
            id="stop-all-confirm"
            className="mono"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={liveNow !== undefined ? String(liveNow) : ""}
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Hint content={HINT.stopAll} className="inline-flex">
            <Button variant="danger" disabled={!matches || busy} onClick={() => void submit()}>
              Stop all
            </Button>
          </Hint>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
