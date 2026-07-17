import type { ComponentProps } from 'react'
import { Toaster as Sonner } from 'sonner'

type ToasterProps = ComponentProps<typeof Sonner>

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            'glass-strong group toast rounded-2xl border border-white/10 text-white shadow-2xl',
          description: 'text-white/60',
          actionButton: 'bg-primary text-black',
          cancelButton: 'bg-white/10 text-white',
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
