"use client"

import { Fragment, useMemo, useRef, useState } from "react"
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  FileSpreadsheet,
  Search,
  Upload,
} from "lucide-react"
import * as XLSX from "xlsx"
import type { Client, KwIntent, MappedKeyword, OptimizedCategory } from "@/lib/mock-data"
import { PageHeader } from "./page-header"

type TimeView = "daily" | "weekly" | "monthly"
type MappingFilter = "Todas" | "Principal" | "Secundaria"

const numberFmt = new Intl.NumberFormat("es-PE")

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

function dateColumns(view: TimeView, anchor: string, count: number) {
  const base = new Date(`${anchor}T12:00:00`)
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(base)
    const reverseIndex = count - index - 1
    if (view === "daily") date.setDate(base.getDate() - reverseIndex)
    if (view === "weekly") date.setDate(base.getDate() - reverseIndex * 7)
    if (view === "monthly") date.setMonth(base.getMonth() - reverseIndex)
    return isoDate(date)
  })
}

function formatColumn(date: string, view: TimeView) {
  const value = new Date(`${date}T12:00:00`)
  if (view === "daily") {
    return value.toLocaleDateString("es-PE", { day: "2-digit", month: "short" }).toUpperCase()
  }
  if (view === "weekly") {
    return `SEM ${value.toLocaleDateString("es-PE", { day: "2-digit", month: "short" }).toUpperCase()}`
  }
  return value.toLocaleDateString("es-PE", { month: "short", year: "2-digit" }).toUpperCase()
}

function keywordSeed(keyword: string) {
  return keyword.split("").reduce((total, character) => total + character.charCodeAt(0), 0)
}

function positionFor(keyword: MappedKeyword, date: string, index: number, total: number) {
  const history = keyword.positionHistory
  if (history && history[date] !== undefined) return history[date]

  const progress = total <= 1 ? 1 : index / (total - 1)
  const baseline = keyword.posAntes + (keyword.posActual - keyword.posAntes) * progress
  const variation = ((keywordSeed(keyword.keyword) + index) % 3) - 1
  return Math.max(1, Math.round(baseline + variation))
}

function statusClass(current: number, previous: number | undefined) {
  if (previous === undefined || current === previous) return "border-amber-400/40 bg-amber-400/10 text-amber-300"
  if (current < previous) return "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
  return "border-rose-400/40 bg-rose-400/10 text-rose-300"
}

function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ")
}

function parsePositionDate(header: string) {
  const value = header.trim()
  const isoMatch = value.match(/^\d{4}-\d{2}-\d{2}$/)
  if (isoMatch) return value
  const latinMatch = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
  if (latinMatch) {
    return `${latinMatch[3]}-${latinMatch[2].padStart(2, "0")}-${latinMatch[1].padStart(2, "0")}`
  }
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : isoDate(parsed)
}

function buildCategories(rows: Record<string, unknown>[]) {
  if (!rows.length) throw new Error("El archivo no contiene filas.")
  const headers = Object.keys(rows[0])
  const byNormalized = new Map(headers.map((header) => [normalizeHeader(header), header]))
  const required = ["URL", "KEYWORD", "TIPO", "VOL", "INTEN"]
  const missing = required.filter((header) => !byNormalized.has(header))
  if (missing.length) throw new Error(`Faltan columnas obligatorias: ${missing.join(", ")}.`)

  const dateHeaders = headers
    .map((header) => ({ header, date: parsePositionDate(header) }))
    .filter((item): item is { header: string; date: string } => Boolean(item.date))
    .sort((a, b) => a.date.localeCompare(b.date))
  if (!dateHeaders.length) {
    throw new Error("Agrega al menos una columna de posición con fecha, por ejemplo 2026-06-01.")
  }

  const groups = new Map<string, MappedKeyword[]>()
  for (const row of rows) {
    const get = (name: string) => row[byNormalized.get(name) ?? ""]
    const url = String(get("URL") ?? "").trim()
    const keyword = String(get("KEYWORD") ?? "").trim()
    if (!url || !keyword) continue

    const rawType = normalizeHeader(String(get("TIPO") ?? "SECUNDARIA"))
    const type = rawType.startsWith("PRINCIPAL") ? "Principal" : "Secundaria"
    const rawIntent = normalizeHeader(String(get("INTEN") ?? "INFORMACIONAL"))
    const intent: KwIntent = rawIntent.startsWith("TRANS")
      ? "Transaccional"
      : rawIntent.startsWith("COM")
        ? "Comercial"
        : "Informacional"
    const positionHistory: Record<string, number> = Object.fromEntries(
      dateHeaders
        .map(({ header, date }) => [date, Number(row[header])] as [string, number])
        .filter(([, position]) => Number.isFinite(position) && Number(position) > 0),
    )
    const positions = Object.entries(positionHistory).sort(([a], [b]) => a.localeCompare(b))
    if (!positions.length) continue

    const mapped: MappedKeyword = {
      keyword,
      url,
      intent,
      volumen: Number(get("VOL")) || 0,
      tipo: type,
      posAntes: positions[0][1],
      posActual: positions[positions.length - 1][1],
      positionHistory,
    }
    groups.set(url, [...(groups.get(url) ?? []), mapped])
  }

  if (!groups.size) throw new Error("No se encontraron filas válidas con URL, keyword y posiciones.")
  return [...groups.entries()].map(([url, keywords]) => ({
    categoria: url.split("/").filter(Boolean).pop()?.replace(/[-_]/g, " ") || "Página",
    url,
    optimizadoEl: dateHeaders[0].date,
    acciones: ["Keyword mapping importado desde archivo"],
    keywords,
  }))
}

export function KeywordMapping({
  project,
  categories,
  onImport,
}: {
  project: Client
  categories: OptimizedCategory[]
  onImport: (categories: OptimizedCategory[]) => void
}) {
  const [query, setQuery] = useState("")
  const [mappingFilter, setMappingFilter] = useState<MappingFilter>("Todas")
  const [intentFilter, setIntentFilter] = useState<"Todas" | KwIntent>("Todas")
  const [view, setView] = useState<TimeView>("monthly")
  const [anchorDate, setAnchorDate] = useState("2026-06-13")
  const [columnCount, setColumnCount] = useState(5)
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(categories.map((item) => item.url)))
  const [importMessage, setImportMessage] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const columns = useMemo(() => dateColumns(view, anchorDate, columnCount), [view, anchorDate, columnCount])

  const visibleCategories = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("es")
    return categories
      .map((category) => ({
        ...category,
        keywords: category.keywords.filter((keyword) => {
          const matchesQuery =
            !normalized ||
            keyword.keyword.toLocaleLowerCase("es").includes(normalized) ||
            category.url.toLocaleLowerCase("es").includes(normalized)
          const matchesType = mappingFilter === "Todas" || keyword.tipo === mappingFilter
          const matchesIntent = intentFilter === "Todas" || keyword.intent === intentFilter
          return matchesQuery && matchesType && matchesIntent
        }),
      }))
      .filter((category) => category.keywords.length > 0)
  }, [categories, intentFilter, mappingFilter, query])

  const totalKeywords = visibleCategories.reduce((total, category) => total + category.keywords.length, 0)

  function toggle(url: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(url)) next.delete(url)
      else next.add(url)
      return next
    })
  }

  async function importFile(file: File) {
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" })
      const imported = buildCategories(rows)
      onImport(imported)
      setExpanded(new Set(imported.map((item) => item.url)))
      setImportMessage(`${imported.length} URLs y ${imported.flatMap((item) => item.keywords).length} keywords importadas.`)
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : "No se pudo leer el archivo.")
    } finally {
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Keyword Mapping e historial de rankings"
        subtitle={`${project.name} · Mapa de palabras clave por URL con seguimiento diario, semanal y mensual`}
      />

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por keyword o URL..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-slate-200 outline-none focus:border-indigo-500"
            />
          </label>

          <select
            value={mappingFilter}
            onChange={(event) => setMappingFilter(event.target.value as MappingFilter)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200"
          >
            <option>Todas</option>
            <option>Principal</option>
            <option>Secundaria</option>
          </select>

          <select
            value={intentFilter}
            onChange={(event) => setIntentFilter(event.target.value as typeof intentFilter)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200"
          >
            <option>Todas</option>
            <option>Transaccional</option>
            <option>Comercial</option>
            <option>Informacional</option>
          </select>

          <button
            onClick={() =>
              setExpanded(
                expanded.size === visibleCategories.length
                  ? new Set()
                  : new Set(visibleCategories.map((item) => item.url)),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
          >
            <ChevronsUpDown className="h-4 w-4" />
            {expanded.size ? "Contraer" : "Expandir"} todo
          </button>

          <div className="flex rounded-lg border border-slate-700 bg-slate-950 p-1">
            {(["daily", "weekly", "monthly"] as const).map((option) => (
              <button
                key={option}
                onClick={() => setView(option)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  view === option ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {option === "daily" ? "Diaria" : option === "weekly" ? "Semanal" : "Mensual"}
              </button>
            ))}
          </div>

          <label className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="date"
              value={anchorDate}
              onChange={(event) => setAnchorDate(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3 text-sm text-slate-200"
            />
          </label>

          <select
            value={columnCount}
            onChange={(event) => setColumnCount(Number(event.target.value))}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-200"
            aria-label="Cantidad de columnas"
          >
            {[3, 4, 5, 6].map((count) => <option key={count} value={count}>{count} cols</option>)}
          </select>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void importFile(file)
            }}
          />
          <button
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Upload className="h-4 w-4" />
            Importar CSV / Excel
          </button>
        </div>

        {importMessage && (
          <p className={`mt-2 text-xs ${importMessage.includes("importadas") ? "text-emerald-400" : "text-rose-400"}`}>
            {importMessage}
          </p>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="min-w-72 px-4 py-3 font-medium">URL / Keyword</th>
                <th className="px-3 py-3 font-medium">Tipo</th>
                <th className="px-3 py-3 text-right font-medium">Vol.</th>
                <th className="px-3 py-3 font-medium">Intención</th>
                {columns.map((column, index) => (
                  <th
                    key={column}
                    className={`px-3 py-3 text-center font-medium ${
                      index === columns.length - 1 ? "bg-indigo-500/10 text-indigo-300" : ""
                    }`}
                  >
                    {formatColumn(column, view)}
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">Δ Neto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {visibleCategories.map((category) => {
                const isExpanded = expanded.has(category.url)
                return (
                  <Fragment key={category.url}>
                    <tr className="bg-slate-950/30 hover:bg-slate-800/50">
                      <td className="px-4 py-3">
                        <button onClick={() => toggle(category.url)} className="flex items-center gap-2 text-left">
                          {isExpanded ? <ChevronDown className="h-4 w-4 text-slate-500" /> : <ChevronRight className="h-4 w-4 text-slate-500" />}
                          <span>
                            <span className="block font-mono text-xs font-semibold text-indigo-300">{category.url}</span>
                            <span className="block text-[11px] text-slate-500">{category.keywords.length} keywords mapeadas</span>
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-3 text-xs text-slate-500">URL</td>
                      <td colSpan={columns.length + 4} />
                    </tr>
                    {isExpanded &&
                      category.keywords.map((keyword) => {
                        const positions = columns.map((column, index) => positionFor(keyword, column, index, columns.length))
                        const delta = positions[0] - positions[positions.length - 1]
                        return (
                          <tr key={`${category.url}-${keyword.keyword}`} className="hover:bg-slate-800/35">
                            <td className="px-4 py-3 pl-12 font-medium text-slate-200">{keyword.keyword}</td>
                            <td className="px-3 py-3">
                              <span className={`rounded-full px-2 py-1 text-[11px] ${
                                keyword.tipo === "Principal"
                                  ? "bg-indigo-500/15 text-indigo-300"
                                  : "bg-violet-500/15 text-violet-300"
                              }`}>
                                {keyword.tipo}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-right tabular-nums text-slate-400">{numberFmt.format(keyword.volumen)}</td>
                            <td className="px-3 py-3 text-xs text-slate-400">{keyword.intent}</td>
                            {positions.map((position, index) => (
                              <td key={columns[index]} className={`px-3 py-3 text-center ${index === positions.length - 1 ? "bg-indigo-500/5" : ""}`}>
                                <span className={`inline-flex min-w-12 justify-center rounded-lg border px-2 py-1 text-xs font-semibold ${statusClass(position, positions[index - 1])}`}>
                                  {position < (positions[index - 1] ?? position) ? "↑" : position > (positions[index - 1] ?? position) ? "↓" : "="} {position}
                                </span>
                              </td>
                            ))}
                            <td className="px-4 py-3 text-right">
                              <span className={`font-semibold ${delta > 0 ? "text-emerald-400" : delta < 0 ? "text-rose-400" : "text-slate-500"}`}>
                                {delta > 0 ? `↗ +${delta}` : delta < 0 ? `↘ ${delta}` : "= 0"}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-4 py-3 text-xs text-slate-500">
          <span>{totalKeywords} keywords · {visibleCategories.length} URLs</span>
          <span className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            Columnas requeridas: URL, KEYWORD, TIPO, VOL, INTEN y una o más fechas de posición.
          </span>
        </div>
      </div>
    </div>
  )
}
