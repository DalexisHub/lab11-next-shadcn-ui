import React from "react"

import { cn } from "@/lib/utils"

export interface BadgeProps {
  children: React.ReactNode
  variant?:
    | "success"
    | "error"
    | "warning"
    | "info"
    | "neutral"
    | "default"
    | "secondary"
    | "outline"
    | "destructive"
  size?: "sm" | "md" | "lg"
  rounded?: boolean
  className?: string
}

const variantClasses = {
  success: "bg-green-100 text-green-800 border-green-200",
  error: "bg-red-100 text-red-800 border-red-200",
  warning: "bg-yellow-100 text-yellow-800 border-yellow-200",
  info: "bg-blue-100 text-blue-800 border-blue-200",
  neutral: "bg-gray-100 text-gray-800 border-gray-200",
  default: "bg-primary text-primary-foreground border-transparent",
  secondary: "bg-secondary text-secondary-foreground border-transparent",
  outline: "text-foreground border-border",
  destructive: "bg-destructive text-white border-transparent",
}

const sizeClasses = {
  sm: "text-xs px-2 py-0.5",
  md: "text-sm px-3 py-1",
  lg: "text-base px-4 py-1.5",
}

function Badge({
  children,
  variant = "neutral",
  size = "md",
  rounded = false,
  className,
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center border font-semibold",
        variantClasses[variant],
        sizeClasses[size],
        rounded ? "rounded-full" : "rounded-md",
        className
      )}
    >
      {children}
    </span>
  )
}

export default Badge
export { Badge }
