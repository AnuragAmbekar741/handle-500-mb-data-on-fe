export const analysisToggleGroupClass =
  "h-[34px] overflow-hidden rounded-md border border-hairline bg-surface-2"

export const analysisToggleItemClass = [
  "h-[32px] rounded-none border-0 px-[13px] text-[13px] font-medium",
  "bg-transparent text-ink-muted",
  "not-last:border-r not-last:border-hairline",
  "transition-colors duration-150",
  "hover:bg-surface-3 hover:text-ink",
  "focus-visible:z-10 focus-visible:border-transparent focus-visible:ring-[3px] focus-visible:ring-primary-focus/40",
  "aria-pressed:bg-primary aria-pressed:text-primary-foreground",
  "aria-pressed:hover:bg-primary-hover aria-pressed:hover:text-primary-foreground",
  "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
  "data-[state=on]:hover:bg-primary-hover data-[state=on]:hover:text-primary-foreground",
].join(" ")
