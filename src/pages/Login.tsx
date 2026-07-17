import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { MeshBackground } from '@/components/shared/MeshBackground'
import { MagneticButton } from '@/components/shared/MagneticButton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'

const schema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})
type FormValues = z.infer<typeof schema>

export default function Login() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    const result = await login(values.username, values.password)
    if (result.ok) {
      toast.success('Login berhasil', { description: 'Selamat datang kembali!' })
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : '/dashboard')
    } else {
      toast.error('Gagal masuk', { description: result.error })
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-6 py-16">
      <MeshBackground />
      <Link
        to="/"
        className="focus-ring absolute left-6 top-6 flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs text-white/60 hover:text-white sm:left-10 sm:top-10"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Beranda
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-strong relative z-10 w-full max-w-md rounded-3xl border border-white/10 p-8 shadow-2xl sm:p-10"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-secondary to-accent font-display text-lg font-bold text-black">
            DK
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">Masuk ke Portal</h1>
          <p className="mt-1.5 text-sm text-white/50">PKL DKV Portal · SMK Al Falah Moga</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <Input id="username" placeholder="contoh: davina.putri" autoComplete="username" {...register('username')} />
            {errors.username && <p className="text-xs text-red-400">{errors.username.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className="pr-11"
                autoComplete="current-password"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <MagneticButton className="block w-full">
            <Button type="submit" disabled={isSubmitting} className="w-full">
              <LogIn className="h-4 w-4" /> Masuk
            </Button>
          </MagneticButton>
        </form>

        <p className="mt-6 text-center text-xs text-white/35">
          Lupa password? Hubungi wali kelas atau guru pembimbing PKL kamu.
        </p>
      </motion.div>
    </div>
  )
}
