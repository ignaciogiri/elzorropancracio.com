import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border-[1.5px] border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[translate,box-shadow,background-color,border-color,color,filter] duration-150 ease-out outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-foreground text-background hover:bg-foreground/90 aria-pressed:bg-secondary aria-pressed:text-secondary-foreground aria-pressed:border-[#8f7c3d]",
        outline:
          "border-foreground/20 bg-white/[0.04] text-foreground backdrop-blur-sm hover:border-foreground/45 hover:bg-white/[0.09] aria-expanded:bg-white/[0.12] aria-pressed:border-[#8f7c3d] aria-pressed:bg-secondary",
        /** The main call to action: brass, like the ranger's badge, with a soft glow. */
        cta: "border-primary bg-primary px-8 text-[1.05em] text-primary-foreground shadow-[0_10px_34px_-10px_var(--primary)] hover:brightness-110 hover:shadow-[0_14px_40px_-10px_var(--primary)]",
        /** The second choice next to a `cta`. */
        "cta-outline": "border-foreground/25 bg-white/[0.04] px-8 text-[1.05em] text-foreground hover:border-foreground/50 hover:bg-white/[0.09]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-white/[0.12]",
        ghost: "hover:bg-white/[0.08] hover:text-foreground aria-expanded:bg-white/[0.08] aria-expanded:text-foreground",
        destructive:
          "border-destructive/50 bg-destructive/10 text-[#ff9a8a] hover:bg-destructive/25 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        lg: "h-12 gap-2.5 px-6 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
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
