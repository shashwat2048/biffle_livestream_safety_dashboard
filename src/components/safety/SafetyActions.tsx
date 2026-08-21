import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import type { SafetyRoom } from "@/api/types"

export type BanTarget = {
  user_id: number | null
  creator_id: number | null
  username: string | null
  room_id?: number
  title?: string
}

type SafetyActionsValue = {
  watchRoom: SafetyRoom | null
  cutRoom: SafetyRoom | null
  banTarget: BanTarget | null
  stopAllOpen: boolean
  openWatch: (room: SafetyRoom) => void
  openCut: (room: SafetyRoom) => void
  openBan: (target: BanTarget) => void
  openBanFromRoom: (room: SafetyRoom) => void
  openStopAll: () => void
  closeWatch: () => void
  closeCut: () => void
  closeBan: () => void
  closeStopAll: () => void
}

const SafetyActionsContext = createContext<SafetyActionsValue | null>(null)

export function SafetyActionsProvider({ children }: { children: ReactNode }) {
  const [watchRoom, setWatchRoom] = useState<SafetyRoom | null>(null)
  const [cutRoom, setCutRoom] = useState<SafetyRoom | null>(null)
  const [banTarget, setBanTarget] = useState<BanTarget | null>(null)
  const [stopAllOpen, setStopAllOpen] = useState(false)

  const openBanFromRoom = useCallback((room: SafetyRoom) => {
    setBanTarget({
      user_id: room.host.user_id,
      creator_id: room.host.creator_id,
      username: room.host.username,
      room_id: room.room_id,
      title: room.title,
    })
  }, [])

  const value = useMemo<SafetyActionsValue>(
    () => ({
      watchRoom,
      cutRoom,
      banTarget,
      stopAllOpen,
      openWatch: setWatchRoom,
      openCut: setCutRoom,
      openBan: setBanTarget,
      openBanFromRoom,
      openStopAll: () => setStopAllOpen(true),
      closeWatch: () => setWatchRoom(null),
      closeCut: () => setCutRoom(null),
      closeBan: () => setBanTarget(null),
      closeStopAll: () => setStopAllOpen(false),
    }),
    [watchRoom, cutRoom, banTarget, stopAllOpen, openBanFromRoom],
  )

  return <SafetyActionsContext.Provider value={value}>{children}</SafetyActionsContext.Provider>
}

export function useSafetyActions() {
  const ctx = useContext(SafetyActionsContext)
  if (!ctx) throw new Error("useSafetyActions must be used within SafetyActionsProvider")
  return ctx
}
