import type { MouseEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { cn } from "@/lib/utils"

export const HELP_TOC = [
  { id: "overview", label: "Overview" },
  { id: "streams", label: "Streams" },
  { id: "reports", label: "Reports" },
  { id: "ban", label: "Ban" },
  { id: "users", label: "Users" },
  { id: "audit", label: "Audit" },
  { id: "roles", label: "Roles" },
] as const

export function scrollHelpSection(id: string) {
  const heading = document.getElementById(id)
  const main = heading?.closest("main")
  if (!heading || !(main instanceof HTMLElement)) return
  const top = heading.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 8
  main.scrollTo({ top: Math.max(0, top), behavior: "smooth" })
}

export function HelpTocNav({
  className,
  id,
}: {
  className?: string
  id?: string
}) {
  const [params, setParams] = useSearchParams()
  const active = params.get("section")

  const onClick = (event: MouseEvent<HTMLAnchorElement>, section: string) => {
    event.preventDefault()
    scrollHelpSection(section)
    setParams({ section }, { replace: true })
  }

  return (
    <nav id={id} aria-label="Help sections" className={className}>
      {HELP_TOC.map((item) => (
        <a
          key={item.id}
          href={`?section=${item.id}`}
          onClick={(event) => onClick(event, item.id)}
          className={cn(
            "border border-transparent px-2 py-1.5 text-[12px] text-muted-foreground hover:bg-secondary hover:text-foreground",
            active === item.id && "border-border bg-secondary text-foreground",
          )}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
