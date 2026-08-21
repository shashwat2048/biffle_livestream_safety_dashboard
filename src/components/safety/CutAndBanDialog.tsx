import { useEffect, useState } from "react"
import { toast } from "sonner"
import { cutAndBan } from "@/api/safety"
import { ApiError } from "@/api/client"
import type { SafetyReport } from "@/api/types"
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
import { HINT } from "@/lib/hint-copy"

export function CutAndBanDialog({
  report,
  onClose,
}: {
  report: SafetyReport | null
  onClose: () => void
}) {
  const invalidate = useInvalidateSafety()
  const [reason, setReason] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!report) return
    setReason("")
    setBusy(false)
  }, [report])

  const submit = async () => {
    if (!report) return
    const trimmed = reason.trim()
    if (!trimmed) {
      toast.error("Ban reason required")
      return
    }
    setBusy(true)
    try {
      const result = await cutAndBan(report.id, { reason: trimmed })
      if (result.agora_kicked === false) {
        toast.message("Room ended in Biffle. Agora kick failed — retry kick.")
      } else {
        toast.success("Cut & ban complete")
      }
      await invalidate()
      onClose()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.error_message : "Cut & ban failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={Boolean(report)}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent>
        {report ? (
          <>
            <DialogHeader>
              <DialogTitle>Cut &amp; ban?</DialogTitle>
              <DialogDescription>
                Ends the stream and bans the host. Reason is required.
              </DialogDescription>
            </DialogHeader>
            <div className="mb-3">
              <Label htmlFor="cut-ban-reason">Reason</Label>
              <Hint content={HINT.banReason}>
                <Input
                  id="cut-ban-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Required"
                />
              </Hint>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Hint content={HINT.cutAndBan}>
                <Button variant="danger" disabled={busy || !reason.trim()} onClick={() => void submit()}>
                  Cut &amp; ban
                </Button>
              </Hint>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
