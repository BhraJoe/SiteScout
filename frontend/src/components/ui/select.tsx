"use client"

import * as React from "react"
import { cn } from "@/components/ui/utils"
import { Check, ChevronsUpDown } from "lucide-react"

interface SelectContextValue {
  value: string
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  onSelect: (val: string) => void
  labels: Record<string, string>
  registerLabel: (val: string, label: string) => void
}

const SelectContext = React.createContext<SelectContextValue | null>(null)

interface SelectProps {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
  placeholder?: string
}

export function Select({
  value,
  onValueChange,
  children,
  className,
}: SelectProps) {
  const [open, setOpen] = React.useState(false)
  const [labels, setLabels] = React.useState<Record<string, string>>({})
  const containerRef = React.useRef<HTMLDivElement>(null)

  const registerLabel = React.useCallback((val: string, label: string) => {
    setLabels((prev) => {
      if (prev[val] === label) return prev
      return { ...prev, [val]: label }
    })
  }, [])

  const onSelect = React.useCallback(
    (val: string) => {
      onValueChange(val)
      setOpen(false)
    },
    [onValueChange],
  )

  React.useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", handleOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  return (
    <SelectContext.Provider
      value={{ value, open, setOpen, onSelect, labels, registerLabel }}
    >
      <div ref={containerRef} className={cn("relative w-full", className)}>
        {children}
      </div>
    </SelectContext.Provider>
  )
}

interface SelectTriggerProps {
  className?: string
  children: React.ReactNode
}

export function SelectTrigger({ className, children }: SelectTriggerProps) {
  const ctx = React.useContext(SelectContext)
  return (
    <button
      type="button"
      onClick={() => ctx?.setOpen((prev) => !prev)}
      aria-expanded={ctx?.open}
      className={cn(
        "flex h-10 w-full cursor-pointer items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-ring",
        className,
      )}
    >
      <span className="truncate flex-1 text-left">{children}</span>
      <ChevronsUpDown
        className={cn(
          "ml-2 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
          ctx?.open && "rotate-180",
        )}
      />
    </button>
  )
}

interface SelectValueProps {
  className?: string
  children?: React.ReactNode
  placeholder?: string
}

export function SelectValue({
  className,
  children,
  placeholder,
}: SelectValueProps) {
  const ctx = React.useContext(SelectContext)
  const resolved =
    children ||
    (ctx ? ctx.labels[ctx.value] || ctx.value : undefined) ||
    placeholder

  return (
    <span className={cn("block truncate text-sm", className)}>{resolved}</span>
  )
}

interface SelectContentProps {
  children: React.ReactNode
  className?: string
}

export function SelectContent({ className, children }: SelectContentProps) {
  const ctx = React.useContext(SelectContext)
  if (!ctx?.open) return null

  return (
    <div
      className={cn(
        "absolute left-0 top-full mt-1 w-full max-h-64 overflow-y-auto rounded-md border border-border bg-background p-1 shadow-lg z-50",
        className,
      )}
    >
      {children}
    </div>
  )
}

interface SelectItemProps {
  value: string
  className?: string
  children: React.ReactNode
}

export function SelectItem({ value, className, children }: SelectItemProps) {
  const ctx = React.useContext(SelectContext)
  const textLabel = typeof children === "string" ? children : undefined

  React.useEffect(() => {
    if (ctx && textLabel) {
      ctx.registerLabel(value, textLabel)
    }
  }, [ctx, value, textLabel])

  const isSelected = ctx?.value === value

  return (
    <button
      type="button"
      onClick={() => ctx?.onSelect(value)}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between rounded-sm px-2.5 py-1.5 text-sm text-left outline-none hover:bg-secondary",
        isSelected && "bg-secondary font-medium text-primary",
        className,
      )}
    >
      <span className="truncate">{children}</span>
      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
    </button>
  )
}

export function SelectSeparator() {
  return <div className="-mx-1 h-[1px] bg-border my-1" />
}

export default Select
