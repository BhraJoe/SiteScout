import * as React from "react"
import { cn } from "@/components/ui/utils"

export interface SeparatorProps
  extends React.HTMLAttributes<HTMLHRElement> {
  className?: string
  orientation?: "horizontal" | "vertical"
  decorative?: boolean
}

export const Separator = React.forwardRef<HTMLHRElement, SeparatorProps>(
  ({ className, orientation = "horizontal", decorative = true, ...props }, ref) => (
    <hr
      ref={ref}
      className={cn(
        "shrink-0 border-border",
        orientation === "horizontal" ? "h-[px] w-full" : "h-full w-[px]",
        className,
      )}
      aria-orientation={orientation}
      aria-hidden={decorative}
      {...props}
    />
  ),
)
Separator.displayName = "Separator"
