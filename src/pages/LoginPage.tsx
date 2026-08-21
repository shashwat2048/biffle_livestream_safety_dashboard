import { useState, type FormEvent } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { sendOtp, verifyOtp } from "@/api/auth"
import { ApiError } from "@/api/client"
import { getSummary } from "@/api/safety"
import { getToken, setSession, clearSession, maskPhone } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { CountrySelect } from "@/components/ui/country-select"
import { OtpInput } from "@/components/ui/otp-input"
import { GridPattern } from "@/components/magicui/grid-pattern"
import { DEFAULT_DIAL_ISO, toE164 } from "@/lib/countries"

function authMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "Sign-in failed. Try again."
  if (error.error_code === "invalid_phone_number") return "Enter a valid E.164 number, like +911000000085."
  if (error.error_code === "user_not_found") {
    return "Ask an admin to create this number as a user and set is_staff."
  }
  if (error.error_code === "invalid_otp") return "Wrong or expired code."
  return error.error_message
}

export function LoginPage() {
  const navigate = useNavigate()
  const existing = getToken()
  const [iso, setIso] = useState(DEFAULT_DIAL_ISO)
  const [national, setNational] = useState("")
  const [otp, setOtp] = useState("")
  const [step, setStep] = useState<"phone" | "otp">("phone")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (existing) {
    return <Navigate to="/" replace />
  }

  const phone = toE164(iso, national)

  const requestCode = async (event?: FormEvent) => {
    event?.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await sendOtp(phone.trim())
      setStep("otp")
    } catch (err) {
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const verify = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const data = await verifyOtp(phone.trim(), otp.trim())
      setSession(data.token, phone.trim())
      try {
        await getSummary()
        navigate("/", { replace: true })
      } catch (err) {
        if (err instanceof ApiError && err.error_code === "live_staff_required") {
          navigate("/", { replace: true })
          return
        }
        if (err instanceof ApiError && err.status === 401) {
          clearSession()
          setError("Session rejected. Sign in again.")
          return
        }
        throw err
      }
    } catch (err) {
      clearSession()
      setError(authMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative grid min-h-svh place-items-center p-4 min-[640px]:p-6">
      <GridPattern />
      <div className="relative z-10 w-full max-w-[400px] border border-border bg-popover">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4 min-[640px]:px-6">
          <img
            src="/biffle-logo.png"
            alt="Biffle"
            className="size-10 shrink-0 border border-border object-cover"
          />
          <div>
            <div className="text-[13px] font-semibold tracking-tight">Biffle Live</div>
            <div className="text-[11px] text-muted-foreground">Trust &amp; Safety</div>
          </div>
        </div>

        <div className="px-5 py-5 min-[640px]:px-6">
          {step === "phone" ? (
            <>
              <h1 className="text-lg font-semibold tracking-tight">Sign in</h1>
              <p className="mt-1 mb-5 text-[13px] text-muted-foreground">
                Same phone login as the app. Staff accounts only.
              </p>
              <form onSubmit={(e) => void requestCode(e)}>
                <div className="mb-3.5">
                  <Label htmlFor="phone">Phone</Label>
                  <div className="flex border border-input bg-card focus-within:border-ring">
                    <CountrySelect value={iso} onChange={setIso} embedded />
                    <input
                      id="phone"
                      className="mono h-10 min-w-0 flex-1 bg-transparent px-3 text-base text-foreground outline-none placeholder:text-muted-foreground min-[640px]:text-sm"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="10-digit number"
                      maxLength={10}
                      value={national}
                      onChange={(e) => setNational(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    />
                  </div>
                </div>
                <Button type="submit" size="full" disabled={busy || national.length < 10}>
                  {busy ? "Sending…" : "Send code"}
                </Button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-lg font-semibold tracking-tight">Enter code</h1>
              <p className="mt-1 mb-5 text-[13px] text-muted-foreground">
                Sent to <span className="mono text-foreground">{maskPhone(phone)}</span>
                {" · "}
                <button
                  type="button"
                  className="font-medium text-foreground underline-offset-2 hover:underline"
                  onClick={() => {
                    setStep("phone")
                    setOtp("")
                    setError(null)
                  }}
                >
                  Change
                </button>
              </p>
              <form onSubmit={(e) => void verify(e)}>
                <div className="mb-3.5">
                  <Label htmlFor="otp">6-digit code</Label>
                  <OtpInput value={otp} onChange={setOtp} disabled={busy} />
                </div>
                <Button type="submit" size="full" disabled={busy || otp.length !== 6}>
                  {busy ? "Verifying…" : "Verify"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="full"
                  className="mt-2"
                  disabled={busy}
                  onClick={() => void requestCode()}
                >
                  Resend code
                </Button>
              </form>
            </>
          )}
          {error ? (
            <p className="mt-3 border border-tally-flagged bg-tally-flagged-dim px-2.5 py-2 text-[13px] text-tally-flagged">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}
