import React, { useState } from "react"

import { cn } from "@/lib/utils"
import styles from "./Input.module.css"

export interface LabInputProps {
  label?: string
  type?: "text" | "email" | "password" | "number"
  placeholder?: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
  required?: boolean
  helperText?: string
  icon?: React.ReactNode
}

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-8 w-full min-w-0 rounded-lg border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export default function LabInput({
  label,
  type = "text",
  placeholder = " ",
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  helperText,
  icon,
}: LabInputProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className="mb-4" data-focused={isFocused}>
      <div className={styles.inputWrapper}>
        {/* Icono opcional */}
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}

        {/* Input */}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          className={`
            ${styles.input}
            ${error ? styles.error : ""}
            ${icon ? "pl-10" : "pl-4"}
            w-full
            pr-4 py-3
            border-2 border-gray-300
            rounded-lg
            outline-none
            disabled:bg-gray-100 disabled:cursor-not-allowed
          `}
        />

        {/* Label flotante */}
        {label && (
          <label className={styles.floatingLabel}>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
      </div>

      {/* Mensaje de error o ayuda */}
      {error ? (
        <p className={styles.errorMessage}>{error}</p>
      ) : helperText ? (
        <p className="text-gray-500 text-sm mt-1">{helperText}</p>
      ) : null}
    </div>
  )
}

export { Input }
