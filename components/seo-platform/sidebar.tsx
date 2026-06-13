"use client"

import { useEffect, useState } from "react"
import {
  BarChart3,
  Bot,
  FolderClock,
  KeyRound,
  ShieldCheck,
  Activity,
  X,
  CircleUser,
  ChevronsLeft,
} from "lucide-react"
import { cn } from "@/lib/utils"

export type ViewKey = "dashboard" | "assistant" | "keywords" | "history" | "admin"

const NAV: { key: ViewKey; label: string; icon: typeof BarChart3; cu: string }[] = [
  { key: "dashboard", label: "Dashboard de KPIs", icon: BarChart3, cu: "CU-03" },
  { key: "assistant", label: "Asistente MCP", icon: Bot, cu: "MVP" },
  { key: "keywords", label: "Keyword Mapping", icon: KeyRound, cu: "SEO" },
  { key: "history", label: "Historial de Reportes", icon: FolderClock, cu: "CU-04 / CU-05" },
  { key: "admin", label: "Panel del Administrador", icon: ShieldCheck, cu: "CU-06" },
]

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
}

export function Sidebar({
  active,
  onSelect,
  mobileOpen,
  onCloseMobile,
  projectName,
  onChangeProject,
}: {
  active: ViewKey
  onSelect: (v: ViewKey) => void
  mobileOpen: boolean
  onCloseMobile: () => void
  projectName: string
  onChangeProject: () => void
}) {
  // Sesión JWT simulada con expiración de 1 hora
  const [secondsLeft, setSecondsLeft] = useState(3600)

  useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 3600))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const content = (
    <div className="flex h-full w-72 flex-col border-r border-slate-800 bg-slate-900">
      {/* Marca */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-slate-100">Enova Agency S.A.C.</p>
            <p className="text-xs text-slate-400">SEO Platform</p>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="text-slate-400 hover:text-slate-200 lg:hidden"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        <button
          onClick={onChangeProject}
          className="mb-4 flex w-full items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-left text-xs text-slate-300 hover:border-indigo-500/50"
        >
          <ChevronsLeft className="h-4 w-4 text-indigo-400" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] uppercase tracking-wide text-slate-500">Proyecto activo</span>
            <span className="block truncate font-medium">{projectName}</span>
          </span>
        </button>
        {NAV.map((item) => {
          const Icon = item.icon
          const isActive = active === item.key
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                isActive
                  ? "bg-indigo-600/15 text-indigo-300 ring-1 ring-inset ring-indigo-600/40"
                  : "text-slate-300 hover:bg-slate-800",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-indigo-400" : "text-slate-400")} />
              <span className="flex-1 font-medium">{item.label}</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                {item.cu}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Estado de sesión */}
      <div className="border-t border-slate-800 p-4">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex items-center gap-2">
            <CircleUser className="h-8 w-8 text-slate-500" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium text-slate-200">analista@enova.pe</p>
              <p className="text-xs text-slate-500">Rol: analyst</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-md bg-slate-900 px-2.5 py-1.5">
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sesión JWT activa
            </span>
            <span className="font-mono text-xs text-emerald-400">{formatTime(secondsLeft)}</span>
          </div>
          <p className="mt-2 text-[10px] leading-tight text-slate-600">
            Token con expiración de 1h · Lima, Perú · TLS 1.3
          </p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Escritorio */}
      <aside className="hidden lg:block">{content}</aside>

      {/* Móvil (overlay) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/70"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
          />
          <div className="absolute left-0 top-0 h-full">{content}</div>
        </div>
      )}
    </>
  )
}
