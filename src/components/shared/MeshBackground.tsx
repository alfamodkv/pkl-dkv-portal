interface MeshBackgroundProps {
  variant?: 'default' | 'subtle'
}

export function MeshBackground({ variant = 'default' }: MeshBackgroundProps) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-bg noise">
      <div
        className="absolute -left-1/4 -top-1/4 h-[60vw] w-[60vw] animate-blob rounded-full bg-primary/25 blur-[120px]"
        style={{ opacity: variant === 'subtle' ? 0.4 : 0.8 }}
      />
      <div
        className="absolute -right-1/4 top-0 h-[50vw] w-[50vw] animate-blob rounded-full bg-accent/25 blur-[120px]"
        style={{ animationDelay: '-6s', opacity: variant === 'subtle' ? 0.35 : 0.7 }}
      />
      <div
        className="absolute bottom-0 left-1/3 h-[45vw] w-[45vw] animate-blob rounded-full bg-secondary/20 blur-[120px]"
        style={{ animationDelay: '-12s', opacity: variant === 'subtle' ? 0.3 : 0.6 }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent,var(--color-bg)_92%)]" />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
    </div>
  )
}
