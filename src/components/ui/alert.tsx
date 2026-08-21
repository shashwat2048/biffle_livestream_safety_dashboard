import * as React from "react"
import { cn } from "@/lib/utils"

function Alert({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="alert"
      className={cn(
        "border border-border bg-secondary px-3 py-2.5 text-[13px] leading-snug text-foreground",
        className,
      )}
      {...props}
    />
  )
}

export { Alert }
