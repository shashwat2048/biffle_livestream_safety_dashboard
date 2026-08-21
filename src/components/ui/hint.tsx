import { isValidElement, type ReactElement } from "react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type HintChildProps = {
  className?: string | ((...args: never[]) => string)
  disabled?: boolean
}

type HintProps = {
  content: string
  children: ReactElement<HintChildProps>
  className?: string
  side?: "top" | "bottom" | "left" | "right"
}

function childDisabled(child: ReactElement<HintChildProps>): boolean {
  return Boolean(child.props.disabled)
}

export function Hint({ content, children, className, side = "top" }: HintProps) {
  const wrap = (isValidElement(children) && childDisabled(children)) || Boolean(className)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {wrap ? (
          <span tabIndex={childDisabled(children) ? 0 : undefined} className={cn("flex", className)}>
            {children}
          </span>
        ) : (
          children
        )}
      </TooltipTrigger>
      <TooltipContent side={side}>{content}</TooltipContent>
    </Tooltip>
  )
}
