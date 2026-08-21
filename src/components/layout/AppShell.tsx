import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { useAuthToken } from "@/lib/auth"
import { useHeartbeat } from "@/hooks/useHeartbeat"
import { useSummary } from "@/hooks/useSummary"
import { useCompactShell } from "@/hooks/useMediaQuery"
import { GridPattern } from "@/components/magicui/grid-pattern"
import { Sidebar } from "@/components/layout/Sidebar"
import { Topbar } from "@/components/layout/Topbar"
import { SafetyActionsProvider } from "@/components/safety/SafetyActions"
import { SafetyDialogs } from "@/components/safety/SafetyDialogs"
import { NotStaffPage } from "@/pages/NotStaffPage"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function AppShell() {
  const token = useAuthToken()
  const queryClient = useQueryClient()
  const location = useLocation()
  const compact = useCompactShell()
  const [navOpen, setNavOpen] = useState(false)
  const summary = useSummary(Boolean(token))
  useHeartbeat(Boolean(token) && !summary.staffError && !summary.unauthorized)

  useEffect(() => {
    if (!token) queryClient.clear()
  }, [token, queryClient])

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname, compact])

  useEffect(() => {
    if (!navOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [navOpen])

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (summary.unauthorized) {
    return <Navigate to="/login" replace />
  }

  if (summary.staffError) {
    return <NotStaffPage />
  }

  if (summary.isPending) {
    return (
      <div className="flex min-h-svh">
        <div className="hidden w-[220px] border-r border-border bg-popover p-4 min-[1100px]:block">
          <Skeleton className="mb-4 size-10" />
          <Skeleton className="mb-2 h-4 w-28" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex-1 p-4 min-[1100px]:p-5">
          <Skeleton className="mb-4 h-8 w-48" />
          <div className="grid grid-cols-2 gap-2 min-[640px]:grid-cols-3 min-[1100px]:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <SafetyActionsProvider>
      <div className="relative h-svh overflow-hidden">
        <GridPattern />
        {compact && navOpen ? (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-black/55"
            onClick={() => setNavOpen(false)}
          />
        ) : null}
        {compact ? (
          <div
            className={cn(
              "fixed inset-y-0 left-0 z-50 transition-transform duration-200 ease-out",
              navOpen ? "translate-x-0" : "pointer-events-none -translate-x-full",
            )}
            aria-hidden={!navOpen}
          >
            <Sidebar compact onNavigate={() => setNavOpen(false)} />
          </div>
        ) : null}
        <div className="relative z-10 flex h-svh">
          {compact ? null : <Sidebar />}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
            <Topbar compact={compact} onOpenNav={() => setNavOpen(true)} />
            <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pt-4 pb-[max(3.5rem,env(safe-area-inset-bottom))] min-[640px]:px-5 min-[640px]:pt-5">
              <Outlet />
            </main>
          </div>
        </div>
        <SafetyDialogs />
      </div>
    </SafetyActionsProvider>
  )
}
