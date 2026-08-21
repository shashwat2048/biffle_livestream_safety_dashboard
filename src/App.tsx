import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ThemeProvider } from "@/hooks/useTheme"
import { AppShell } from "@/components/layout/AppShell"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { LoginPage } from "@/pages/LoginPage"
import { OverviewPage } from "@/pages/OverviewPage"
import { StreamsPage } from "@/pages/StreamsPage"
import { ReportsPage } from "@/pages/ReportsPage"
import { UsersPage } from "@/pages/UsersPage"
import { KycPage } from "@/pages/KycPage"
import { AuditPage } from "@/pages/AuditPage"
import { HelpPage } from "@/pages/HelpPage"
import { SHOW_KYC } from "@/lib/flags"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5_000,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider delayDuration={300}>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<AppShell />}>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/streams" element={<StreamsPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route path="/reports/:id" element={<ReportsPage />} />
                <Route path="/users" element={<UsersPage />} />
                {SHOW_KYC ? <Route path="/kyc" element={<KycPage />} /> : null}
                <Route path="/audit" element={<AuditPage />} />
                <Route path="/help" element={<HelpPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
