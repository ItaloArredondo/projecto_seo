"use client"

import { useEffect, useMemo, useState } from "react"
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  Check,
  Download,
  Eye,
  FileText,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react"
import { PDFDocument, StandardFonts, rgb } from "pdf-lib"
import type { Client, OptimizedCategory } from "@/lib/mock-data"
import {
  answerReportQuestion,
  generateSeoReport,
  type GeneratedSeoReport,
  type ReportPeriod,
} from "@/lib/report-engine"
import { PageHeader } from "./page-header"
import { useToast } from "./toast"

interface ChatMessage {
  id: number
  role: "user" | "assistant"
  text: string
}

function reportDates(period: ReportPeriod) {
  if (period === "Semanal") return { start: "2026-06-07", end: "2026-06-13" }
  if (period === "Mensual") return { start: "2026-05-01", end: "2026-06-13" }
  return { start: "2026-05-01", end: "2026-06-13" }
}

function ReportGenerator({
  categories,
  onClose,
  onGenerate,
}: {
  categories: OptimizedCategory[]
  onClose: () => void
  onGenerate: (options: {
    periodType: ReportPeriod
    periodStart: string
    periodEnd: string
    selectedUrls: string[]
  }) => void
}) {
  const [periodType, setPeriodType] = useState<ReportPeriod>("Mensual")
  const initial = reportDates("Mensual")
  const [periodStart, setPeriodStart] = useState(initial.start)
  const [periodEnd, setPeriodEnd] = useState(initial.end)
  const [onlyOptimizedInPeriod, setOnlyOptimizedInPeriod] = useState(true)

  const eligible = useMemo(
    () =>
      onlyOptimizedInPeriod
        ? categories.filter((category) => {
            const date = category.optimizadoEl.slice(0, 10)
            return date >= periodStart && date <= periodEnd
          })
        : categories,
    [categories, onlyOptimizedInPeriod, periodEnd, periodStart],
  )
  const [manualSelection, setManualSelection] = useState<string[] | null>(null)
  const selectedUrls = manualSelection ?? eligible.map((category) => category.url)

  function changePeriod(period: ReportPeriod) {
    const dates = reportDates(period)
    setPeriodType(period)
    setPeriodStart(dates.start)
    setPeriodEnd(dates.end)
    setManualSelection(null)
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold text-white">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Generar reporte automático
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              La IA analizará las URLs elegidas usando DataForSEO y su historial del keyword mapping.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-200">Período del reporte</span>
            <div className="grid grid-cols-3 gap-2">
              {(["Semanal", "Mensual", "Personalizado"] as ReportPeriod[]).map((period) => (
                <button
                  key={period}
                  onClick={() => changePeriod(period)}
                  className={`rounded-lg border px-3 py-2.5 text-sm ${
                    periodType === period
                      ? "border-indigo-500 bg-indigo-500/15 text-indigo-300"
                      : "border-slate-700 text-slate-400"
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-xs text-slate-400">Desde</span>
              <input
                type="date"
                value={periodStart}
                onChange={(event) => {
                  setPeriodStart(event.target.value)
                  setManualSelection(null)
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
            </label>
            <label>
              <span className="mb-1.5 block text-xs text-slate-400">Hasta</span>
              <input
                type="date"
                value={periodEnd}
                onChange={(event) => {
                  setPeriodEnd(event.target.value)
                  setManualSelection(null)
                }}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={onlyOptimizedInPeriod}
              onChange={(event) => {
                setOnlyOptimizedInPeriod(event.target.checked)
                setManualSelection(null)
              }}
              className="accent-indigo-500"
            />
            Incluir solo URLs cuya optimización fue registrada dentro del período
          </label>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">URLs optimizadas</span>
              <span className="text-xs text-slate-500">{selectedUrls.length} seleccionadas</span>
            </div>
            <div className="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/40 p-2">
              {eligible.map((category) => {
                const checked = selectedUrls.includes(category.url)
                return (
                  <label
                    key={category.url}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                      checked ? "border-indigo-500/50 bg-indigo-500/10" : "border-slate-800"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setManualSelection(
                          checked
                            ? selectedUrls.filter((url) => url !== category.url)
                            : [...selectedUrls, category.url],
                        )
                      }
                      className="mt-1 accent-indigo-500"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-slate-200">{category.categoria}</span>
                      <span className="block truncate font-mono text-xs text-indigo-300">{category.url}</span>
                      <span className="mt-1 block text-[11px] text-slate-500">
                        Optimizada el {new Date(category.optimizadoEl).toLocaleDateString("es-PE")} · {category.keywords.length} keywords
                      </span>
                    </span>
                  </label>
                )
              })}
              {!eligible.length && (
                <p className="p-5 text-center text-sm text-slate-500">
                  No hay URLs optimizadas dentro de estas fechas. Desactiva el filtro para incluir todo el mapping.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300">
            Cancelar
          </button>
          <button
            disabled={!selectedUrls.length}
            onClick={() => onGenerate({ periodType, periodStart, periodEnd, selectedUrls })}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            <Sparkles className="h-4 w-4" />
            Generar reporte
          </button>
        </div>
      </div>
    </div>
  )
}

async function downloadPdf(report: GeneratedSeoReport) {
  const pdf = await PDFDocument.create()
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  let page = pdf.addPage([595, 842])
  let y = 800
  const margin = 44

  function addPageIfNeeded(height = 20) {
    if (y - height < 44) {
      page = pdf.addPage([595, 842])
      y = 800
    }
  }

  function drawWrapped(text: string, size = 10, color = rgb(0.2, 0.24, 0.32), font = regular) {
    const maxWidth = 507
    const words = text.replace(/[^\x20-\x7EáéíóúÁÉÍÓÚñÑüÜ]/g, "").split(/\s+/)
    let line = ""
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(candidate, size) > maxWidth) {
        addPageIfNeeded(16)
        page.drawText(line, { x: margin, y, size, font, color })
        y -= size + 5
        line = word
      } else line = candidate
    }
    if (line) {
      addPageIfNeeded(16)
      page.drawText(line, { x: margin, y, size, font, color })
      y -= size + 8
    }
  }

  drawWrapped(report.title, 18, rgb(0.12, 0.16, 0.28), bold)
  drawWrapped(`${report.projectName} · ${report.domain}`, 11, rgb(0.31, 0.27, 0.9), bold)
  drawWrapped(`Período: ${report.periodStart} al ${report.periodEnd} · Generado: ${new Date(report.generatedAt).toLocaleString("es-PE")}`, 9)
  y -= 8
  drawWrapped("Resumen ejecutivo", 13, rgb(0.12, 0.16, 0.28), bold)
  drawWrapped(report.summary)

  for (const analysis of report.optimizedUrls) {
    addPageIfNeeded(110)
    y -= 8
    drawWrapped(`${analysis.verdict}: ${analysis.categoria}`, 12, analysis.verdict === "Mejoró" ? rgb(0.03, 0.55, 0.36) : rgb(0.8, 0.18, 0.25), bold)
    drawWrapped(analysis.url, 9, rgb(0.31, 0.27, 0.9), bold)
    drawWrapped(`Posición promedio ${analysis.avgBefore.toFixed(1)} → ${analysis.avgCurrent.toFixed(1)} · Cambio neto ${analysis.netChange >= 0 ? "+" : ""}${analysis.netChange.toFixed(1)} · TOP 10: ${analysis.top10}`)
    drawWrapped(analysis.explanation)
    for (const keyword of analysis.keywords) {
      drawWrapped(`• ${keyword.keyword}: #${keyword.before} → #${keyword.current} (${keyword.change >= 0 ? "+" : ""}${keyword.change})`, 9)
    }
  }

  const bytes = await pdf.save()
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${report.id}_${report.projectId}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}

function ReportDetail({ report, onBack }: { report: GeneratedSeoReport; onBack: () => void }) {
  const notify = useToast()
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: `El reporte está listo. ${report.summary} Pregúntame por una URL, por las caídas o por la mejor oportunidad.`,
    },
  ])

  function ask() {
    if (!question.trim()) return
    const value = question.trim()
    setMessages((current) => [
      ...current,
      { id: Date.now(), role: "user", text: value },
      { id: Date.now() + 1, role: "assistant", text: answerReportQuestion(report, value) },
    ])
    setQuestion("")
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Volver a reportes
        </button>
        <button
          onClick={async () => {
            await downloadPdf(report)
            notify("PDF generado y descargado correctamente.")
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <Download className="h-4 w-4" />
          Descargar PDF
        </button>
      </div>

      <PageHeader title={report.title} subtitle={`${report.projectName} · ${report.periodStart} al ${report.periodEnd}`} />
      <div className="-mt-5 mb-5 flex items-center gap-2 text-xs text-slate-500">
        <Check className="h-3.5 w-3.5 text-emerald-400" />
        Fuente analítica: DataForSEO + Keyword Mapping importado
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Resumen ejecutivo
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{report.summary}</p>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-white">URLs optimizadas en este período</h2>
            <div className="space-y-3">
              {report.optimizedUrls.map((analysis) => {
                const improved = analysis.verdict === "Mejoró"
                const Icon = improved ? TrendingUp : TrendingDown
                return (
                  <article key={analysis.url} className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 p-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <Icon className={`h-5 w-5 ${improved ? "text-emerald-400" : "text-rose-400"}`} />
                          <h3 className="font-semibold text-white">{analysis.categoria}</h3>
                          <span className={`rounded-full px-2 py-0.5 text-xs ${improved ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
                            {analysis.verdict}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-xs text-indigo-300">{analysis.url}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Posición promedio</p>
                        <p className="font-semibold text-white">
                          {analysis.avgBefore.toFixed(1)} → {analysis.avgCurrent.toFixed(1)}
                          <span className={`ml-2 ${analysis.netChange >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            {analysis.netChange >= 0 ? "+" : ""}{analysis.netChange.toFixed(1)}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-sm leading-relaxed text-slate-300">{analysis.explanation}</p>
                      <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                        {[
                          ["Mejoraron", analysis.improved],
                          ["Empeoraron", analysis.declined],
                          ["Estables", analysis.stable],
                          ["TOP 10", analysis.top10],
                        ].map(([label, value]) => (
                          <div key={label} className="rounded-lg bg-slate-950/60 p-2">
                            <p className="text-slate-500">{label}</p>
                            <p className="mt-1 text-base font-semibold text-white">{value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left text-xs">
                          <thead className="text-slate-500">
                            <tr>
                              <th className="pb-2 font-medium">Keyword</th>
                              <th className="pb-2 font-medium">Intención</th>
                              <th className="pb-2 text-right font-medium">Volumen</th>
                              <th className="pb-2 text-center font-medium">Antes</th>
                              <th className="pb-2 text-center font-medium">Actual</th>
                              <th className="pb-2 text-right font-medium">Cambio</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800">
                            {analysis.keywords.map((keyword) => (
                              <tr key={keyword.keyword}>
                                <td className="py-2 text-slate-200">{keyword.keyword}</td>
                                <td className="py-2 text-slate-400">{keyword.intent}</td>
                                <td className="py-2 text-right text-slate-400">{keyword.volume.toLocaleString("es-PE")}</td>
                                <td className="py-2 text-center text-slate-500">#{keyword.before}</td>
                                <td className="py-2 text-center font-semibold text-white">#{keyword.current}</td>
                                <td className={`py-2 text-right font-semibold ${keyword.change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                                  {keyword.change >= 0 ? "+" : ""}{keyword.change}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-slate-800 bg-slate-900 xl:sticky xl:top-6">
          <div className="border-b border-slate-800 p-4">
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <MessageCircle className="h-4 w-4 text-indigo-400" />
              Pregunta sobre este reporte
            </h2>
            <p className="mt-1 text-xs text-slate-500">El chat usa solo la data incluida en el informe.</p>
          </div>
          <div className="max-h-[480px] space-y-3 overflow-y-auto p-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`rounded-xl px-3 py-2.5 text-sm leading-relaxed ${
                  message.role === "user" ? "ml-8 bg-indigo-600 text-white" : "mr-4 bg-slate-950 text-slate-300"
                }`}
              >
                {message.role === "assistant" && <Bot className="mb-1 h-4 w-4 text-indigo-400" />}
                {message.text}
              </div>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              ask()
            }}
            className="flex gap-2 border-t border-slate-800 p-3"
          >
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="¿Qué URL mejoró más?"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            />
            <button className="rounded-lg bg-indigo-600 p-2.5 text-white" aria-label="Enviar pregunta">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      </div>
    </div>
  )
}

export function ReportsHistory({
  project,
  categories,
}: {
  project: Client
  categories: OptimizedCategory[]
}) {
  const [showGenerator, setShowGenerator] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [reports, setReports] = useState<GeneratedSeoReport[]>([])
  const [activeReport, setActiveReport] = useState<GeneratedSeoReport | null>(null)
  const [storageReady, setStorageReady] = useState(false)

  useEffect(() => {
    setStorageReady(false)
    const stored = window.localStorage.getItem(`seo-reports:${project.id}`)
    if (stored) {
      try {
        setReports(JSON.parse(stored) as GeneratedSeoReport[])
      } catch {
        window.localStorage.removeItem(`seo-reports:${project.id}`)
        setReports([])
      }
    } else setReports([])
    setStorageReady(true)
  }, [project.id])

  useEffect(() => {
    if (!storageReady) return
    window.localStorage.setItem(`seo-reports:${project.id}`, JSON.stringify(reports))
  }, [project.id, reports, storageReady])

  if (activeReport) return <ReportDetail report={activeReport} onBack={() => setActiveReport(null)} />

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Reportes"
          subtitle={`${project.name} · Genera, visualiza y descarga análisis SEO con IA`}
        />
        <button
          onClick={() => setShowGenerator(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          Nuevo reporte
        </button>
      </div>

      <h2 className="mb-3 text-sm font-medium text-slate-400">Plantillas</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Reporte mensual", "KPIs, tráfico y URLs optimizadas del último mes."],
          ["Reporte semanal", "Variaciones recientes de posiciones y oportunidades."],
          ["Análisis de optimizaciones", "Explica por qué cada URL mejoró o empeoró."],
        ].map(([title, description]) => (
          <button
            key={title}
            onClick={() => setShowGenerator(true)}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-left hover:border-indigo-500/50"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15">
              <FileText className="h-4 w-4 text-indigo-400" />
            </span>
            <h3 className="mt-3 font-semibold text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-400">{description}</p>
            <span className="mt-4 block text-xs font-medium text-indigo-400">Generar →</span>
          </button>
        ))}
      </div>

      <h2 className="mb-3 mt-7 text-sm font-medium text-slate-400">Historial</h2>
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        {reports.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/40 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Reporte</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Período</th>
                  <th className="px-4 py-3 font-medium">URLs</th>
                  <th className="px-4 py-3 font-medium">Generado</th>
                  <th className="px-4 py-3 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {reports.map((report) => (
                  <tr key={report.id} className="hover:bg-slate-800/35">
                    <td className="px-4 py-3 font-medium text-slate-200">{report.title}</td>
                    <td className="px-4 py-3 text-slate-400">{report.periodType}</td>
                    <td className="px-4 py-3 text-slate-400">{report.periodStart} → {report.periodEnd}</td>
                    <td className="px-4 py-3 text-slate-400">{report.optimizedUrls.length}</td>
                    <td className="px-4 py-3 text-slate-400">{new Date(report.generatedAt).toLocaleString("es-PE")}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setActiveReport(report)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Ver
                        </button>
                        <button
                          onClick={() => void downloadPdf(report)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">Todavía no hay reportes para este proyecto.</p>
            <button onClick={() => setShowGenerator(true)} className="mt-3 text-sm font-medium text-indigo-400">
              Generar el primero
            </button>
          </div>
        )}
      </div>

      {isGenerating && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/80">
          <div className="rounded-xl border border-indigo-500/30 bg-slate-900 p-6 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-indigo-400" />
            <p className="mt-3 font-medium text-white">Analizando keyword mapping...</p>
            <p className="mt-1 text-xs text-slate-500">Comparando posiciones y redactando explicaciones.</p>
          </div>
        </div>
      )}

      {showGenerator && (
        <ReportGenerator
          categories={categories}
          onClose={() => setShowGenerator(false)}
          onGenerate={(options) => {
            setShowGenerator(false)
            setIsGenerating(true)
            window.setTimeout(() => {
              const selected = categories.filter((category) => options.selectedUrls.includes(category.url))
              const report = generateSeoReport({
                project,
                categories: selected,
                periodType: options.periodType,
                periodStart: options.periodStart,
                periodEnd: options.periodEnd,
              })
              setReports((current) => [report, ...current])
              setActiveReport(report)
              setIsGenerating(false)
            }, 1100)
          }}
        />
      )}
    </div>
  )
}
