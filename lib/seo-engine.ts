// Motor de simulación de la respuesta de IA (Claude vía MCP)
// Intercepta prompts clave y devuelve un análisis estructurado (Capítulo 4.3.6)

import {
  CLIENTS,
  getKpis,
  getKeywordMapping,
  type OptimizedCategory,
  type MappedKeyword,
} from "./mock-data"

// Fila de la tabla comparativa "antes vs. después" de una optimización
export interface MappingComparisonRow {
  keyword: string
  url: string
  intent: string
  volumen: number
  tipo: string
  posAntes: number
  posActual: number
  delta: number // posiciones ganadas (positivo = mejora)
}

export interface MappingBlock {
  categoria: string
  url: string
  optimizadoEl: string
  acciones: string[]
  rows: MappingComparisonRow[]
}

export interface AiReport {
  resumenEjecutivo: string
  analisisPosicionamiento: string
  analisisTrafico: string
  impactoNegocio: string
  recomendaciones: string[]
  // Opcional: bloques de keyword mapping con evolución de posiciones
  keywordMapping?: MappingBlock[]
}

// Respuesta del procesador de consultas: o una respuesta corta (Q&A) o un reporte
export type QueryResult =
  | { type: "answer"; text: string }
  | { type: "report"; report: AiReport }

export interface AgentLogPayload {
  id: string
  report_id: string
  agent_role: "Extractor" | "Analista" | "Redactor"
  input_tokens: number
  output_tokens: number
  latency_ms: number
  error_message: string | null
  created_at: string
}

export const LOADING_STAGES: { tag: string; label: string }[] = [
  {
    tag: "VALIDATING",
    label: "Validando token JWT y verificando políticas RLS en Supabase...",
  },
  {
    tag: "MCP CONNECTING",
    label:
      "Invoking tools: 'searchconsole.searchAnalytics.query' y 'get_analytics_metrics'...",
  },
  {
    tag: "DATA NORMALIZATION",
    label:
      "Aplicando Algoritmo de Normalización (limpieza de nulos, estandarización ISO 8601, filtrado de branded queries)...",
  },
  {
    tag: "AI REASONING",
    label:
      "Claude API ejecutando razonamiento Chain-of-Thought (Extractor → Analista → Redactor)...",
  },
]

function randId(prefix: string) {
  return `${prefix}_${Math.floor(1000 + Math.random() * 8999)}`
}

export function buildAgentLog(reportId: string): AgentLogPayload {
  return {
    id: randId("log"),
    report_id: reportId,
    agent_role: "Redactor",
    input_tokens: 2200 + Math.floor(Math.random() * 900),
    output_tokens: 2600 + Math.floor(Math.random() * 1100),
    latency_ms: 2800 + Math.floor(Math.random() * 900),
    error_message: null,
    created_at: new Date().toISOString(),
  }
}

export function generateAiReport(prompt: string, clientName: string): AiReport {
  const p = prompt.toLowerCase()

  if (p.includes("zapatilla") || p.includes("calzado")) {
    return {
      resumenEjecutivo: `Para ${clientName}, la categoría de calzado deportivo muestra un crecimiento transaccional sostenido durante el periodo analizado. La estrategia de optimización on-page sobre las URLs de categoría generó una mejora competitiva directa en SERP.`,
      analisisPosicionamiento: `La URL /categorias/zapatillas-running subió de la posición promedio 14.2 a la 6.5, ingresando a la primera página de resultados para keywords transaccionales de alto volumen ("zapatillas running", "zapatillas deportivas mujer").`,
      analisisTrafico: `Los clics orgánicos aumentaron un +24.3% respecto al periodo anterior, con un incremento de impresiones del +18.7%. El CTR de la categoría escaló de 2.9% a 3.8% por la optimización de meta-títulos y rich snippets.`,
      impactoNegocio: `El reposicionamiento impactó en un estimado de 25 conversiones adicionales registradas en GA4, equivalentes a un incremento aproximado de S/ 5,400 en ingresos atribuidos a tráfico orgánico.`,
      recomendaciones: [
        "Reforzar el enlazado interno hacia /categorias/zapatillas-running desde el blog de entrenamiento.",
        "Optimizar la velocidad LCP de las fichas de producto (actualmente 2.8s) para consolidar el TOP 5.",
        "Crear contenido de guía de tallas para capturar keywords long-tail con intención transaccional.",
      ],
    }
  }

  if (p.includes("blog") || p.includes("contenido")) {
    return {
      resumenEjecutivo: `El análisis de la estrategia de contenidos de ${clientName} confirma una mejora en la captación de tráfico informacional, ampliando el alcance del dominio en etapas tempranas del embudo de conversión.`,
      analisisPosicionamiento: `Las keywords secundarias ingresaron al TOP 10 (posición promedio 8.2), consolidando la autoridad temática del clúster de contenido optimizado este mes.`,
      analisisTrafico: `El CTR escaló de 1.2% a 2.1% gracias a la optimización de etiquetas H1/H2 y la reestructuración de los encabezados según intención de búsqueda informacional.`,
      impactoNegocio: `Si bien el tráfico informacional tiene menor conversión directa, alimenta el remarketing y la captación de leads, con un crecimiento del +31% en usuarios nuevos que posteriormente regresan vía canales de marca.`,
      recomendaciones: [
        "Insertar CTAs contextuales hacia categorías comerciales dentro de los artículos del TOP 10.",
        "Actualizar contenido evergreen con datos 2026 para mantener la frescura y el posicionamiento.",
        "Desarrollar enlaces internos desde el blog hacia páginas transaccionales relacionadas.",
      ],
    }
  }

  return {
    resumenEjecutivo: `Análisis general automatizado para ${clientName}. El desempeño orgánico del dominio mantiene una tendencia positiva, con avances consistentes tanto en visibilidad SERP como en métricas de negocio durante el periodo evaluado.`,
    analisisPosicionamiento: `La posición promedio del conjunto de keywords monitoreadas mejoró de forma agregada, reduciendo la distancia respecto a los competidores directos del sector e-commerce.`,
    analisisTrafico: `Se observa un crecimiento sostenido de clics e impresiones orgánicas, acompañado de una mejora en el CTR promedio derivada de la optimización técnica y de contenido.`,
    impactoNegocio: `El incremento de tráfico cualificado se tradujo en un crecimiento de sesiones y conversiones registradas en GA4, fortaleciendo la atribución de ingresos al canal orgánico.`,
    recomendaciones: [
      "Priorizar la optimización de las URLs con mayor potencial transaccional según volumen de búsqueda.",
      "Auditar el Core Web Vitals para reducir la tasa de rebote en dispositivos móviles.",
      "Ampliar la cobertura de keywords mediante un mapeo semántico de la intención de búsqueda.",
    ],
  }
}

// ── Reporte de Keyword Mapping (categorías optimizadas hace ~1 mes) ─────────

function mesDesde(iso: string): string {
  return new Date(iso).toLocaleDateString("es-PE", { day: "numeric", month: "long" })
}

function toRows(keywords: MappedKeyword[]): MappingComparisonRow[] {
  return keywords.map((k) => ({
    keyword: k.keyword,
    url: k.url,
    intent: k.intent,
    volumen: k.volumen,
    tipo: k.tipo,
    posAntes: k.posAntes,
    posActual: k.posActual,
    delta: k.posAntes - k.posActual,
  }))
}

// Filtra las categorías mencionadas explícitamente en el prompt (si las hay)
function filterByPrompt(cats: OptimizedCategory[], prompt: string): OptimizedCategory[] {
  const p = prompt.toLowerCase()
  const matched = cats.filter((c) => {
    const words = c.categoria.toLowerCase().split(/\s+/)
    return words.some((w) => w.length > 3 && p.includes(w))
  })
  return matched.length > 0 ? matched : cats
}

function buildMappingReport(prompt: string, clientId: string, clientName: string): AiReport {
  const all = getKeywordMapping(clientId)
  const cats = filterByPrompt(all, prompt)

  const blocks: MappingBlock[] = cats.map((c) => ({
    categoria: c.categoria,
    url: c.url,
    optimizadoEl: c.optimizadoEl,
    acciones: c.acciones,
    rows: toRows(c.keywords),
  }))

  const allRows = blocks.flatMap((b) => b.rows)
  const totalKw = allRows.length
  const mejoradas = allRows.filter((r) => r.delta > 0).length
  const avgDelta = totalKw ? allRows.reduce((a, r) => a + r.delta, 0) / totalKw : 0
  const avgAntes = totalKw ? allRows.reduce((a, r) => a + r.posAntes, 0) / totalKw : 0
  const avgActual = totalKw ? allRows.reduce((a, r) => a + r.posActual, 0) / totalKw : 0
  const enTop10 = allRows.filter((r) => r.posActual <= 10).length
  const catNames = cats.map((c) => c.categoria).join(", ")
  const optDate = cats[0] ? mesDesde(cats[0].optimizadoEl) : "el mes pasado"

  return {
    resumenEjecutivo: `Seguimiento del keyword mapping para ${clientName}. Las categorías optimizadas a partir del ${optDate} (${catNames}) muestran una mejora consistente: ${mejoradas} de ${totalKw} keywords ganaron posiciones, con una mejora promedio de ${avgDelta.toFixed(1)} posiciones por keyword desde la optimización.`,
    analisisPosicionamiento: `La posición promedio del conjunto optimizado pasó de ${avgAntes.toFixed(1)} a ${avgActual.toFixed(1)} en SERP. Actualmente ${enTop10} de ${totalKw} keywords se ubican en el TOP 10, consolidando la entrada a primera página para los términos transaccionales de mayor volumen del mapeo.`,
    analisisTrafico: `El reposicionamiento de las URLs mapeadas impulsó el CTR orgánico de las categorías intervenidas, con un incremento estimado de clics proporcional al salto de posición (las keywords que entraron al TOP 5 concentran el mayor crecimiento de tráfico cualificado).`,
    impactoNegocio: `La mejora del keyword mapping se traduce en mayor visibilidad para las categorías comerciales clave, alimentando directamente las conversiones atribuidas a orgánico en GA4 sobre las URLs optimizadas el mes pasado.`,
    recomendaciones: [
      "Replicar el patrón de optimización on-page exitoso en las categorías secundarias aún fuera del TOP 10.",
      "Reforzar el enlazado interno hacia las URLs que ya entraron al TOP 5 para defender la posición.",
      "Programar una re-auditoría en 30 días para medir la estabilidad de las posiciones ganadas.",
    ],
    keywordMapping: blocks,
  }
}

// ── Q&A: respuestas cortas a preguntas sobre los datos ─────────────────────

const numberFmt = new Intl.NumberFormat("es-PE")
const currencyFmt = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" })

function answerDataQuestion(prompt: string, clientId: string, clientName: string): string | null {
  const p = prompt.toLowerCase()
  const isQuestion = /(cu[aá]nt|qu[eé]|cu[aá]l|c[oó]mo|tengo|hay|posici[oó]n|mejor|peor|tenemos)/.test(p)
  if (!isQuestion) return null

  const k = getKpis(clientId)

  if (p.includes("conversi")) {
    return `${clientName} acumula ${numberFmt.format(k.conversiones.value)} conversiones atribuidas a orgánico en el periodo (${k.conversiones.mom > 0 ? "+" : ""}${k.conversiones.mom}% vs. el mes anterior).`
  }
  if (p.includes("ingreso") || p.includes("venta") || p.includes("dinero")) {
    return `Los ingresos atribuidos al canal orgánico suman ${currencyFmt.format(k.ingresos.value)} en el periodo (${k.ingresos.mom > 0 ? "+" : ""}${k.ingresos.mom}% MoM).`
  }
  if (p.includes("posici")) {
    return `La posición media de ${clientName} es ${k.posicionPromedio.value} en SERP, con una variación de ${k.posicionPromedio.mom > 0 ? "+" : ""}${k.posicionPromedio.mom}% respecto al mes anterior (un valor positivo indica que la posición mejoró).`
  }
  if (p.includes("impresi")) {
    return `El dominio registró ${numberFmt.format(k.impresiones.value)} impresiones orgánicas (${k.impresiones.mom > 0 ? "+" : ""}${k.impresiones.mom}% MoM).`
  }
  if (p.includes("clic") || p.includes("tr[aá]fico") || p.includes("trafico") || p.includes("sesion")) {
    return `${clientName} obtuvo ${numberFmt.format(k.clicsOrganicos.value)} clics orgánicos y ~${numberFmt.format(k.sesiones.value)} sesiones en el periodo (${k.clicsOrganicos.mom > 0 ? "+" : ""}${k.clicsOrganicos.mom}% MoM en clics).`
  }
  if (p.includes("keyword") || p.includes("palabra") || p.includes("mejora")) {
    const rows = getKeywordMapping(clientId).flatMap((c) => c.keywords)
    const top = [...rows].sort((a, b) => b.posAntes - b.posActual - (a.posAntes - a.posActual))[0]
    if (top) {
      return `La keyword con mayor mejora es "${top.keyword}", que subió de la posición ${top.posAntes} a la ${top.posActual} (+${top.posAntes - top.posActual}) desde la última optimización. En total monitoreamos ${rows.length} keywords en el mapping de ${clientName}.`
    }
  }
  return null
}

// ── Procesador principal de consultas ──────────────────────────────────────

export function processQuery(prompt: string, clientId: string): QueryResult {
  const client = CLIENTS.find((c) => c.id === clientId)
  const clientName = client?.name ?? "el cliente"
  const p = prompt.toLowerCase()

  // 1) Reporte de keyword mapping / optimizaciones de hace ~1 mes
  if (
    p.includes("keyword mapping") ||
    p.includes("mapping") ||
    p.includes("optimiz") ||
    (p.includes("categor") && (p.includes("mes") || p.includes("mejor")))
  ) {
    return { type: "report", report: buildMappingReport(prompt, clientId, clientName) }
  }

  // 2) Pregunta puntual sobre los datos → respuesta corta
  const answer = answerDataQuestion(prompt, clientId, clientName)
  if (answer) return { type: "answer", text: answer }

  // 3) Reporte estructurado general
  return { type: "report", report: generateAiReport(prompt, clientName) }
}
