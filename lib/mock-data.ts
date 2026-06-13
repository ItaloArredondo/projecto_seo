// Capa de datos simulada (Mock) — refleja el esquema relacional del Capítulo 4.2.3
// Enova Agency S.A.C. — Plataforma de Reportes SEO

export type ClientIndustry =
  | "E-commerce Calzado"
  | "E-commerce Moda"
  | "E-commerce Tecnología"
  | "E-commerce Deportes"
  | "E-commerce Hogar"
  | "E-commerce Belleza"
  | "E-commerce Mascotas"
  | "E-commerce Libros"
  | "E-commerce Alimentos"

export interface Client {
  id: string
  name: string
  domain: string
  industry: ClientIndustry
  conversionType?: "Compras" | "Leads"
  currency?: string
  created_at: string
  updated_at: string
}

export interface TrendPoint {
  semana: string
  posicion: number // posición promedio en SERP (menor es mejor)
  clics: number
  impresiones: number
  transacciones: number
  ingresos: number
}

export interface ClientKpis {
  clicsOrganicos: { value: number; wow: number; mom: number }
  impresiones: { value: number; wow: number; mom: number }
  posicionPromedio: { value: number; wow: number; mom: number }
  sesiones: { value: number; wow: number; mom: number }
  conversiones: { value: number; wow: number; mom: number }
  ingresos: { value: number; wow: number; mom: number }
}

export interface ReportRow {
  id: string
  clientId: string
  clientName: string
  period_start: string
  period_end: string
  status: "pending" | "processing" | "completed" | "error"
  generated_at: string
  pdf_url: string
  excel_url: string
}

export interface AgentLog {
  id: string
  reportId: string
  agent_role: "Extractor" | "Analista" | "Redactor"
  input_tokens: number
  output_tokens: number
  latency_ms: number
  error_message: string | null
  created_at: string
}

// 9 clientes piloto de la muestra
export const CLIENTS: Client[] = [
  {
    id: "Client_001",
    name: "Client_001 - E-commerce Calzado",
    domain: "calzadolima.pe",
    industry: "E-commerce Calzado",
    created_at: "2025-01-12T09:00:00Z",
    updated_at: "2026-06-08T14:20:00Z",
  },
  {
    id: "Client_002",
    name: "Client_002 - E-commerce Moda",
    domain: "modaurbana.pe",
    industry: "E-commerce Moda",
    created_at: "2025-02-03T09:00:00Z",
    updated_at: "2026-06-09T11:10:00Z",
  },
  {
    id: "Client_003",
    name: "Client_003 - E-commerce Tecnología",
    domain: "tecnostore.pe",
    industry: "E-commerce Tecnología",
    created_at: "2025-02-18T09:00:00Z",
    updated_at: "2026-06-10T16:45:00Z",
  },
  {
    id: "Client_004",
    name: "Client_004 - E-commerce Deportes",
    domain: "deportetotal.pe",
    industry: "E-commerce Deportes",
    created_at: "2025-03-05T09:00:00Z",
    updated_at: "2026-06-07T08:30:00Z",
  },
  {
    id: "Client_005",
    name: "Client_005 - E-commerce Hogar",
    domain: "casabella.pe",
    industry: "E-commerce Hogar",
    created_at: "2025-03-22T09:00:00Z",
    updated_at: "2026-06-11T13:05:00Z",
  },
  {
    id: "Client_006",
    name: "Client_006 - E-commerce Belleza",
    domain: "bellezaviva.pe",
    industry: "E-commerce Belleza",
    created_at: "2025-04-09T09:00:00Z",
    updated_at: "2026-06-09T19:50:00Z",
  },
  {
    id: "Client_007",
    name: "Client_007 - E-commerce Mascotas",
    domain: "mundomascota.pe",
    industry: "E-commerce Mascotas",
    created_at: "2025-04-27T09:00:00Z",
    updated_at: "2026-06-10T10:15:00Z",
  },
  {
    id: "Client_008",
    name: "Client_008 - E-commerce Libros",
    domain: "leelibros.pe",
    industry: "E-commerce Libros",
    created_at: "2025-05-14T09:00:00Z",
    updated_at: "2026-06-08T17:40:00Z",
  },
  {
    id: "Client_009",
    name: "Client_009 - E-commerce Alimentos",
    domain: "mercadofresco.pe",
    industry: "E-commerce Alimentos",
    created_at: "2025-06-01T09:00:00Z",
    updated_at: "2026-06-11T07:25:00Z",
  },
]

// Generador determinista de tendencias por cliente (12 semanas)
function seedFromId(id: string): number {
  return id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
}

export function getTrendData(clientId: string): TrendPoint[] {
  const seed = seedFromId(clientId)
  const weeks = 12
  const data: TrendPoint[] = []
  let posicion = 14.2 + (seed % 5)
  let clicsBase = 1800 + (seed % 9) * 130
  let impresionesBase = 42000 + (seed % 7) * 2600

  for (let i = 0; i < weeks; i++) {
    // La posición mejora (baja) progresivamente
    posicion = Math.max(4.5, posicion - (0.55 + ((seed + i) % 4) * 0.12))
    const clics = Math.round(clicsBase * (1 + i * 0.045) + ((seed + i * 7) % 240))
    const impresiones = Math.round(impresionesBase * (1 + i * 0.03) + ((seed + i * 13) % 1900))
    const transacciones = Math.round(18 + i * 2.4 + ((seed + i * 3) % 9))
    const ingresos = Math.round(transacciones * (185 + ((seed + i) % 60)))
    data.push({
      semana: `S${i + 1}`,
      posicion: Number(posicion.toFixed(1)),
      clics,
      impresiones,
      transacciones,
      ingresos,
    })
  }
  return data
}

export function getKpis(clientId: string): ClientKpis {
  const t = getTrendData(clientId)
  const last = t[t.length - 1]
  const prev = t[t.length - 2]
  const monthAgo = t[t.length - 5] ?? t[0]

  const pct = (curr: number, before: number) =>
    Number((((curr - before) / before) * 100).toFixed(1))

  const totalClics = t.reduce((a, b) => a + b.clics, 0)
  const totalImpr = t.reduce((a, b) => a + b.impresiones, 0)
  const totalConv = t.reduce((a, b) => a + b.transacciones, 0)
  const totalIngresos = t.reduce((a, b) => a + b.ingresos, 0)
  const sesiones = Math.round(totalClics * 1.32)

  return {
    clicsOrganicos: {
      value: totalClics,
      wow: pct(last.clics, prev.clics),
      mom: pct(last.clics, monthAgo.clics),
    },
    impresiones: {
      value: totalImpr,
      wow: pct(last.impresiones, prev.impresiones),
      mom: pct(last.impresiones, monthAgo.impresiones),
    },
    posicionPromedio: {
      // Para posición, una baja es positiva — invertimos el signo
      value: last.posicion,
      wow: -pct(last.posicion, prev.posicion),
      mom: -pct(last.posicion, monthAgo.posicion),
    },
    sesiones: {
      value: sesiones,
      wow: pct(last.clics, prev.clics),
      mom: pct(last.clics, monthAgo.clics),
    },
    conversiones: {
      value: totalConv,
      wow: pct(last.transacciones, prev.transacciones),
      mom: pct(last.transacciones, monthAgo.transacciones),
    },
    ingresos: {
      value: totalIngresos,
      wow: pct(last.ingresos, prev.ingresos),
      mom: pct(last.ingresos, monthAgo.ingresos),
    },
  }
}

export const REPORTS: ReportRow[] = [
  {
    id: "rpt_0091",
    clientId: "Client_001",
    clientName: "Client_001 - E-commerce Calzado",
    period_start: "2026-05-01",
    period_end: "2026-05-31",
    status: "completed",
    generated_at: "2026-06-02T10:14:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0090",
    clientId: "Client_003",
    clientName: "Client_003 - E-commerce Tecnología",
    period_start: "2026-05-01",
    period_end: "2026-05-31",
    status: "completed",
    generated_at: "2026-06-02T09:48:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0089",
    clientId: "Client_002",
    clientName: "Client_002 - E-commerce Moda",
    period_start: "2026-05-01",
    period_end: "2026-05-31",
    status: "completed",
    generated_at: "2026-06-01T18:30:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0088",
    clientId: "Client_005",
    clientName: "Client_005 - E-commerce Hogar",
    period_start: "2026-05-01",
    period_end: "2026-05-31",
    status: "processing",
    generated_at: "2026-06-12T08:05:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0087",
    clientId: "Client_004",
    clientName: "Client_004 - E-commerce Deportes",
    period_start: "2026-04-01",
    period_end: "2026-04-30",
    status: "completed",
    generated_at: "2026-05-03T11:20:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0086",
    clientId: "Client_006",
    clientName: "Client_006 - E-commerce Belleza",
    period_start: "2026-04-01",
    period_end: "2026-04-30",
    status: "error",
    generated_at: "2026-05-03T07:55:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0085",
    clientId: "Client_007",
    clientName: "Client_007 - E-commerce Mascotas",
    period_start: "2026-04-01",
    period_end: "2026-04-30",
    status: "completed",
    generated_at: "2026-05-02T16:10:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
  {
    id: "rpt_0084",
    clientId: "Client_009",
    clientName: "Client_009 - E-commerce Alimentos",
    period_start: "2026-04-01",
    period_end: "2026-04-30",
    status: "completed",
    generated_at: "2026-05-02T14:42:00Z",
    pdf_url: "#",
    excel_url: "#",
  },
]

export const AGENT_LOGS: AgentLog[] = [
  {
    id: "log_5521",
    reportId: "rpt_0091",
    agent_role: "Extractor",
    input_tokens: 1840,
    output_tokens: 920,
    latency_ms: 1240,
    error_message: null,
    created_at: "2026-06-02T10:13:12Z",
  },
  {
    id: "log_5522",
    reportId: "rpt_0091",
    agent_role: "Analista",
    input_tokens: 3120,
    output_tokens: 1680,
    latency_ms: 2310,
    error_message: null,
    created_at: "2026-06-02T10:13:40Z",
  },
  {
    id: "log_5523",
    reportId: "rpt_0091",
    agent_role: "Redactor",
    input_tokens: 2240,
    output_tokens: 2980,
    latency_ms: 3120,
    error_message: null,
    created_at: "2026-06-02T10:14:05Z",
  },
  {
    id: "log_5519",
    reportId: "rpt_0090",
    agent_role: "Extractor",
    input_tokens: 1760,
    output_tokens: 880,
    latency_ms: 1190,
    error_message: null,
    created_at: "2026-06-02T09:47:10Z",
  },
  {
    id: "log_5520",
    reportId: "rpt_0090",
    agent_role: "Analista",
    input_tokens: 2980,
    output_tokens: 1540,
    latency_ms: 2210,
    error_message: null,
    created_at: "2026-06-02T09:47:38Z",
  },
  {
    id: "log_5510",
    reportId: "rpt_0086",
    agent_role: "Extractor",
    input_tokens: 1520,
    output_tokens: 0,
    latency_ms: 8400,
    error_message: "GSC API timeout: token GA4 expirado (401). Reintento programado.",
    created_at: "2026-05-03T07:54:30Z",
  },
]

// ── Keyword Mapping & Optimizaciones (Capítulo 4.2.4) ──────────────────────
// Categorías cuyas URLs fueron optimizadas hace ~1 mes (mayo 2026) y su
// evolución de posiciones en SERP desde entonces.

export type KwIntent = "Transaccional" | "Comercial" | "Informacional"

export interface MappedKeyword {
  keyword: string
  url: string
  intent: KwIntent
  volumen: number
  tipo: "Principal" | "Secundaria"
  posAntes: number // posición ~1 mes atrás (antes de optimizar)
  posActual: number // posición actual
  positionHistory?: Record<string, number>
}

export interface OptimizedCategory {
  categoria: string
  url: string
  optimizadoEl: string // ISO, ~1 mes atrás
  acciones: string[] // qué se optimizó en la categoría
  keywords: MappedKeyword[]
}

// Plantillas por industria — cada cliente recibe las categorías relevantes a su rubro
const MAPPING_TEMPLATES: Record<string, OptimizedCategory[]> = {
  "E-commerce Calzado": [
    {
      categoria: "Zapatillas Running",
      url: "/categorias/zapatillas-running",
      optimizadoEl: "2026-05-09T10:00:00Z",
      acciones: [
        "Reescritura de meta-título y meta-description con keyword principal",
        "Optimización de H1/H2 según intención transaccional",
        "Implementación de schema.org Product + breadcrumbs",
      ],
      keywords: [
        { keyword: "zapatillas running mujer", url: "/categorias/zapatillas-running", intent: "Transaccional", volumen: 18100, tipo: "Principal", posAntes: 14, posActual: 6 },
        { keyword: "zapatillas deportivas mujer", url: "/categorias/zapatillas-running", intent: "Transaccional", volumen: 9900, tipo: "Principal", posAntes: 11, posActual: 5 },
        { keyword: "zapatillas running hombre", url: "/categorias/zapatillas-running", intent: "Transaccional", volumen: 12100, tipo: "Secundaria", posAntes: 17, posActual: 9 },
        { keyword: "mejores zapatillas para correr", url: "/categorias/zapatillas-running", intent: "Comercial", volumen: 4400, tipo: "Secundaria", posAntes: 22, posActual: 14 },
      ],
    },
    {
      categoria: "Zapatillas Urbanas",
      url: "/categorias/zapatillas-urbanas",
      optimizadoEl: "2026-05-12T10:00:00Z",
      acciones: [
        "Canonicalización de variantes de color para evitar canibalización",
        "Enlazado interno desde el blog de moda urbana",
      ],
      keywords: [
        { keyword: "zapatillas urbanas mujer", url: "/categorias/zapatillas-urbanas", intent: "Transaccional", volumen: 8100, tipo: "Principal", posAntes: 19, posActual: 11 },
        { keyword: "zapatillas blancas mujer", url: "/categorias/zapatillas-urbanas", intent: "Transaccional", volumen: 6600, tipo: "Secundaria", posAntes: 24, posActual: 16 },
      ],
    },
  ],
  "E-commerce Moda": [
    {
      categoria: "Polos Oversize",
      url: "/coleccion/polos-oversize",
      optimizadoEl: "2026-05-10T10:00:00Z",
      acciones: [
        "Reescritura de meta-título con keyword principal",
        "Ampliación de texto descriptivo de categoría (de 90 a 320 palabras)",
        "Optimización de alt text en imágenes de producto",
      ],
      keywords: [
        { keyword: "polos oversize hombre", url: "/coleccion/polos-oversize", intent: "Transaccional", volumen: 9900, tipo: "Principal", posAntes: 12, posActual: 4 },
        { keyword: "polos oversize mujer", url: "/coleccion/polos-oversize", intent: "Transaccional", volumen: 7300, tipo: "Principal", posAntes: 15, posActual: 7 },
        { keyword: "polo oversize negro", url: "/coleccion/polos-oversize", intent: "Transaccional", volumen: 3600, tipo: "Secundaria", posAntes: 21, posActual: 13 },
      ],
    },
    {
      categoria: "Casacas Denim",
      url: "/coleccion/casacas-denim",
      optimizadoEl: "2026-05-14T10:00:00Z",
      acciones: [
        "Reestructuración de encabezados según intención comercial",
        "Implementación de FAQ schema",
      ],
      keywords: [
        { keyword: "casaca jean mujer", url: "/coleccion/casacas-denim", intent: "Transaccional", volumen: 5400, tipo: "Principal", posAntes: 18, posActual: 10 },
        { keyword: "casaca denim oversize", url: "/coleccion/casacas-denim", intent: "Comercial", volumen: 2900, tipo: "Secundaria", posAntes: 26, posActual: 17 },
      ],
    },
  ],
  "E-commerce Tecnología": [
    {
      categoria: "Audífonos Bluetooth",
      url: "/audio/bluetooth",
      optimizadoEl: "2026-05-08T10:00:00Z",
      acciones: [
        "Optimización de meta-título y rich snippets de precio",
        "Tabla comparativa de modelos con datos estructurados",
        "Mejora de LCP en fichas de producto (de 3.4s a 2.3s)",
      ],
      keywords: [
        { keyword: "audifonos bluetooth baratos", url: "/audio/bluetooth", intent: "Transaccional", volumen: 27300, tipo: "Principal", posAntes: 13, posActual: 7 },
        { keyword: "audifonos inalambricos", url: "/audio/bluetooth", intent: "Transaccional", volumen: 18100, tipo: "Principal", posAntes: 16, posActual: 8 },
        { keyword: "mejores audifonos bluetooth 2026", url: "/audio/bluetooth", intent: "Comercial", volumen: 6600, tipo: "Secundaria", posAntes: 23, posActual: 12 },
      ],
    },
    {
      categoria: "Smartwatch Deportivo",
      url: "/wearables/deportivo",
      optimizadoEl: "2026-05-11T10:00:00Z",
      acciones: [
        "Reescritura de copy con keywords comerciales",
        "Enlazado interno desde guías de compra",
      ],
      keywords: [
        { keyword: "smartwatch deportivo", url: "/wearables/deportivo", intent: "Transaccional", volumen: 14400, tipo: "Principal", posAntes: 14, posActual: 5 },
        { keyword: "reloj inteligente deportivo", url: "/wearables/deportivo", intent: "Comercial", volumen: 8100, tipo: "Secundaria", posAntes: 20, posActual: 11 },
      ],
    },
  ],
}

// Categoría genérica de respaldo para industrias sin plantilla específica
function genericCategories(industry: ClientIndustry): OptimizedCategory[] {
  const map: Record<string, { cat: string; url: string; kw: string }[]> = {
    "E-commerce Deportes": [
      { cat: "Mancuernas y Pesas", url: "/fitness/mancuernas", kw: "mancuernas ajustables" },
      { cat: "Bicicletas Estáticas", url: "/fitness/bicicletas", kw: "bicicleta estatica plegable" },
    ],
    "E-commerce Hogar": [
      { cat: "Cafeteras Espresso", url: "/cocina/cafeteras", kw: "cafetera espresso automatica" },
      { cat: "Iluminación LED", url: "/hogar/iluminacion", kw: "iluminacion led salon" },
    ],
    "E-commerce Belleza": [
      { cat: "Perfumes Nicho", url: "/perfumeria/nicho", kw: "perfume nicho hombre" },
      { cat: "Skincare Coreano", url: "/skincare/coreano", kw: "rutina skincare coreano" },
    ],
    "E-commerce Mascotas": [
      { cat: "Alimento Premium Perros", url: "/perros/alimento", kw: "alimento premium perros" },
      { cat: "Camas Ortopédicas", url: "/perros/camas", kw: "cama ortopedica perro" },
    ],
    "E-commerce Libros": [
      { cat: "Best Sellers Ficción", url: "/libros/ficcion", kw: "libros mas vendidos 2026" },
      { cat: "Desarrollo Personal", url: "/libros/autoayuda", kw: "libros de desarrollo personal" },
    ],
    "E-commerce Alimentos": [
      { cat: "Café de Especialidad", url: "/cafe/especialidad", kw: "cafe de especialidad peru" },
      { cat: "Snacks Saludables", url: "/snacks/saludables", kw: "snacks saludables sin azucar" },
    ],
  }
  const items = map[industry] ?? [
    { cat: "Categoría Destacada", url: "/categorias/destacada", kw: "productos destacados" },
  ]
  return items.map((it, idx) => ({
    categoria: it.cat,
    url: it.url,
    optimizadoEl: `2026-05-${10 + idx}T10:00:00Z`,
    acciones: [
      "Reescritura de meta-título y meta-description",
      "Optimización on-page de encabezados e imágenes",
      "Implementación de datos estructurados schema.org",
    ],
    keywords: [
      { keyword: it.kw, url: it.url, intent: "Transaccional", volumen: 8100 - idx * 1200, tipo: "Principal", posAntes: 16 + idx * 2, posActual: 8 + idx },
      { keyword: `${it.kw} precio`, url: it.url, intent: "Comercial", volumen: 3600 - idx * 600, tipo: "Secundaria", posAntes: 24 + idx, posActual: 15 + idx },
    ],
  }))
}

// Devuelve las categorías optimizadas para un cliente (determinista por industria)
export function getKeywordMapping(clientId: string): OptimizedCategory[] {
  const client = CLIENTS.find((c) => c.id === clientId)
  if (!client) return []
  const seed = seedFromId(clientId)
  const base = MAPPING_TEMPLATES[client.industry] ?? genericCategories(client.industry)
  // Aplica un jitter determinista de ±1 posición para diferenciar clientes
  return base.map((cat) => ({
    ...cat,
    keywords: cat.keywords.map((k, i) => {
      const jitter = ((seed + i) % 3) - 1
      const posActual = Math.max(1, k.posActual + jitter)
      const posAntes = Math.max(posActual + 2, k.posAntes + jitter)
      return { ...k, posAntes, posActual }
    }),
  }))
}

export const TOKEN_USAGE_BY_DAY = [
  { dia: "Lun", entrada: 18400, salida: 12200 },
  { dia: "Mar", entrada: 21300, salida: 14800 },
  { dia: "Mié", entrada: 19850, salida: 13100 },
  { dia: "Jue", entrada: 24600, salida: 16900 },
  { dia: "Vie", entrada: 28100, salida: 19400 },
  { dia: "Sáb", entrada: 12200, salida: 8100 },
  { dia: "Dom", entrada: 9400, salida: 6200 },
]

export const LATENCY_BY_AGENT = [
  { agente: "Extractor", latencia: 1215 },
  { agente: "Analista", latencia: 2260 },
  { agente: "Redactor", latencia: 3120 },
]
