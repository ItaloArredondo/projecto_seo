"use client"

import { useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CircleDollarSign,
  Eye,
  Gauge,
  KeyRound,
  MousePointerClick,
  RefreshCw,
  Settings,
  ShoppingCart,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react"
import { getKeywordMapping, getKpis, getTrendData, type Client } from "@/lib/mock-data"
import { ProjectSettings, useProjectConnections } from "./project-settings"

const numberFmt = new Intl.NumberFormat("es-PE")
const currencyFmt = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 })
const tooltipStyle = { backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: "8px", color: "#e2e8f0", fontSize: 12 }

function Delta({ value }: { value: number }) {
  const positive = value >= 0
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${positive ? "text-emerald-400" : "text-rose-400"}`}>
      {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {positive ? "+" : ""}{value}%
    </span>
  )
}

function KpiCard({ icon: Icon, label, value, delta, note }: {
  icon: typeof Eye
  label: string
  value: string
  delta: number
  note: string
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500/15"><Icon className="h-4 w-4 text-indigo-400" /></span>
      </div>
      <p className="mt-3 text-2xl font-semibold text-white">{value}</p>
      <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500"><Delta value={delta} /> {note}</p>
    </div>
  )
}

function SectionTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-3 border-l-4 border-indigo-500 pl-3">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="text-sm text-slate-400">{description}</p>
    </div>
  )
}

function SourceNotice({ name, onConfigure }: { name: string; onConfigure: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-amber-500/40 bg-amber-500/5 p-8 text-center">
      <Settings className="mx-auto h-6 w-6 text-amber-400" />
      <h3 className="mt-2 font-semibold text-white">{name} no está conectado</h3>
      <p className="mt-1 text-sm text-slate-400">Configura esta fuente para visualizar datos orgánicos reales.</p>
      <button onClick={onConfigure} className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Configurar conexión</button>
    </div>
  )
}

export function KpiDashboard({ project }: { project: Client }) {
  const [showSettings, setShowSettings] = useState(false)
  const [period, setPeriod] = useState("Mes actual")
  const [updated, setUpdated] = useState("hace 14 horas")
  const { connections, updateConnections } = useProjectConnections(project.id)
  const kpis = useMemo(() => getKpis(project.id), [project.id])
  const trend = useMemo(() => getTrendData(project.id), [project.id])
  const mapping = useMemo(() => getKeywordMapping(project.id), [project.id])
  const keywords = mapping.flatMap((category) => category.keywords)

  const monthlyTrend = useMemo(
    () => trend.map((point, index) => ({
      mes: ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic", "Ene", "Feb", "Mar", "Abr", "May", "Jun"][index],
      sesiones: Math.round(point.clics * 1.32),
      clics: point.clics,
      usuarios: Math.round(point.clics * 1.08),
      engagement: 43 + ((index * 7 + point.transacciones) % 22),
      conversiones: point.transacciones,
    })),
    [trend],
  )

  const positionDistribution = [
    { name: "Top 3", value: Math.max(1, keywords.filter((keyword) => keyword.posActual <= 3).length), color: "#10b981" },
    { name: "4-10", value: Math.max(2, keywords.filter((keyword) => keyword.posActual >= 4 && keyword.posActual <= 10).length), color: "#6366f1" },
    { name: "11-20", value: Math.max(2, keywords.filter((keyword) => keyword.posActual >= 11 && keyword.posActual <= 20).length), color: "#06b6d4" },
    { name: "21-50", value: Math.max(1, keywords.filter((keyword) => keyword.posActual >= 21 && keyword.posActual <= 50).length), color: "#f59e0b" },
    { name: "50+", value: 1, color: "#f43f5e" },
  ]

  const topQueries = keywords
    .map((keyword, index) => ({
      keyword: keyword.keyword,
      clicks: Math.round(keyword.volumen * (0.007 + index * 0.001)),
      impressions: Math.round(keyword.volumen * 0.13),
      ctr: 4.1 + ((index * 17) % 85) / 10,
      position: keyword.posActual,
      change: keyword.posAntes - keyword.posActual,
      volume: keyword.volumen,
      url: keyword.url,
    }))
    .sort((a, b) => b.clicks - a.clicks)

  const topPages = mapping.map((category, index) => ({
    page: category.url,
    clicks: category.keywords.reduce((sum, keyword) => sum + Math.round(keyword.volumen * 0.008), 0),
    impressions: category.keywords.reduce((sum, keyword) => sum + Math.round(keyword.volumen * 0.16), 0),
    ctr: 2.8 + index * 0.7,
    engagement: 62 + index * 9,
  }))

  const organicSessions = kpis.sesiones.value
  const organicUsers = Math.round(organicSessions * 0.81)
  const organicConversionRate = Number(((kpis.conversiones.value / organicSessions) * 100).toFixed(2))
  const keywordsPositioned = keywords.length * 137

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Analytics / <span className="text-slate-300">{project.name}</span></p>
          <h1 className="mt-1 text-3xl font-bold text-white">{project.name}</h1>
          <p className="mt-1 text-sm text-indigo-300">{project.domain}</p>
          <p className="mt-2 inline-flex rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
            Datos orgánicos · comparado contra el período anterior
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white">
            <option>Últimos 7 días</option><option>Mes actual</option><option>Últimos 3 meses</option><option>Últimos 12 meses</option>
          </select>
          <span className="text-xs text-slate-500">Actualizado {updated}</span>
          <button onClick={() => setUpdated("ahora")} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800">
            <RefreshCw className="h-4 w-4" /> Actualizar
          </button>
          <button onClick={() => setShowSettings(true)} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
            <Settings className="h-4 w-4" /> Configuración
          </button>
        </div>
      </header>

      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ["Search Console", connections.searchConsole],
          ["Google Analytics", connections.analytics],
          ["DataForSEO", connections.dataForSeo],
          ["Shopify", connections.shopify],
        ].map(([name, connected]) => (
          <span key={String(name)} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${connected ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-800 text-slate-500"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-slate-600"}`} />{name}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard icon={Users} label="Tráfico orgánico" value={numberFmt.format(organicSessions)} delta={kpis.sesiones.mom} note="sesiones / período" />
        <KpiCard icon={KeyRound} label="Keywords posicionadas" value={numberFmt.format(keywordsPositioned)} delta={9.2} note="en TOP 100" />
        <KpiCard icon={TrendingUp} label="Posición media" value={kpis.posicionPromedio.value.toFixed(1)} delta={kpis.posicionPromedio.mom} note="ranking promedio" />
        <KpiCard icon={ShoppingCart} label="Conversiones SEO" value={numberFmt.format(kpis.conversiones.value)} delta={kpis.conversiones.mom} note="atribuidas a orgánico" />
      </div>

      <section className="mt-7">
        <SectionTitle title="Visibilidad orgánica · Search Console" description="Rendimiento de búsquedas, consultas y páginas en Google." />
        {connections.searchConsole ? (
          <>
            <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="font-semibold text-white">Evolución del tráfico orgánico</h3>
                <p className="text-xs text-slate-500">Clics, sesiones y usuarios orgánicos · {period}</p>
                <div className="mt-4 h-72 min-w-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 720, height: 288 }}>
                    <AreaChart data={monthlyTrend}>
                      <defs>
                        <linearGradient id="organicFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="mes" stroke="#64748b" fontSize={11} /><YAxis stroke="#64748b" fontSize={11} /><Tooltip contentStyle={tooltipStyle} />
                      <Area type="monotone" dataKey="sesiones" name="Sesiones orgánicas" stroke="#6366f1" fill="url(#organicFill)" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="clics" name="Clics GSC" stroke="#06b6d4" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="usuarios" name="Usuarios orgánicos" stroke="#10b981" strokeWidth={2} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="font-semibold text-white">Distribución de posiciones</h3>
                <p className="text-xs text-slate-500">Keywords por rango · DataForSEO</p>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 320, height: 208 }}>
                    <PieChart><Pie data={positionDistribution} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={2}>{positionDistribution.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip contentStyle={tooltipStyle} /></PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {positionDistribution.map((item) => <div key={item.name} className="flex items-center justify-between"><span className="flex items-center gap-1.5 text-slate-400"><span className="h-2 w-2 rounded-full" style={{ background: item.color }} />{item.name}</span><b className="text-white">{item.value}</b></div>)}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard icon={MousePointerClick} label="Clics orgánicos" value={numberFmt.format(kpis.clicsOrganicos.value)} delta={kpis.clicsOrganicos.mom} note="Search Console" />
              <KpiCard icon={Eye} label="Impresiones" value={numberFmt.format(kpis.impresiones.value)} delta={kpis.impresiones.mom} note="Search Console" />
              <KpiCard icon={Gauge} label="CTR orgánico" value={`${((kpis.clicsOrganicos.value / kpis.impresiones.value) * 100).toFixed(1)}%`} delta={1.8} note="clics / impresiones" />
              <KpiCard icon={TrendingUp} label="Posición media" value={kpis.posicionPromedio.value.toFixed(1)} delta={kpis.posicionPromedio.mom} note="menor es mejor" />
            </div>

            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              <DataTable title="Top búsquedas orgánicas" columns={["Consulta", "Clics", "Impr.", "CTR"]} rows={topQueries.slice(0, 8).map((row) => [row.keyword, row.clicks, row.impressions, `${row.ctr.toFixed(1)}%`])} />
              <DataTable title="Top páginas orgánicas" columns={["Página", "Clics", "Impr.", "CTR"]} rows={topPages.map((row) => [row.page, row.clicks, row.impressions, `${row.ctr.toFixed(1)}%`])} />
            </div>
          </>
        ) : <SourceNotice name="Google Search Console" onConfigure={() => setShowSettings(true)} />}
      </section>

      <section className="mt-8">
        <SectionTitle title="Comportamiento orgánico · Google Analytics 4" description="Solo usuarios y sesiones cuyo canal es Organic Search." />
        {connections.analytics ? (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard icon={Users} label="Sesiones orgánicas" value={numberFmt.format(organicSessions)} delta={kpis.sesiones.mom} note="vs. período anterior" />
              <KpiCard icon={Users} label="Usuarios orgánicos" value={numberFmt.format(organicUsers)} delta={8.4} note="usuarios activos" />
              <KpiCard icon={Gauge} label="Tasa de interacción" value="63.2%" delta={4.7} note="Organic Search" />
              <KpiCard icon={Timer} label="Tiempo de interacción" value="1m 46s" delta={6.1} note="promedio por sesión" />
            </div>
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
              <h3 className="font-semibold text-white">Tasa de interacción orgánica · 12 meses</h3>
              <div className="mt-4 h-64 min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 720, height: 256 }}>
                  <LineChart data={monthlyTrend}><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="mes" stroke="#64748b" /><YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} stroke="#64748b" /><Tooltip contentStyle={tooltipStyle} /><Line type="monotone" dataKey="engagement" name="Interacción orgánica" stroke="#f97316" strokeWidth={2.5} dot={false} /></LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              <HorizontalBars title="Páginas orgánicas más vistas" subtitle="Vistas y engagement de entradas desde Google" data={topPages.map((page) => ({ name: page.page, value: page.clicks * 3, label: `${page.engagement}% interacción` }))} color="#f97316" />
              <HorizontalBars title="Profundidad de sesión orgánica" subtitle="Páginas vistas antes de salir o convertir" data={[{ name: "1 página", value: 57, label: "57%" }, { name: "2 páginas", value: 18, label: "18%" }, { name: "3 páginas", value: 10, label: "10%" }, { name: "4+ páginas", value: 26, label: "26%" }]} color="#14b8a6" />
            </div>
          </>
        ) : <SourceNotice name="Google Analytics 4" onConfigure={() => setShowSettings(true)} />}
      </section>

      <section className="mt-8">
        <SectionTitle title="Conversión orgánica" description="Resultados de negocio atribuidos exclusivamente a Organic Search." />
        {connections.analytics ? (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard icon={ShoppingCart} label="Conversiones orgánicas" value={numberFmt.format(kpis.conversiones.value)} delta={kpis.conversiones.mom} note="GA4" />
              <KpiCard icon={Gauge} label="Tasa de conversión SEO" value={`${organicConversionRate}%`} delta={2.3} note="conversiones / sesiones" />
              <KpiCard icon={CircleDollarSign} label="Ingresos orgánicos" value={currencyFmt.format(kpis.ingresos.value)} delta={kpis.ingresos.mom} note="atribución GA4" />
              <KpiCard icon={CircleDollarSign} label="Ticket promedio" value={currencyFmt.format(Math.round(kpis.ingresos.value / kpis.conversiones.value))} delta={1.6} note="AOV orgánico" />
            </div>
            <div className="mt-4 grid gap-4 xl:grid-cols-2">
              <HorizontalBars title="Embudo orgánico" subtitle="Usuarios únicos por etapa" data={[
                { name: "Vio producto", value: Math.round(organicSessions * 0.38), label: "entrada orgánica" },
                { name: "Agregó al carrito", value: Math.round(kpis.conversiones.value * 3.4), label: "25% avanza" },
                { name: "Inició checkout", value: Math.round(kpis.conversiones.value * 1.8), label: "53% avanza" },
                { name: "Compró", value: kpis.conversiones.value, label: "conversión" },
              ]} color="#10b981" />
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <h3 className="font-semibold text-white">Conversiones orgánicas por mes</h3>
                <p className="text-xs text-slate-500">Tendencia de resultados atribuidos a SEO</p>
                <div className="mt-4 h-64 min-w-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 560, height: 256 }}>
                    <BarChart data={monthlyTrend}><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="mes" stroke="#64748b" /><YAxis stroke="#64748b" /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="conversiones" name="Conversiones SEO" fill="#10b981" radius={[4, 4, 0, 0]} /></BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        ) : <SourceNotice name="Google Analytics 4" onConfigure={() => setShowSettings(true)} />}
      </section>

      <section className="mt-8">
        <SectionTitle title="SEO técnico, competencia y keywords" description="Señales que explican el rendimiento orgánico y priorizan acciones." />
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="font-semibold text-white">Core Web Vitals</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[["LCP", "2.1 s", "≤ 2.5s", true], ["INP", "180 ms", "≤ 200ms", true], ["CLS", "0.08", "≤ 0.1", true], ["TTFB", "0.9 s", "≤ 0.8s", false]].map(([name, value, target, good]) => (
                <div key={String(name)} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
                  <div className="flex justify-between text-xs text-slate-400"><span>{name}</span><span className={`h-2 w-2 rounded-full ${good ? "bg-emerald-400" : "bg-amber-400"}`} /></div>
                  <p className="mt-2 text-xl font-semibold text-white">{value}</p><p className="text-[11px] text-slate-500">Objetivo: {target}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="font-semibold text-white">Auditoría técnica</h3>
            <div className="mt-4 space-y-2">
              {[
                ["Páginas con título duplicado", 18, "bg-rose-400"],
                ["Productos sin schema.org", 47, "bg-rose-400"],
                ["Imágenes sin alt text", 132, "bg-amber-400"],
                ["Enlaces internos rotos", 24, "bg-amber-400"],
                ["Páginas huérfanas", 9, "bg-slate-400"],
              ].map(([label, count, dotClass]) => (
                <div key={String(label)} className="flex items-center justify-between rounded-lg border border-slate-800 px-3 py-2.5 text-sm"><span className="flex items-center gap-2 text-slate-300"><span className={`h-2 w-2 rounded-full ${dotClass}`} />{label}</span><b className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">{count}</b></div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <h3 className="font-semibold text-white">Visibilidad vs. competidores</h3>
            <p className="text-xs text-slate-500">Share of voice orgánico (%)</p>
            <div className="mt-4 h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 360, height: 256 }}>
                <BarChart layout="vertical" data={[{ name: project.domain, value: 38 }, { name: "competidor-a.com", value: 42 }, { name: "competidor-b.com", value: 31 }, { name: "competidor-c.com", value: 22 }]}><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis type="number" stroke="#64748b" /><YAxis type="category" dataKey="name" width={110} stroke="#64748b" fontSize={10} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} /></BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="mt-4"><DataTable title="Keywords orgánicas con mejor desempeño" columns={["Keyword", "Posición", "Cambio", "Volumen", "CTR", "URL"]} rows={topQueries.map((row) => [row.keyword, `#${row.position}`, `${row.change >= 0 ? "↗ +" : "↘ "}${row.change}`, numberFmt.format(row.volume), `${row.ctr.toFixed(1)}%`, row.url])} /></div>
      </section>

      {showSettings && <ProjectSettings project={project} connections={connections} onChange={updateConnections} onClose={() => setShowSettings(false)} />}
    </div>
  )
}

function DataTable({ title, columns, rows }: { title: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <h3 className="border-b border-slate-800 px-4 py-3 font-semibold text-white">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-slate-950/40 text-xs uppercase text-slate-500"><tr>{columns.map((column) => <th key={column} className="px-4 py-3 font-medium">{column}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-800">{rows.map((row, rowIndex) => <tr key={rowIndex} className="hover:bg-slate-800/30">{row.map((cell, index) => <td key={index} className={`px-4 py-2.5 ${index === 0 ? "font-medium text-slate-200" : "text-slate-400"}`}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}

function HorizontalBars({ title, subtitle, data, color }: { title: string; subtitle: string; data: { name: string; value: number; label: string }[]; color: string }) {
  const max = Math.max(...data.map((item) => item.value), 1)
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <h3 className="font-semibold text-white">{title}</h3><p className="text-xs text-slate-500">{subtitle}</p>
      <div className="mt-5 space-y-3">
        {data.map((item) => <div key={item.name} className="grid grid-cols-[minmax(100px,180px)_1fr] items-center gap-3 text-xs"><span className="truncate text-slate-400">{item.name}</span><div className="h-8 rounded bg-slate-950"><div className="flex h-full items-center rounded px-2 text-slate-950" style={{ width: `${Math.max(12, (item.value / max) * 100)}%`, background: color }}><span className="whitespace-nowrap font-medium">{numberFmt.format(item.value)} · {item.label}</span></div></div></div>)}
      </div>
    </div>
  )
}
