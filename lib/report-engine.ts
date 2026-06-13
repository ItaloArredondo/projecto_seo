import type { Client, OptimizedCategory } from "./mock-data"

export type ReportPeriod = "Semanal" | "Mensual" | "Personalizado"

export interface UrlReportAnalysis {
  categoria: string
  url: string
  optimizadoEl: string
  avgBefore: number
  avgCurrent: number
  netChange: number
  improved: number
  declined: number
  stable: number
  top10: number
  verdict: "Mejoró" | "Empeoró" | "Estable"
  explanation: string
  actions: string[]
  keywords: {
    keyword: string
    type: string
    intent: string
    volume: number
    before: number
    current: number
    change: number
  }[]
}

export interface GeneratedSeoReport {
  id: string
  title: string
  projectId: string
  projectName: string
  domain: string
  periodType: ReportPeriod
  periodStart: string
  periodEnd: string
  generatedAt: string
  summary: string
  optimizedUrls: UrlReportAnalysis[]
  recommendations: string[]
}

function average(values: number[]) {
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0
}

function explainCategory(category: OptimizedCategory, change: number, improved: number, declined: number) {
  const primaryAction = category.acciones[0]?.toLocaleLowerCase("es") ?? "la optimización on-page"
  const commercialKeywords = category.keywords.filter(
    (keyword) => keyword.intent === "Transaccional" || keyword.intent === "Comercial",
  ).length

  if (change > 0.5) {
    return `La URL ganó ${change.toFixed(1)} posiciones en promedio. La señal más consistente es ${primaryAction}, reforzada por ${commercialKeywords} keywords de intención comercial o transaccional. ${improved} términos mejoraron, lo que indica que Google está entendiendo mejor la relevancia de la página para el clúster mapeado.`
  }
  if (change < -0.5) {
    return `La URL perdió ${Math.abs(change).toFixed(1)} posiciones en promedio y ${declined} keywords retrocedieron. La optimización aplicada todavía no consolida relevancia suficiente; conviene revisar canibalización, enlazado interno, cambios de intención y fortaleza de competidores antes de modificar nuevamente el contenido.`
  }
  return `La visibilidad se mantuvo prácticamente estable. Las acciones implementadas todavía no producen una señal concluyente; se recomienda conservar la página sin cambios drásticos y ampliar el período de observación.`
}

export function analyzeOptimizedUrl(category: OptimizedCategory): UrlReportAnalysis {
  const before = category.keywords.map((keyword) => keyword.posAntes)
  const current = category.keywords.map((keyword) => keyword.posActual)
  const avgBefore = average(before)
  const avgCurrent = average(current)
  const netChange = avgBefore - avgCurrent
  const improved = category.keywords.filter((keyword) => keyword.posActual < keyword.posAntes).length
  const declined = category.keywords.filter((keyword) => keyword.posActual > keyword.posAntes).length
  const stable = category.keywords.length - improved - declined

  return {
    categoria: category.categoria,
    url: category.url,
    optimizadoEl: category.optimizadoEl,
    avgBefore,
    avgCurrent,
    netChange,
    improved,
    declined,
    stable,
    top10: category.keywords.filter((keyword) => keyword.posActual <= 10).length,
    verdict: netChange > 0.5 ? "Mejoró" : netChange < -0.5 ? "Empeoró" : "Estable",
    explanation: explainCategory(category, netChange, improved, declined),
    actions: category.acciones,
    keywords: category.keywords.map((keyword) => ({
      keyword: keyword.keyword,
      type: keyword.tipo,
      intent: keyword.intent,
      volume: keyword.volumen,
      before: keyword.posAntes,
      current: keyword.posActual,
      change: keyword.posAntes - keyword.posActual,
    })),
  }
}

export function generateSeoReport({
  project,
  categories,
  periodType,
  periodStart,
  periodEnd,
}: {
  project: Client
  categories: OptimizedCategory[]
  periodType: ReportPeriod
  periodStart: string
  periodEnd: string
}): GeneratedSeoReport {
  const analyses = categories.map(analyzeOptimizedUrl)
  const improvedUrls = analyses.filter((analysis) => analysis.verdict === "Mejoró").length
  const declinedUrls = analyses.filter((analysis) => analysis.verdict === "Empeoró").length
  const keywords = analyses.flatMap((analysis) => analysis.keywords)
  const gainedKeywords = keywords.filter((keyword) => keyword.change > 0).length
  const averageGain = average(keywords.map((keyword) => keyword.change))

  return {
    id: `rpt_${Date.now()}`,
    title: `Reporte SEO ${periodType.toLocaleLowerCase("es")} · ${new Date(`${periodEnd}T12:00:00`).toLocaleDateString("es-PE", { month: "long", year: "numeric" })}`,
    projectId: project.id,
    projectName: project.name,
    domain: project.domain,
    periodType,
    periodStart,
    periodEnd,
    generatedAt: new Date().toISOString(),
    summary: `Durante el período se analizaron ${analyses.length} URLs optimizadas y ${keywords.length} keywords del mapping. ${improvedUrls} URLs mejoraron, ${declinedUrls} empeoraron y ${gainedKeywords} keywords ganaron posiciones. La variación promedio fue de ${averageGain >= 0 ? "+" : ""}${averageGain.toFixed(1)} posiciones.`,
    optimizedUrls: analyses,
    recommendations: [
      "Reforzar el enlazado interno hacia las URLs que mejoraron y todavía se encuentran fuera del TOP 10.",
      "Revisar intención de búsqueda y canibalización en las URLs con pérdida de posición.",
      "Mantener snapshots del mapping para comparar el siguiente período con la misma base de keywords.",
    ],
  }
}

export function answerReportQuestion(report: GeneratedSeoReport, question: string) {
  const prompt = question.toLocaleLowerCase("es")
  const analyses = report.optimizedUrls

  const matched = analyses.find(
    (analysis) =>
      prompt.includes(analysis.url.toLocaleLowerCase("es")) ||
      analysis.categoria
        .toLocaleLowerCase("es")
        .split(/\s+/)
        .some((word) => word.length > 4 && prompt.includes(word)),
  )
  if (matched) {
    return `${matched.categoria} (${matched.url}) ${matched.verdict.toLocaleLowerCase("es")}: pasó de una posición promedio ${matched.avgBefore.toFixed(1)} a ${matched.avgCurrent.toFixed(1)} (${matched.netChange >= 0 ? "+" : ""}${matched.netChange.toFixed(1)}). ${matched.explanation}`
  }

  if (prompt.includes("empeor") || prompt.includes("perdi") || prompt.includes("caída") || prompt.includes("caida")) {
    const declined = analyses.filter((analysis) => analysis.verdict === "Empeoró")
    return declined.length
      ? `Las URLs que empeoraron son: ${declined.map((analysis) => `${analysis.url} (${analysis.netChange.toFixed(1)} posiciones netas)`).join(", ")}.`
      : "Ninguna URL incluida en este reporte presenta una pérdida promedio de posiciones."
  }
  if (prompt.includes("mejor") || prompt.includes("gan")) {
    const best = [...analyses].sort((a, b) => b.netChange - a.netChange)[0]
    return best
      ? `La URL con mayor mejora es ${best.url}: ganó ${best.netChange.toFixed(1)} posiciones en promedio y tiene ${best.top10} keywords en TOP 10. ${best.explanation}`
      : "El reporte no contiene URLs para comparar."
  }
  if (prompt.includes("top 10") || prompt.includes("top10")) {
    const total = analyses.reduce((sum, analysis) => sum + analysis.top10, 0)
    return `El reporte registra ${total} keywords en TOP 10 entre las URLs optimizadas del período.`
  }
  return `${report.summary} Puedes preguntarme por la URL que más mejoró, las que empeoraron, las keywords en TOP 10 o una URL específica.`
}
