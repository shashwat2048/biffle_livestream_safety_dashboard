import { useRef, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"

export function OtpInput({
  value,
  onChange,
  disabled,
}: {
  value: string
  onChange: (next: string) => void
  disabled?: boolean
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = value.padEnd(6, " ").slice(0, 6).split("")

  const setDigit = (index: number, raw: string) => {
    const only = raw.replace(/\D/g, "")
    if (!only) {
      onChange(value.slice(0, index) + value.slice(index + 1))
      return
    }
    if (only.length > 1) {
      onChange(only.slice(0, 6))
      return
    }
    const chars = value.padEnd(index, "").split("")
    chars[index] = only
    onChange(chars.join("").replace(/\s/g, "").slice(0, 6))
    refs.current[Math.min(index + 1, 5)]?.focus()
  }

  const onKey = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      onChange(value.slice(0, index - 1))
      refs.current[index - 1]?.focus()
      event.preventDefault()
    }
    if (event.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus()
      event.preventDefault()
    }
    if (event.key === "ArrowRight" && index < 5) {
      refs.current[index + 1]?.focus()
      event.preventDefault()
    }
  }

  return (
    <div className="flex gap-1.5" role="group" aria-label="6-digit code">
      {digits.map((char, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el
          }}
          id={index === 0 ? "otp" : undefined}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          value={char === " " ? "" : char}
          onChange={(e) => setDigit(index, e.target.value)}
          onKeyDown={(e) => onKey(index, e)}
          onPaste={(e) => {
            e.preventDefault()
            onChange(e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6))
          }}
          className={cn(
            "mono h-11 w-full border border-input bg-card text-center text-base text-foreground outline-none focus:border-ring disabled:opacity-50",
          )}
        />
      ))}
    </div>
  )
}
