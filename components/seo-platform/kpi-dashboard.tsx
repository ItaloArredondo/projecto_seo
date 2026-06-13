"use client"

import { useMemo, useState } from "react"
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts"
import {
  MousePointerClick,
  Eye,
  TrendingUp,
  Users,
  ShoppingCart,
  CircleDollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"
import { CLIENTS, getKpis, getTrendData } from "@/lib/mock-data"
import { ClientSelect } from "./client-select"
import { PageHeader } from "./page-header"

const numberFmt = new Intl.NumberFormat("es-PE")
const currencyFmt = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  maximumFractionDigits: 0,
})

function Delta({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const positive = value >= 0
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-medium ${
        positive ? "text-emerald-400" : "text-rose-400"
      }`}
    >
      {positive ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : (
        <ArrowDownRight className="h-3 w-3" />
      )}
      {positive ? "+" : ""}
      {value}
      {suffix}
    </span>
  )
}

function KpiCard({
  icon: Icon,
  label,
  value,
  wow,
  mom,
}: {
  icon: typeof Eye
  label: string
  value: string
  wow: number
  mom: number
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600/15">
          <Icon className="h-4 w-4 text-indigo-400" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-100">{value}</p>
      <div className="mt-2 flex items-center gap-3">
        <span className="flex items-center gap-1 text-[11px] text-slate-500">
          WoW <Delta value={wow} />
        </span>
        <span className="flex items-center gap-1 text-[11px] text-slate-500">
          MoM <Delta value={mom} />
        </span>
      </div>
    </div>
  )
}

const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid #1e293b",
  borderRadius: "0.5rem",
  color: "#e2e8f0",
  fontSize: "12px",
}

export function KpiDashboard() {
  const [clientId, setClientId] = useState(CLIENTS[0].id)
  const kpis = useMemo(() => getKpis(clientId), [clientId])
  const trend = useMemo(() => getTrendData(clientId), [clientId])

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Dashboard de KPIs"
        subtitle="CU-03 · Visualización de métricas en tiempo real (Google Search Console + GA4)"
      />

      <div className="mb-6 max-w-md">
        <label className="mb-1.5 block text-xs font-medium text-slate-400">
          Cliente de la muestra
        </label>
        <ClientSelect value={clientId} onChange={setClientId} />
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          icon={MousePointerClick}
          label="Clics Orgánicos"
          value={numberFmt.format(kpis.clicsOrganicos.value)}
          wow={kpis.clicsOrganicos.wow}
          mom={kpis.clicsOrganicos.mom}
        />
        <KpiCard
          icon={Eye}
          label="Impresiones"
          value={numberFmt.format(kpis.impresiones.value)}
          wow={kpis.impresiones.wow}
          mom={kpis.impresiones.mom}
        />
        <KpiCard
          icon={TrendingUp}
          label="Posición Prom."
          value={kpis.posicionPromedio.value.toFixed(1)}
          wow={kpis.posicionPromedio.wow}
          mom={kpis.posicionPromedio.mom}
        />
        <KpiCard
          icon={Users}
          label="Sesiones (GA4)"
          value={numberFmt.format(kpis.sesiones.value)}
          wow={kpis.sesiones.wow}
          mom={kpis.sesiones.mom}
        />
        <KpiCard
          icon={ShoppingCart}
          label="Conversiones"
          value={numberFmt.format(kpis.conversiones.value)}
          wow={kpis.conversiones.wow}
          mom={kpis.conversiones.mom}
        />
        <KpiCard
          icon={CircleDollarSign}
          label="Ingresos (GA4)"
          value={currencyFmt.format(kpis.ingresos.value)}
          wow={kpis.ingresos.wow}
          mom={kpis.ingresos.mom}
        />
      </div>

      {/* Gráfico combinado: posición SERP vs transacciones */}
      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 xl:col-span-2">
          <h3 className="text-sm font-semibold text-slate-200">
            Correlación: Posición en SERP vs. Transacciones
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            La mejora de posición (eje invertido) impulsa las conversiones comerciales del e-commerce
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="semana" stroke="#64748b" fontSize={11} />
                <YAxis
                  yAxisId="left"
                  reversed
                  stroke="#818cf8"
                  fontSize={11}
                  domain={[4, "dataMax + 2"]}
                  label={{ value: "Pos.", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 10 }}
                />
                <YAxis yAxisId="right" orientation="right" stroke="#34d399" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  yAxisId="right"
                  dataKey="transacciones"
                  name="Transacciones"
                  fill="#34d399"
                  radius={[3, 3, 0, 0]}
                  barSize={18}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="posicion"
                  name="Posición promedio"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#818cf8" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-200">Clics Orgánicos por Semana</h3>
          <p className="mt-0.5 text-xs text-slate-500">Tendencia de tráfico orgánico (GSC)</p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="clicsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="semana" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="clics"
                  name="Clics"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#clicsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ingresos */}
      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900 p-4">
        <h3 className="text-sm font-semibold text-slate-200">Ingresos atribuidos a tráfico orgánico (GA4)</h3>
        <p className="mt-0.5 text-xs text-slate-500">Estimación de ingresos en soles por semana</p>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="semana" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `S/${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(v) => currencyFmt.format(Number(v))}
              />
              <Bar dataKey="ingresos" name="Ingresos" fill="#34d399" radius={[3, 3, 0, 0]} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
