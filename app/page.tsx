import Link from "next/link"
import {
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  FileText,
  Gauge,
  KeyRound,
  Search,
  Sparkles,
} from "lucide-react"

const features = [
  { icon: Search, title: "Search Console", text: "Clics, impresiones, CTR, consultas y páginas orgánicas." },
  { icon: BarChart3, title: "Google Analytics", text: "Sesiones orgánicas, interacción, conversiones e ingresos." },
  { icon: KeyRound, title: "Keyword Mapping", text: "Historial diario, semanal y mensual por URL y palabra clave." },
  { icon: Bot, title: "Análisis asistido", text: "Conclusiones sobre las URLs optimizadas y su evolución." },
  { icon: FileText, title: "Reportes automáticos", text: "Informes visuales preparados para descargar en PDF." },
  { icon: Gauge, title: "Visión ejecutiva", text: "Indicadores claros para equipos SEO, cuentas y clientes." },
]

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f4f4f0] text-[#171a21]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" className="text-3xl font-black tracking-[-0.06em]">enova.</Link>
        <div className="hidden items-center gap-8 text-sm font-medium md:flex">
          <a href="#plataforma">Plataforma</a>
          <a href="#funciones">Funciones</a>
          <a href="#proceso">Cómo funciona</a>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-black/5">Ingresar</Link>
          <Link href="/registro" className="rounded-full bg-[#171a21] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">Crear cuenta</Link>
        </div>
      </nav>

      <section className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-24 pt-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-24">
        <div className="relative z-10">
          <span className="inline-block -rotate-2 bg-[#d7ff00] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em]">
            SEO Intelligence Platform
          </span>
          <h1 className="mt-7 max-w-4xl text-6xl font-medium leading-[0.92] tracking-[-0.065em] sm:text-7xl lg:text-[6.5rem]">
            Convierte tus datos SEO en resultados visibles.
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-slate-600">
            Una plataforma para centralizar datos orgánicos, controlar keyword mappings y generar reportes claros para cada cliente.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/registro" className="inline-flex items-center gap-2 rounded-full bg-[#171a21] px-6 py-3.5 font-semibold text-white hover:bg-black">
              Probar la plataforma <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#plataforma" className="rounded-full border border-black/20 bg-white px-6 py-3.5 font-semibold hover:border-black">Ver funcionalidades</a>
          </div>
        </div>

        <div className="relative min-h-[480px]">
          <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-[#d7ff00]" />
          <div className="absolute bottom-4 left-0 right-0 rounded-[2rem] border border-black/10 bg-white p-5 shadow-2xl shadow-black/10">
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Resumen orgánico</p>
                <p className="mt-1 text-lg font-semibold">Resultados de junio</p>
              </div>
              <span className="rounded-full bg-[#d7ff00] px-3 py-1 text-xs font-bold">+18.4%</span>
            </div>
            <div className="grid grid-cols-2 gap-3 py-5">
              {[["36,742", "Sesiones orgánicas"], ["1,359", "Keywords"], ["14.6", "Posición media"], ["842", "Conversiones SEO"]].map(([value, label]) => (
                <div key={label} className="rounded-2xl bg-[#f4f4f0] p-4">
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="mt-1 text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
            <div className="flex h-28 items-end gap-2">
              {[45, 54, 48, 65, 62, 78, 72, 88, 95, 84, 100, 108].map((height, index) => (
                <div key={index} className="flex-1 rounded-t-sm bg-[#171a21]" style={{ height }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="plataforma" className="bg-[#171a21] px-5 py-24 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#d7ff00]">Todo en un solo lugar</p>
              <h2 className="mt-5 text-5xl font-medium leading-tight tracking-[-0.05em]">Del dato disperso a una lectura accionable.</h2>
            </div>
            <div className="flex items-end">
              <p className="max-w-xl text-lg leading-relaxed text-white/60">
                La plataforma reúne las fuentes que utiliza un equipo SEO y las transforma en una vista entendible para analistas, responsables de cuenta y clientes.
              </p>
            </div>
          </div>
          <div id="funciones" className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-white/15 md:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title} className="bg-[#171a21] p-8">
                <Icon className="h-6 w-6 text-[#d7ff00]" />
                <h3 className="mt-8 text-xl font-semibold">{title}</h3>
                <p className="mt-3 leading-relaxed text-white/55">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="proceso" className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-[#d7ff00] p-8 sm:p-14">
          <Sparkles className="h-8 w-8" />
          <div className="mt-10 grid gap-12 lg:grid-cols-2">
            <h2 className="text-5xl font-medium leading-tight tracking-[-0.05em]">Empieza con un módulo funcional y crece por etapas.</h2>
            <div className="space-y-5">
              {["Crea una cuenta y protege el acceso.", "Selecciona o registra un proyecto.", "Carga el keyword mapping.", "Analiza y genera reportes."].map((item) => (
                <p key={item} className="flex items-center gap-3 border-b border-black/20 pb-5 text-lg font-medium">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-black text-[#d7ff00]"><Check className="h-4 w-4" /></span>
                  {item}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-black/10 px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <span className="text-2xl font-black tracking-[-0.06em]">enova.</span>
          <p className="text-sm text-slate-500">Plataforma de inteligencia SEO · Proyecto de tesis 2026</p>
        </div>
      </footer>
    </main>
  )
}
