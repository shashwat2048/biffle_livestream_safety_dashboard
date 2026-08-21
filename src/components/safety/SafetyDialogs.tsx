import { lazy, Suspense } from "react"
import { BanDialog } from "@/components/safety/BanDialog"
import { CutDialog } from "@/components/safety/CutDialog"
import { StopAllDialog } from "@/components/safety/StopAllDialog"

const WatchDialog = lazy(async () => {
  const mod = await import("@/components/safety/WatchDialog")
  return { default: mod.WatchDialog }
})

export function SafetyDialogs() {
  return (
    <>
      <Suspense fallback={null}>
        <WatchDialog />
      </Suspense>
      <CutDialog />
      <BanDialog />
      <StopAllDialog />
    </>
  )
}
