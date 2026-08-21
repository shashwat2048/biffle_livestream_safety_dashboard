import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { LogOut, Moon, Search, Square, Sun, User } from "lucide-react"
import { clearSession, getPhone, maskPhone } from "@/lib/auth"
import { useTheme } from "@/hooks/useTheme"
import { useSummary } from "@/hooks/useSummary"
import { Button } from "@/components/ui/button"
import { Hint } from "@/components/ui/hint"
import { useSafetyActions } from "@/components/safety/SafetyActions"
import { HINT } from "@/lib/hint-copy"

const titles: Record<string, string> = {
  "/": "Overview",
  "/streams": "Streams",
  "/reports": "Reports",
  "/users": "Users",
  "/kyc": "KYC",
  "/audit": "Audit",
  "/help": "Help",
}

export function Topbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { theme, setTheme } = useTheme()
  const { openStopAll } = useSafetyActions()
  const { data, isError, isFetching, isPending, staffError, unauthorized } = useSummary()
  const senior = data?.is_senior === true
  const [q, setQ] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const phone = getPhone()

  const path = location.pathname.startsWith("/reports") ? "/reports" : location.pathname
  const title = titles[path] ?? "Overview"

  const pollLabel =
    staffError || unauthorized
      ? "Live · polling unavailable"
      : isError && !isPending
        ? "Live · polling unavailable"
        : isFetching && isPending
          ? "Live · polling every 15s"
          : "Live · polling every 15s"

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = q.trim()
      if (!next) return
      if (location.pathname === "/users" && new URLSearchParams(location.search).get("q") === next) {
        return
      }
      navigate(`/users?q=${encodeURIComponent(next)}`)
    }, 300)
    return () => window.clearTimeout(handle)
  }, [q, navigate, location.pathname, location.search])

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("mousedown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [menuOpen])

  const logout = () => {
    clearSession()
    queryClient.clear()
    setMenuOpen(false)
    navigate("/login", { replace: true })
  }

  return (
    <header className="z-10 flex h-[52px] shrink-0 items-center justify-between border-b border-border bg-popover px-5">
      <div className="flex items-baseline gap-2.5">
        <h1 className="text-[15px] font-semibold tracking-tight">{title}</h1>
        <span className="mono text-[11px] text-muted-foreground">{pollLabel}</span>
      </div>
      <div className="flex items-center gap-2">
        <Hint content={HINT.search}>
          <label className="flex w-[280px] items-center gap-2 border border-border bg-card px-2.5 py-1.5 text-muted-foreground">
            <Search className="size-3.5 shrink-0" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users · uid, username"
              className="w-full min-w-0 bg-transparent text-[13px] text-foreground outline-none"
            />
          </label>
        </Hint>
        <Hint content={HINT.theme}>
          <button
            type="button"
            role="switch"
            aria-checked={theme === "dark"}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="relative flex h-8 w-16 shrink-0 border border-border bg-card"
          >
          <span
            aria-hidden
            className={`absolute top-0 left-0 size-8 bg-secondary transition-transform duration-200 ease-out ${
              theme === "dark" ? "translate-x-8" : "translate-x-0"
            }`}
          />
          <span
            className={`relative z-10 grid size-8 place-items-center ${
              theme === "light" ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            <Sun className="size-3.5" />
          </span>
          <span
            className={`relative z-10 grid size-8 place-items-center ${
              theme === "dark" ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            <Moon className="size-3.5" />
          </span>
        </button>
        </Hint>
        {senior && path !== "/help" ? (
          <Hint content={HINT.stopAll}>
            <Button variant="kill" onClick={openStopAll}>
              <Square className="size-3 fill-current" />
              Stop all
            </Button>
          </Hint>
        ) : null}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="mono flex h-8 items-center gap-1.5 border border-border bg-card px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <User className="size-3.5 shrink-0" strokeWidth={1.8} />
            {phone ? maskPhone(phone) : "—"}
          </button>
          {menuOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-1 min-w-full border border-border bg-popover"
            >
              <button
                type="button"
                role="menuitem"
                onClick={logout}
                className="flex w-full items-center gap-2 px-2.5 py-2 text-left text-xs font-medium text-foreground hover:bg-secondary"
              >
                <LogOut className="size-3.5" strokeWidth={1.8} />
                Log out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
