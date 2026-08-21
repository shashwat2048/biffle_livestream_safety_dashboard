import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 border border-transparent [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-foreground text-background border-foreground hover:opacity-90",
        secondary:
          "bg-secondary text-foreground border-border hover:border-muted-foreground",
        ghost: "bg-transparent text-foreground border-border hover:bg-secondary",
        outline: "bg-card text-foreground border-border hover:bg-secondary",
        danger:
          "bg-tally-flagged-dim text-tally-flagged border-tally-flagged hover:bg-tally-flagged hover:text-white",
        kill: "bg-tally-flagged text-white border-tally-flagged",
      },
      size: {
        default: "h-8 px-3",
        sm: "h-7 px-2.5",
        lg: "h-10 px-4 text-[13px]",
        icon: "size-8",
        full: "h-10 w-full px-4 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
