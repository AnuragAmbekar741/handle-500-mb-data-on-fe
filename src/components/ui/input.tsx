import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-md border border-hairline bg-surface-1 px-[var(--space-sm)] py-[var(--space-xs)] text-body transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-body-sm file:font-medium file:text-ink placeholder:text-ink-subtle focus-visible:border-primary-focus focus-visible:ring-3 focus-visible:ring-primary-focus/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-hairline-strong aria-invalid:ring-3 aria-invalid:ring-hairline-strong/50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
