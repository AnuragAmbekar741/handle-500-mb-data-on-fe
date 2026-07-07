import { Search, X } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useDebounce } from "@/hooks/app-hooks/use-debounce"
import { cn } from "@/lib/cn"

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
  const [prevValue, setPrevValue] = useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    setInputValue(value)
  }

  const debouncedInput = useDebounce(inputValue)

  useEffect(() => {
    if (debouncedInput !== value && debouncedInput === inputValue) {
      onChange(debouncedInput)
    }
  }, [debouncedInput, inputValue, value, onChange])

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
