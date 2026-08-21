import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export function NumberTicker({
  value,
  className,
  decimalPlaces = 0,
}: {
  value: number
  className?: string
  decimalPlaces?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const start = performance.now()
    const from = 0
    const duration = 700
    let frame = 0
    el.textContent = from.toFixed(decimalPlaces)
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - t) ** 3
      const current = from + (value - from) * eased
      el.textContent = current.toFixed(decimalPlaces)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, decimalPlaces])

  return <span ref={ref} className={cn("tabular-nums", className)} />
}
