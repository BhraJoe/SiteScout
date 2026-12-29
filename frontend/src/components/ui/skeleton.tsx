"use client"

import * as React from "react"
import { cn } from "@/components/ui/utils"

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}

function Skeleton({
  className,
  ...props
}: SkeletonProps): React.JSX.Element {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#dae1e7] dark:bg-[#4b5563]", className)}
      {...props}
    />
  )
}

export default Skeleton
