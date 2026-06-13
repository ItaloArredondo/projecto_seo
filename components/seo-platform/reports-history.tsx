"use client"

import { FileText, FileSpreadsheet, Download } from "lucide-react"
import { REPORTS, getKpis, getKeywordMapping, type ReportRow } from "@/lib/mock-data"
import { PageHeader } from "./page-header"
import { useToast } from "./toast"

const STATUS_STYLES: Record<ReportRow["status"], string> = {
  completed: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
  processing: "bg-indigo-500/15 text-indigo-400 ring-indigo-500/30",
  pending: "bg-amber-500/15 text-amber-400 ring-amber-500/30",
  error: "bg-rose-500/15 text-rose-400 ring-rose-500/30",
}

const STATUS_LABEL: Record<ReportRow["status"], string> = {
  completed: "Completado",
  processing: "Procesando",
  pending: "Pendiente",
  error: "Error",
}

function downloadBlob(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function buildPdfReport(r: ReportRow): string {
  const k = getKpis(r.clientId)
  const mapping = getKeywordMapping(r.clientId)
  const mappingText = mapping
    .flatMap((category) =>
      category.keywords.map(
        (keyword) =>
          `${category.categoria}: ${keyword.keyword} #${keyword.posAntes} a #${keyword.posActual} (+${keyword.posAntes - keyword.posActual})`,
      ),
    )
    .join(" | ")
  // PDF mínimo válido generado dinámicamente (simula salida de ReportLab)
  const text = [
    `Enova Agency S.A.C. - Reporte SEO ${r.id}`,
    `Cliente: ${r.clientName}`,
    `Periodo: ${r.period_start} a ${r.period_end}`,
    `Clics Organicos: ${k.clicsOrganicos.value}`,
    `Impresiones: ${k.impresiones.value}`,
    `Posicion Promedio: ${k.posicionPromedio.value}`,
    `Conversiones: ${k.conversiones.value}`,
    `Ingresos: S/ ${k.ingresos.value}`,
    `Keyword Mapping: ${mappingText}`,
  ].join("  -  ")

  const lines = [
    "%PDF-1.4",
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length 100 >> stream`,
    `BT /F1 11 Tf 40 740 Td (${text.replace(/[()\\]/g, "")}) Tj ET`,
    "endstream endobj",
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "trailer << /Root 1 0 R >>",
    "%%EOF",
  ]
  return lines.join("\n")
}

function buildExcelReport(r: ReportRow): string {
  const k = getKpis(r.clientId)
  const mapping = getKeywordMapping(r.clientId)
  // CSV compatible con Excel (simula salida de OpenPyXL)
  const kpiRows = [
    "Metrica,Valor,WoW (%),MoM (%)",
    `Clics Organicos,${k.clicsOrganicos.value},${k.clicsOrganicos.wow},${k.clicsOrganicos.mom}`,
    `Impresiones,${k.impresiones.value},${k.impresiones.wow},${k.impresiones.mom}`,
    `Posicion Promedio,${k.posicionPromedio.value},${k.posicionPromedio.wow},${k.posicionPromedio.mom}`,
    `Sesiones,${k.sesiones.value},${k.sesiones.wow},${k.sesiones.mom}`,
    `Conversiones,${k.conversiones.value},${k.conversiones.wow},${k.conversiones.mom}`,
    `Ingresos (PEN),${k.ingresos.value},${k.ingresos.wow},${k.ingresos.mom}`,
  ]
  const mappingRows = [
    "",
    "Categoria,URL,Optimizado el,Keyword,Tipo,Intencion,Volumen,Posicion antes,Posicion actual,Posiciones ganadas",
    ...mapping.flatMap((category) =>
      category.keywords.map((keyword) =>
        [
          category.categoria,
          category.url,
          category.optimizadoEl.slice(0, 10),
          keyword.keyword,
          keyword.tipo,
          keyword.intent,
          keyword.volumen,
          keyword.posAntes,
          keyword.posActual,
          keyword.posAntes - keyword.posActual,
        ]
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      ),
    ),
  ]
  return [...kpiRows, ...mappingRows].join("\n")
}

export function ReportsHistory() {
  const notify = useToast()

  function handlePdf(r: ReportRow) {
    downloadBlob(buildPdfReport(r), `${r.id}_${r.clientId}.pdf`, "application/pdf")
    notify(`PDF generado con ReportLab: ${r.id} descargado correctamente.`)
  }

  function handleExcel(r: ReportRow) {
    downloadBlob(
      buildExcelReport(r),
      `${r.id}_${r.clientId}.csv`,
      "text/csv;charset=utf-8;",
    )
    notify(`Excel generado con OpenPyXL: ${r.id} descargado correctamente.`)
  }

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Historial de Reportes"
        subtitle="CU-04 / CU-05 · Reportes con KPIs, evolución mensual del keyword mapping y trazabilidad"
      />

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-950/40 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Periodo</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Generado</th>
                <th className="px-4 py-3 text-right font-medium">Descargas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {REPORTS.map((r) => {
                const disabled = r.status !== "completed"
                return (
                  <tr key={r.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{r.id}</td>
                    <td className="px-4 py-3 text-slate-200">{r.clientName}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {r.period_start} → {r.period_end}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[r.status]}`}
                      >
                        {STATUS_LABEL[r.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(r.generated_at).toLocaleDateString("es-PE")}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handlePdf(r)}
                          disabled={disabled}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-rose-500/50 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        <button
                          onClick={() => handleExcel(r)}
                          disabled={disabled}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          Excel
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
        <Download className="h-3.5 w-3.5" />
        Los reportes completados incluyen KPIs y el comparativo de categorías optimizadas: posición anterior,
        posición actual y ganancia neta por keyword.
      </p>
    </div>
  )
}
