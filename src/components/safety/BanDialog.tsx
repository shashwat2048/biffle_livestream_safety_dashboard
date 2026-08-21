import { useEffect, useState } from "react"
import { toast } from "sonner"
import { banHost } from "@/api/safety"
import { ApiError } from "@/api/client"
import type { BanScope } from "@/api/types"
import { hostLabel } from "@/lib/format"
import { HINT } from "@/lib/hint-copy"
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

const SCOPES: { id: BanScope; label: string; hint: string }[] = [
  { id: "live_host", label: "Can't go live", hint: HINT.live_host },
  { id: "live_app", label: "All of Live", hint: HINT.live_app },
  { id: "channel", label: "This stream", hint: HINT.channel },
]

const DURATIONS = [
  { label: "24 hours", minutes: 1440 as number | null, hint: HINT.duration24h },
  { label: "7 days", minutes: 10080 as number | null, hint: HINT.duration7d },
  { label: "Permanent", minutes: null as number | null, hint: HINT.permanent },
]

function Chip({
  active,
  children,
  onClick,
  disabled,
  hint,
}: {
  active: boolean
  children: string
  onClick: () => void
  disabled?: boolean
  hint: string
}) {
  return (
    <Hint content={hint}>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`border px-2.5 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
          active ? "border-foreground bg-secondary text-foreground" : "border-border bg-card text-muted-foreground"
        }`}
      >
        {children}
      </button>
    </Hint>
  )
}

export function BanDialog() {
  const { banTarget, closeBan } = useSafetyActions()
  const invalidate = useInvalidateSafety()
  const [reason, setReason] = useState("")
  const [scope, setScope] = useState<BanScope>("live_host")
  const [minutes, setMinutes] = useState<number | null>(1440)
  const [busy, setBusy] = useState(false)
  const channelDisabled = banTarget != null && banTarget.room_id == null

  useEffect(() => {
    if (!banTarget) return
    setReason("")
    setMinutes(1440)
    setBusy(false)
    if (banTarget.creator_id == null && banTarget.room_id != null) {
      setScope("channel")
    } else if (banTarget.creator_id == null) {
      setScope("live_app")
    } else {
      setScope("live_host")
    }
  }, [banTarget])

  const reset = () => {
    setReason("")
    setScope("live_host")
    setMinutes(1440)
    setBusy(false)
  }

  const submit = async () => {
    if (!banTarget) return
    if (!reason.trim()) {
      toast.error("Ban reason required")
      return
    }
    if (scope === "channel" && !banTarget.room_id) {
      toast.error("Channel bans need a room")
      return
    }
    setBusy(true)
    try {
      const useCreator = scope !== "live_app" && banTarget.creator_id != null
      const body = {
        reason: reason.trim(),
        scope,
        force_end: true,
        ...(useCreator ? { creator_id: banTarget.creator_id! } : { user_id: banTarget.user_id }),
        ...(banTarget.room_id != null ? { room_id: banTarget.room_id } : {}),
        ...(minutes == null ? {} : { duration_minutes: minutes }),
      }
      await banHost(body)
      toast.success("Ban issued")
      await invalidate()
      reset()
      closeBan()
    } catch (error) {
      if (error instanceof ApiError) {
        if (
          error.error_code === "live_senior_required"
        ) {
          toast.error("Senior moderator required.")
        } else {
          toast.error(error.error_message)
        }
      } else {
        toast.error("Ban did not complete")
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={Boolean(banTarget)}
      onOpenChange={(open) => {
        if (!open) {
          reset()
          closeBan()
        }
      }}
    >
      <DialogContent>
        {banTarget ? (
          <>
            <DialogHeader>
              <DialogTitle>Ban</DialogTitle>
              <DialogDescription>
                {banTarget.title ? (
                  <>
                    <strong className="text-foreground">{banTarget.title}</strong>
                    {" · "}
                  </>
                ) : null}
                Host <span className="mono">{hostLabel(banTarget.username)}</span>. Mods: 24h or 7d. Permanent
                requires senior (<span className="mono">is_superuser</span>).
              </DialogDescription>
            </DialogHeader>
            <div className="mb-3">
              <Label htmlFor="ban-reason">Reason</Label>
              <Hint content={HINT.banReason}>
                <Input
                  id="ban-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Required"
                />
              </Hint>
            </div>
            <div className="mb-3 flex gap-1.5">
              {SCOPES.map((item) => {
                const disabled = item.id === "channel" && channelDisabled
                return (
                  <Chip
                    key={item.id}
                    active={scope === item.id}
                    disabled={disabled}
                    hint={disabled ? HINT.channelDisabled : item.hint}
                    onClick={() => setScope(item.id)}
                  >
                    {item.label}
                  </Chip>
                )
              })}
            </div>
            <div className="mb-1 flex gap-1.5">
              {DURATIONS.map((item) => (
                <Chip
                  key={item.label}
                  active={minutes === item.minutes}
                  hint={item.hint}
                  onClick={() => setMinutes(item.minutes)}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
            <DialogFooter>
              <Hint content={HINT.banCancel}>
                <Button
                  variant="ghost"
                  onClick={() => {
                    reset()
                    closeBan()
                  }}
                >
                  Cancel
                </Button>
              </Hint>
              <Hint content={HINT.banSubmit}>
                <Button variant="danger" disabled={busy || !reason.trim()} onClick={() => void submit()}>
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
