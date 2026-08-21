import { useEffect, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { DIAL_COUNTRIES, countryByIso, type DialCountry } from "@/lib/countries"
import { cn } from "@/lib/utils"

function Flag({ iso, className }: { iso: string; className?: string }) {
  if (iso === "IN") {
    return (
      <svg viewBox="0 0 21 15" className={className} aria-hidden>
        <rect width="21" height="5" fill="#FF9933" />
        <rect y="5" width="21" height="5" fill="#FFFFFF" />
        <rect y="10" width="21" height="5" fill="#138808" />
        <circle cx="10.5" cy="7.5" r="2" fill="none" stroke="#000080" strokeWidth="0.7" />
      </svg>
    )
  }
  return <span className={className} />
}

export function CountrySelect({
  value,
  onChange,
  embedded = false,
}: {
  value: string
  onChange: (iso: string) => void
  embedded?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = countryByIso(value)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const pick = (country: DialCountry) => {
    onChange(country.iso)
    setOpen(false)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country ${selected.iso} ${selected.dial}`}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex h-10 shrink-0 items-center gap-1.5 bg-card px-2.5 text-foreground",
          embedded ? "border-r border-input" : "border border-input",
        )}
      >
        <Flag iso={selected.iso} className="h-3.5 w-[21px] border border-border" />
        <span className="text-xs font-semibold">{selected.iso}</span>
        <span className="mono text-xs text-muted-foreground">{selected.dial}</span>
        <ChevronDown className="size-3 text-muted-foreground" />
      </button>
      {open ? (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-20 mt-px max-h-[min(16rem,50dvh)] min-w-full overflow-y-auto border border-border bg-popover"
        >
          {DIAL_COUNTRIES.map((country) => (
            <li key={country.iso} role="option" aria-selected={country.iso === selected.iso}>
              <button
                type="button"
                onClick={() => pick(country)}
                className={cn(
                  "flex w-full items-center gap-2 px-2.5 py-2 text-left text-xs hover:bg-secondary",
                  country.iso === selected.iso && "bg-secondary",
                )}
              >
                <Flag iso={country.iso} className="h-3.5 w-[21px] border border-border" />
                <span className="font-semibold">{country.iso}</span>
                <span className="text-muted-foreground">{country.name}</span>
                <span className="mono ml-auto text-muted-foreground">{country.dial}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
