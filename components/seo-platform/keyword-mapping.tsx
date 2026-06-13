"use client"

import { useMemo, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  KeyRound,
  Link2,
  Minus,
  Search,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react"
import { CLIENTS, getKeywordMapping } from "@/lib/mock-data"
import { ClientSelect } from "./client-select"
import { PageHeader } from "./page-header"

const numberFmt = new Intl.NumberFormat("es-PE")

function positionStyle(delta: number) {
  if (delta > 0) return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
  if (delta < 0) return "bg-rose-500/15 text-rose-300 ring-rose-500/30"
  return "bg-slate-800 text-slate-400 ring-slate-700"
}

export function KeywordMapping() {
  const [clientId, setClientId] = useState(CLIENTS[0].id)
  const [query, setQuery] = useState("")
  const categories = useMemo(() => getKeywordMapping(clientId), [clientId])

  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("es")
    if (!normalized) return categories
    return categories
      .map((category) => ({
        ...category,
        keywords: category.keywords.filter(
          (keyword) =>
            keyword.keyword.toLocaleLowerCase("es").includes(normalized) ||
            category.categoria.toLocaleLowerCase("es").includes(normalized) ||
            category.url.toLocaleLowerCase("es").includes(normalized),
        ),
      }))
      .filter((category) => category.keywords.length > 0)
  }, [categories, query])

  const summary = useMemo(() => {
    const rows = categories.flatMap((category) => category.keywords)
    const averageBefore = rows.reduce((total, row) => total + row.posAntes, 0) / rows.length
    const averageNow = rows.reduce((total, row) => total + row.posActual, 0) / rows.length
    return {
      urls: categories.length,
      keywords: rows.length,
      improved: rows.filter((row) => row.posActual < row.posAntes).length,
      top10: rows.filter((row) => row.posActual <= 10).length,
      gain: averageBefore - averageNow,
    }
  }, [categories])

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Keyword Mapping y evolución mensual"
        subtitle="Seguimiento antes vs. después de las categorías optimizadas hace aproximadamente un mes"
      />

      <div className="mb-5 grid gap-3 lg:grid-cols-[minmax(260px,420px)_1fr]">
        <ClientSelect value={clientId} onChange={setClientId} />
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar categoría, URL o palabra clave..."
            className="h-full min-h-10 w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-500"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "URLs optimizadas", value: summary.urls, icon: Link2 },
          { label: "Keywords mapeadas", value: summary.keywords, icon: KeyRound },
          { label: "Keywords mejoradas", value: summary.improved, icon: ArrowUp },
          { label: "Keywords en TOP 10", value: summary.top10, icon: Target },
          { label: "Ganancia promedio", value: `+${summary.gain.toFixed(1)} pos.`, icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">{item.label}</span>
                <Icon className="h-4 w-4 text-indigo-400" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-slate-100">{item.value}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-5 space-y-4">
        {visibleCategories.map((category) => (
          <section key={category.url} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <div className="border-b border-slate-800 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">{category.categoria}</h2>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-indigo-300">
                    <Link2 className="h-3.5 w-3.5" />
                    {category.url}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-300 ring-1 ring-inset ring-indigo-500/25">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Optimizada el {new Date(category.optimizadoEl).toLocaleDateString("es-PE")}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {category.acciones.map((action) => (
                  <span
                    key={action}
                    className="inline-flex items-center gap-1.5 rounded-md bg-slate-950/70 px-2 py-1 text-[11px] text-slate-300"
                  >
                    <Wrench className="h-3 w-3 text-slate-500" />
                    {action}
                  </span>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-800 bg-slate-950/40 text-[11px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Palabra clave</th>
                    <th className="px-3 py-3 font-medium">Tipo</th>
                    <th className="px-3 py-3 font-medium">Intención</th>
                    <th className="px-3 py-3 text-right font-medium">Volumen</th>
                    <th className="px-3 py-3 text-center font-medium">Hace 1 mes</th>
                    <th className="px-3 py-3 text-center font-medium">Actual</th>
                    <th className="px-4 py-3 text-right font-medium">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {category.keywords.map((keyword) => {
                    const delta = keyword.posAntes - keyword.posActual
                    const DeltaIcon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : Minus
                    return (
                      <tr key={keyword.keyword} className="hover:bg-slate-800/35">
                        <td className="px-4 py-3 font-medium text-slate-200">{keyword.keyword}</td>
                        <td className="px-3 py-3 text-xs text-slate-400">{keyword.tipo}</td>
                        <td className="px-3 py-3 text-xs text-slate-400">{keyword.intent}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-400">
                          {numberFmt.format(keyword.volumen)}
                        </td>
                        <td className="px-3 py-3 text-center tabular-nums text-slate-500">
                          #{keyword.posAntes}
                        </td>
                        <td className="px-3 py-3 text-center tabular-nums font-semibold text-slate-100">
                          #{keyword.posActual}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ring-1 ring-inset ${positionStyle(delta)}`}
                          >
                            <DeltaIcon className="h-3 w-3" />
                            {delta > 0 ? `+${delta} posiciones` : `${delta} posiciones`}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}

        {visibleCategories.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-10 text-center">
            <CheckCircle2 className="mx-auto h-6 w-6 text-slate-500" />
            <p className="mt-2 text-sm text-slate-400">No hay coincidencias para la búsqueda.</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Datos simulados del MVP. La versión productiva debe obtener snapshots históricos desde GSC mediante MCP
        y cruzarlos con conversiones e ingresos de GA4.
      </p>
    </div>
  )
}
