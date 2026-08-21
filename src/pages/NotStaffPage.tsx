import { useNavigate } from "react-router-dom"
import { clearSession } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { GridPattern } from "@/components/magicui/grid-pattern"

export function NotStaffPage() {
  const navigate = useNavigate()

  return (
    <div className="relative grid min-h-svh place-items-center p-4 min-[640px]:p-6">
      <GridPattern />
      <div className="relative z-10 w-full max-w-[380px] border border-border bg-popover p-7">
        <div className="mb-2 text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Access</div>
        <h1 className="mb-1.5 text-lg font-semibold tracking-tight">This account is not staff</h1>
        <p className="mb-5 text-[13px] text-muted-foreground">
          The number signed in, but <span className="mono">is_staff</span> is false. Ask an admin to grant access.
          Streams are not shown.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            clearSession()
            navigate("/login", { replace: true })
          }}
        >
          Back to login
        </Button>
      </div>
    </div>
  )
}
