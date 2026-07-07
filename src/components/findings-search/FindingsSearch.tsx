import { Search, X } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/cn"

const SEARCH_DEBOUNCE_MS = 300

type FindingsSearchProps = {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
}

export function FindingsSearch({
  value,
  onChange,
  disabled = false,
  className,
}: FindingsSearchProps) {
  const [inputValue, setInputValue] = useState(value)

  useEffect(() => {
    setInputValue(value)
  }, [value])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (inputValue !== value) {
        onChange(inputValue)
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [inputValue, onChange, value])

  function handleClear() {
    setInputValue("")
    onChange("")
  }

  const searchField = (
    <div className={cn("relative w-[300px]", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-[10px] size-3.5 -translate-y-1/2 text-ink-subtle" />
      <Input
        type="text"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        placeholder="Search CVE, package, image"
        aria-label="Search findings"
        disabled={disabled}
        className="h-[34px] border-hairline bg-surface-2 pr-8 pl-8 text-[13px] shadow-none placeholder:text-sm placeholder:font-light"
      />
      {inputValue.length > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={disabled}
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute top-1/2 right-1 size-6 -translate-y-1/2 text-ink-subtle hover:text-ink"
        >
          <X className="size-3.5" />
        </Button>
      ) : null}
    </div>
  )

  if (!disabled) {
    return searchField
  }

  return (
    <Tooltip>
      <TooltipTrigger render={searchField} />
      <TooltipContent side="bottom">
        Search available after findings finish loading
      </TooltipContent>
    </Tooltip>
  )
}
