"use client"

import * as React from "react"
import { cn } from "@/components/ui/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "destructive" | "ghost" | "secondary"
  size?: "small" | "medium" | "large"
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "medium", ...props }, ref) => {
    const base = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"

    const variants = {
      default: "bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-primary",
      outline: "border border-input bg-background hover:bg-secondary focus:ring-input",
      destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus:ring-destructive",
      ghost: "hover:bg-accent hover:text-accent-foreground focus:ring-accent",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus:ring-secondary",
    }

    const sizes = {
      small: "h-8 px-3 text-xs",
      medium: "h-10 px-4 py-2 text-sm",
      large: "h-11 px-8 text-base",
    }

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      />
    )
  },
)

Button.displayName = "Button"
