import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'focus-ring relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-primary to-secondary text-black shadow-[0_0_0_1px_rgba(255,255,255,0.1)] hover:shadow-[0_8px_30px_-6px_rgba(91,140,255,0.55)] hover:-translate-y-0.5 active:translate-y-0',
        accent:
          'bg-gradient-to-r from-accent to-primary text-white hover:shadow-[0_8px_30px_-6px_rgba(168,85,247,0.55)] hover:-translate-y-0.5 active:translate-y-0',
        outline:
          'border border-border bg-white/[0.02] text-white hover:bg-white/[0.06] hover:border-white/20',
        ghost: 'text-white/70 hover:text-white hover:bg-white/[0.06]',
        link: 'text-primary underline-offset-4 hover:underline',
        destructive: 'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25',
      },
      size: {
        default: 'h-11 px-6',
        sm: 'h-9 px-4 text-xs',
        lg: 'h-14 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
