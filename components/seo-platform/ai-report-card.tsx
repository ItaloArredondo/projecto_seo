"use client"

import {
  FileText,
  Search,
  TrendingUp,
  Briefcase,
  ListChecks,
  Map,
  ArrowUp,
  ArrowDown,
  Minus,
  Wrench,
} from "lucide-react"
import type { AiReport, MappingBlock } from "@/lib/seo-engine"

const numberFmt = new Intl.NumberFormat("es-PE")

function intentClass(intent: string) {
  if (intent === "Transaccional") return "bg-emerald-500/15 text-emerald-300"
  if (intent === "Comercial") return "bg-amber-500/15 text-amber-300"
  return "bg-sky-500/15 text-sky-300"
}

function MappingTable({ block }: { block: MappingBlock }) {
  const fecha = new Date(block.optimizadoEl).toLocaleDateString("es-PE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  return (
    <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950/50">
      <div className="border-b border-slate-800 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Map className="h-4 w-4 text-indigo-400" />
          <span className="text-sm font-semibold text-slate-200">{block.categoria}</span>
          <span className="rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            {block.url}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">Optimizado el {fecha}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {block.acciones.map((a) => (
            <span
              key={a}
              className="inline-flex items-center gap-1 rounded-md bg-slate-800/70 px-1.5 py-0.5 text-[10px] text-slate-300"
            >
              <Wrench className="h-2.5 w-2.5 text-slate-500" />
              {a}
            </span>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2 font-medium">Keyword</th>
              <th className="px-2 py-2 font-medium">Intención</th>
              <th className="px-2 py-2 text-right font-medium">Vol.</th>
              <th className="px-2 py-2 text-center font-medium">Antes</th>
              <th className="px-2 py-2 text-center font-medium">Actual</th>
              <th className="px-3 py-2 text-right font-medium">Δ Pos.</th>
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r) => {
              const Icon = r.delta > 0 ? ArrowUp : r.delta < 0 ? ArrowDown : Minus
              const color =
                r.delta > 0 ? "text-emerald-400" : r.delta < 0 ? "text-red-400" : "text-slate-500"
              return (
                <tr key={r.keyword} className="border-b border-slate-800/60 last:border-0">
                  <td className="px-3 py-2">
                    <span className="font-medium text-slate-200">{r.keyword}</span>
                    <span className="ml-1.5 text-[10px] text-slate-500">{r.tipo}</span>
                  </td>
                  <td className="px-2 py-2">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] ${intentClass(r.intent)}`}>
                      {r.intent}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums text-slate-400">
                    {numberFmt.format(r.volumen)}
                  </td>
                  <td className="px-2 py-2 text-center tabular-nums text-slate-500">#{r.posAntes}</td>
                  <td className="px-2 py-2 text-center tabular-nums font-semibold text-slate-200">
                    #{r.posActual}
                  </td>
                  <td className={`px-3 py-2 text-right tabular-nums font-semibold ${color}`}>
                    <span className="inline-flex items-center gap-0.5">
                      <Icon className="h-3 w-3" />
                      {r.delta > 0 ? `+${r.delta}` : r.delta}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const SECTIONS = [
  { key: "resumenEjecutivo", title: "Resumen Ejecutivo", icon: FileText },
  { key: "analisisPosicionamiento", title: "Análisis de Posicionamiento", icon: Search },
  { key: "analisisTrafico", title: "Análisis de Tráfico", icon: TrendingUp },
  { key: "impactoNegocio", title: "Impacto en Negocio", icon: Briefcase },
] as const

export function AiReportCard({ report }: { report: AiReport }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Respuesta estructurada (JSON) renderizada · Claude Sonnet 4.x
      </div>

      {SECTIONS.map((s) => {
        const Icon = s.icon
        return (
          <div key={s.key} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Icon className="h-4 w-4 text-indigo-400" />
              {s.title}
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{report[s.key]}</p>
          </div>
        )
      })}

      {report.keywordMapping && report.keywordMapping.length > 0 && (
        <div className="space-y-2">
          <h4 className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-200">
            <Map className="h-4 w-4 text-indigo-400" />
            Evolución del Keyword Mapping (desde la optimización)
          </h4>
          {report.keywordMapping.map((block) => (
            <MappingTable key={block.categoria} block={block} />
          ))}
        </div>
      )}

      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
          <ListChecks className="h-4 w-4" />
          Recomendaciones Prioritarias
        </h4>
        <ul className="mt-2 space-y-1.5">
          {report.recomendaciones.map((r, i) => (
            <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-300">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-semibold text-emerald-400">
                {i + 1}
              </span>
              {r}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
