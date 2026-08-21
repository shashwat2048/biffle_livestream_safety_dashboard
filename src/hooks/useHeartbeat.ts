import { useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { postHeartbeat } from "@/api/safety"
import { safetyKeys } from "@/lib/query-keys"

export function useHeartbeat(enabled: boolean) {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!enabled) return

    let cancelled = false

    const beat = async () => {
      if (document.visibilityState !== "visible") return
      try {
        const data = await postHeartbeat()
        if (!cancelled) {
          queryClient.setQueryData(safetyKeys.summary, (prev) => {
            if (!prev || typeof prev !== "object") return prev
            return { ...prev, mods_online: data.mods_online }
          })
        }
      } catch {
        // Network / 5xx: next interval retries. 401 already cleared the session.
      }
    }

    void beat()
    const id = window.setInterval(beat, 30_000)
    const onVis = () => {
      if (document.visibilityState === "visible") void beat()
    }
    document.addEventListener("visibilitychange", onVis)
    return () => {
      cancelled = true
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", onVis)
    }
  }, [enabled, queryClient])
}
