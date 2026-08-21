import { Navigate, Outlet } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import { useAuthToken } from "@/lib/auth"
import { useHeartbeat } from "@/hooks/useHeartbeat"
import { useSummary } from "@/hooks/useSummary"
import { GridPattern } from "@/components/magicui/grid-pattern"
import { Sidebar } from "@/components/layout/Sidebar"
import { Topbar } from "@/components/layout/Topbar"
import { SafetyActionsProvider } from "@/components/safety/SafetyActions"
import { SafetyDialogs } from "@/components/safety/SafetyDialogs"
import { NotStaffPage } from "@/pages/NotStaffPage"
import { Skeleton } from "@/components/ui/skeleton"

export function AppShell() {
  const token = useAuthToken()
  const queryClient = useQueryClient()
  const summary = useSummary(Boolean(token))
  useHeartbeat(Boolean(token) && !summary.staffError && !summary.unauthorized)

  useEffect(() => {
    if (!token) queryClient.clear()
  }, [token, queryClient])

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
        <div className="w-[220px] border-r border-border bg-popover p-4">
          <Skeleton className="mb-4 size-10" />
          <Skeleton className="mb-2 h-4 w-28" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex-1 p-5">
          <Skeleton className="mb-4 h-8 w-48" />
          <div className="grid grid-cols-6 gap-2">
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
        <div className="relative z-10 grid h-svh grid-cols-[220px_1fr]">
          <Sidebar />
          <div className="flex min-h-0 min-w-0 flex-col bg-background">
            <Topbar />
            <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-14">
              <Outlet />
            </main>
          </div>
        </div>
        <SafetyDialogs />
      </div>
    </SafetyActionsProvider>
  )
}
