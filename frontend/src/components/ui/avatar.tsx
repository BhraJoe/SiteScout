import * as React from "react"
import { cn } from "@/components/ui/utils"

export interface AvatarProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  className?: string
  src?: string
  alt?: string
  fallback?: string
}

export const Avatar = React.forwardRef<HTMLImageElement, AvatarProps>(
  ({ className, src, alt, fallback = "?", ...props }, ref) => (
    <div className={cn("relative flex shrink-0 overflow-hidden rounded-full", className)}>
      <img
        ref={ref}
        src={src}
        alt={alt}
        className="aspect-square h-full w-full object-cover object-center"
        {...props}
      />
      {src && !alt && <span className="absolute inset-0 flex items-center justify-center font-medium text-muted-foreground">{fallback}</span>}
    </div>
  ),
)
Avatar.displayName = "Avatar"
