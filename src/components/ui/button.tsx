import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-button whitespace-nowrap transition-all outline-none select-none focus-visible:border-primary-focus focus-visible:ring-3 focus-visible:ring-primary-focus/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-hairline-strong aria-invalid:ring-3 aria-invalid:ring-hairline-strong/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-on-primary hover:bg-primary-hover aria-expanded:bg-primary aria-expanded:text-on-primary",
        outline:
          "border-hairline bg-surface-1 text-ink hover:bg-surface-2 aria-expanded:bg-surface-2 aria-expanded:text-ink",
        secondary:
          "border-hairline bg-surface-1 text-ink hover:bg-surface-2 aria-expanded:bg-surface-2 aria-expanded:text-ink",
        ghost:
          "bg-canvas text-ink hover:bg-surface-1 aria-expanded:bg-surface-1 aria-expanded:text-ink",
        destructive:
          "border-hairline-strong bg-transparent text-ink-subtle hover:bg-surface-1",
        link: "text-primary underline-offset-4 hover:text-primary-hover",
      },
      size: {
        default:
          "h-8 gap-[var(--space-xs)] px-[14px] py-[var(--space-xs)] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-md px-2 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-md px-[14px] in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-[var(--space-xs)] px-[14px] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-md in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-md in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
