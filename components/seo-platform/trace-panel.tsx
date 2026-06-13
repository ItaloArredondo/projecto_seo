"use client"

import { Lock, ShieldCheck, Network, Database } from "lucide-react"
import type { AgentLogPayload } from "@/lib/seo-engine"

function SecurityBadge({
  icon: Icon,
  label,
}: {
  icon: typeof Lock
  label: string
}) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-slate-800 bg-slate-950/60 px-2.5 py-2">
      <span className="flex h-6 w-6 items-center justify-center rounded bg-emerald-500/15">
        <Icon className="h-3.5 w-3.5 text-emerald-400" />
      </span>
      <span className="text-[11px] leading-tight text-slate-300">{label}</span>
      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500" />
    </div>
  )
}

export function TracePanel({ lastLog }: { lastLog: AgentLogPayload | null }) {
  return (
    <aside className="flex h-full flex-col gap-4 border-l border-slate-800 bg-slate-900 p-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-200">Trazabilidad Técnica</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Capítulo 4.3.7 · Detrás de escena del sistema
        </p>
      </div>

      {/* Capa de almacenamiento persistente */}
      <div>
        <h4 className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Database className="h-3.5 w-3.5 text-indigo-400" />
          INSERT → Supabase · tabla agent_logs
        </h4>
        <pre className="max-h-72 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
          {lastLog
            ? JSON.stringify(lastLog, null, 2)
            : "// Aún no hay registros.\n// Envía una consulta al asistente para\n// poblar el log de auditoría."}
        </pre>
      </div>

      {/* Protocolos de seguridad */}
      <div>
        <h4 className="mb-2 text-xs font-medium text-slate-400">Protocolos de Seguridad activos</h4>
        <div className="space-y-2">
          <SecurityBadge icon={Lock} label="Encriptación AES-256 (tokens a nivel de columna)" />
          <SecurityBadge icon={ShieldCheck} label="Aislamiento por Row Level Security (RLS)" />
          <SecurityBadge icon={Network} label="Comunicación bajo TLS 1.3" />
        </div>
      </div>
    </aside>
  )
}
