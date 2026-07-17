import type { ReactNode } from 'react'
import { Navbar } from '@/components/shared/Navbar'
import { Footer } from '@/components/shared/Footer'
import { MeshBackground } from '@/components/shared/MeshBackground'
import { PageTransition } from '@/components/shared/PageTransition'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <MeshBackground variant="subtle" />
      <Navbar />
      <main className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-32 sm:pt-36">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </div>
  )
}
