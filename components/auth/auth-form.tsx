"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react"
import { loginUser, registerUser } from "@/lib/auth"

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.")
      return
    }

    setLoading(true)
    try {
      if (mode === "register") await registerUser(name, email, password)
      else await loginUser(email, password)
      router.push("/dashboard")
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "No se pudo completar la solicitud.")
    } finally {
      setLoading(false)
    }
  }

  const isRegister = mode === "register"

  return (
    <main className="grid min-h-screen bg-[#f4f4f0] lg:grid-cols-[0.9fr_1.1fr]">
      <section className="hidden border-r border-black/10 bg-[#d7ff00] p-12 lg:flex lg:flex-col lg:justify-between">
        <Link href="/" className="text-3xl font-black tracking-[-0.06em] text-[#171a21]">enova.</Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em]">SEO Intelligence Platform</p>
          <h1 className="mt-5 max-w-xl text-6xl font-medium leading-[0.95] tracking-[-0.06em]">
            Datos orgánicos que se convierten en decisiones.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-black/65">
            Centraliza Search Console, Analytics, rankings y reportes en un solo espacio de trabajo.
          </p>
        </div>
        <p className="text-sm text-black/55">Enova Agency S.A.C. · Lima, Perú</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="text-2xl font-black tracking-[-0.06em] lg:hidden">enova.</Link>
          <div className="mb-8 mt-10 lg:mt-0">
            <span className="inline-grid h-11 w-11 place-items-center rounded-full bg-black text-[#d7ff00]">
              <LockKeyhole className="h-5 w-5" />
            </span>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.04em]">
              {isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}
            </h2>
            <p className="mt-2 text-slate-600">
              {isRegister ? "Configura tu acceso a la plataforma SEO." : "Ingresa para administrar tus proyectos."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            {isRegister && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Nombre completo</span>
                <input required value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-[#d7ff00]" placeholder="Italo Arredondo" />
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Correo electrónico</span>
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-black focus:ring-2 focus:ring-[#d7ff00]" placeholder="nombre@empresa.com" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Contraseña</span>
              <span className="relative block">
                <input required type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 outline-none transition focus:border-black focus:ring-2 focus:ring-[#d7ff00]" placeholder="Mínimo 8 caracteres" />
                <button type="button" onClick={() => setShowPassword((current) => !current)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </span>
            </label>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171a21] px-4 py-3.5 font-semibold text-white transition hover:bg-black disabled:opacity-60">
              {loading ? "Procesando..." : isRegister ? "Crear cuenta" : "Iniciar sesión"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            {isRegister ? "¿Ya tienes una cuenta?" : "¿Aún no tienes una cuenta?"}{" "}
            <Link className="font-semibold text-black underline decoration-[#d7ff00] decoration-4 underline-offset-4" href={isRegister ? "/login" : "/registro"}>
              {isRegister ? "Inicia sesión" : "Regístrate"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
