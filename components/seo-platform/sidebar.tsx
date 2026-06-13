"use client"

import {
  Activity,
  BarChart3,
  Bot,
  ChevronsLeft,
  CircleUser,
  FolderClock,
  KeyRound,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { AuthUser } from "@/lib/auth"

export type ViewKey = "dashboard" | "assistant" | "keywords" | "history" | "admin"

const NAV: { key: ViewKey; label: string; icon: typeof BarChart3; tag: string }[] = [
  { key: "dashboard", label: "Dashboard de KPIs", icon: BarChart3, tag: "KPIs" },
  { key: "assistant", label: "Asistente SEO", icon: Bot, tag: "IA" },
  { key: "keywords", label: "Keyword Mapping", icon: KeyRound, tag: "SEO" },
  { key: "history", label: "Reportes", icon: FolderClock, tag: "PDF" },
  { key: "admin", label: "Administración", icon: ShieldCheck, tag: "ADM" },
]

export function Sidebar({
  active,
  onSelect,
  mobileOpen,
  onCloseMobile,
  projectName,
  onChangeProject,
  user,
  onLogout,
}: {
  active: ViewKey
  onSelect: (view: ViewKey) => void
  mobileOpen: boolean
  onCloseMobile: () => void
  projectName: string
  onChangeProject: () => void
  user: AuthUser
  onLogout: () => void
}) {
  const content = (
    <div className="flex h-full w-72 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[#d7ff00]">
            <Activity className="h-5 w-5 text-black" />
          </div>
          <div className="leading-tight">
            <p className="text-xl font-black tracking-[-0.06em]">enova.</p>
            <p className="text-xs text-slate-500">SEO Platform</p>
          </div>
        </div>
        <button onClick={onCloseMobile} className="text-slate-500 lg:hidden" aria-label="Cerrar menú">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        <button onClick={onChangeProject} className="mb-4 flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-[#f4f4f0] px-3 py-2.5 text-left text-xs hover:border-black">
          <ChevronsLeft className="h-4 w-4" />
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] uppercase tracking-wide text-slate-500">Proyecto activo</span>
            <span className="block truncate font-semibold">{projectName}</span>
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
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                isActive ? "bg-[#d7ff00] text-black" : "text-slate-600 hover:bg-slate-100 hover:text-black",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 font-medium">{item.label}</span>
              <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-mono", isActive ? "bg-black/10" : "bg-slate-100 text-slate-500")}>
                {item.tag}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="rounded-xl bg-[#f4f4f0] p-3">
          <div className="flex items-center gap-2">
            <CircleUser className="h-8 w-8 text-slate-500" />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-white px-2.5 py-2 text-xs">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Sesión activa
            </span>
            <span className="font-mono text-emerald-700">{user.role}</span>
          </div>
          <button onClick={onLogout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold hover:border-black">
            <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-black/40" onClick={onCloseMobile} aria-label="Cerrar menú" />
          <div className="absolute left-0 top-0 h-full">{content}</div>
        </div>
      )}
    </>
  )
}
