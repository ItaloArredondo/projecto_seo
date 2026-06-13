"use client"

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { Cpu, Timer, AlertTriangle, CheckCircle2 } from "lucide-react"
import {
  AGENT_LOGS,
  TOKEN_USAGE_BY_DAY,
  LATENCY_BY_AGENT,
} from "@/lib/mock-data"
import { PageHeader } from "./page-header"

const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid #1e293b",
  borderRadius: "0.5rem",
  color: "#e2e8f0",
  fontSize: "12px",
}

const numberFmt = new Intl.NumberFormat("es-PE")

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Cpu
  label: string
  value: string
  accent: string
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${accent}`}>
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className="text-xl font-semibold text-slate-100">{value}</p>
        </div>
      </div>
    </div>
  )
}

export function AgentMonitor() {
  const totalIn = TOKEN_USAGE_BY_DAY.reduce((a, b) => a + b.entrada, 0)
  const totalOut = TOKEN_USAGE_BY_DAY.reduce((a, b) => a + b.salida, 0)
  const avgLatency = Math.round(
    LATENCY_BY_AGENT.reduce((a, b) => a + b.latencia, 0) / LATENCY_BY_AGENT.length,
  )
  const errorCount = AGENT_LOGS.filter((l) => l.error_message).length

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Panel Técnico del Administrador"
        subtitle="CU-06 · Monitor de Agentes IA · Auditoría de tokens, latencia y errores (Claude Sonnet 4.x)"
      />

      {/* Estadísticas */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Cpu}
          label="Tokens de entrada (semana)"
          value={numberFmt.format(totalIn)}
          accent="bg-indigo-600/15 text-indigo-400"
        />
        <StatCard
          icon={Cpu}
          label="Tokens de salida (semana)"
          value={numberFmt.format(totalOut)}
          accent="bg-emerald-500/15 text-emerald-400"
        />
        <StatCard
          icon={Timer}
          label="Latencia promedio backend"
          value={`${numberFmt.format(avgLatency)} ms`}
          accent="bg-amber-500/15 text-amber-400"
        />
        <StatCard
          icon={AlertTriangle}
          label="Errores registrados"
          value={String(errorCount)}
          accent="bg-rose-500/15 text-rose-400"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Consumo de tokens */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-200">
            Consumo de Tokens (entrada / salida)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">Claude Sonnet 4.x · últimos 7 días</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={TOKEN_USAGE_BY_DAY} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="dia" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => numberFmt.format(Number(v))} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="entrada" name="Entrada" fill="#6366f1" radius={[3, 3, 0, 0]} />
                <Bar dataKey="salida" name="Salida" fill="#34d399" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Latencia por agente */}
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-200">Latencia promedio por Agente</h3>
          <p className="mt-0.5 text-xs text-slate-500">Pipeline Extractor → Analista → Redactor (ms)</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={LATENCY_BY_AGENT}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v}ms`} />
                <YAxis type="category" dataKey="agente" stroke="#64748b" fontSize={11} width={70} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${numberFmt.format(Number(v))} ms`} />
                <Bar dataKey="latencia" name="Latencia" fill="#f59e0b" radius={[0, 3, 3, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Logs históricos */}
      <div className="mt-6 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-200">Logs históricos del sistema · agent_logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/40 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Log ID</th>
                <th className="px-4 py-3 font-medium">Reporte</th>
                <th className="px-4 py-3 font-medium">Agente</th>
                <th className="px-4 py-3 font-medium">Tokens (in/out)</th>
                <th className="px-4 py-3 font-medium">Latencia</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {AGENT_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{log.id}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{log.reportId}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-indigo-600/15 px-2 py-0.5 text-xs text-indigo-300">
                      {log.agent_role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">
                    {numberFmt.format(log.input_tokens)} / {numberFmt.format(log.output_tokens)}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{numberFmt.format(log.latency_ms)} ms</td>
                  <td className="px-4 py-3">
                    {log.error_message ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-rose-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {log.error_message}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        OK
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
