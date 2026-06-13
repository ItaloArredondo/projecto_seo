"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, Database, KeyRound, Settings, ShoppingBag, X } from "lucide-react"
import type { Client } from "@/lib/mock-data"

export interface SourceConnections {
  searchConsole: boolean
  analytics: boolean
  dataForSeo: boolean
  shopify: boolean
}

type SettingsTab = "General" | "Search Console" | "Google Analytics" | "DataForSEO" | "Shopify"

const TABS: SettingsTab[] = ["General", "Search Console", "Google Analytics", "DataForSEO", "Shopify"]

export function useProjectConnections(projectId: string) {
  const [connections, setConnections] = useState<SourceConnections>({
    searchConsole: true,
    analytics: true,
    dataForSeo: true,
    shopify: false,
  })

  useEffect(() => {
    const stored = window.localStorage.getItem(`seo-connections:${projectId}`)
    if (stored) setConnections(JSON.parse(stored) as SourceConnections)
  }, [projectId])

  function update(next: SourceConnections) {
    setConnections(next)
    window.localStorage.setItem(`seo-connections:${projectId}`, JSON.stringify(next))
  }

  return { connections, updateConnections: update }
}

function ConnectionCard({
  title,
  description,
  connected,
  onToggle,
  children,
}: {
  title: string
  description: string
  connected: boolean
  onToggle: () => void
  children?: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">{description}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
          connected ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-100 text-slate-600"
        }`}>
          <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-400" : "bg-slate-500"}`} />
          {connected ? "Conectado" : "No conectado"}
        </span>
      </div>
      {children}
      <button
        onClick={onToggle}
        className={`mt-5 rounded-lg px-4 py-2.5 text-sm font-semibold ${
          connected
            ? "border border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
            : "bg-[#d7ff00] text-slate-950 hover:bg-[#c8ed00]"
        }`}
      >
        {connected ? "Desconectar" : `Conectar ${title}`}
      </button>
    </section>
  )
}

export function ProjectSettings({
  project,
  connections,
  onChange,
  onClose,
}: {
  project: Client
  connections: SourceConnections
  onChange: (connections: SourceConnections) => void
  onClose: () => void
}) {
  const [tab, setTab] = useState<SettingsTab>("General")
  const [name, setName] = useState(project.name)
  const [domain, setDomain] = useState(project.domain)

  function toggle(key: keyof SourceConnections) {
    onChange({ ...connections, [key]: !connections[key] })
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/45 p-4 backdrop-blur-sm">
      <div className="mx-auto my-5 w-full max-w-4xl rounded-2xl border border-slate-300 bg-white shadow-2xl">
        <header className="flex items-start justify-between border-b border-slate-200 p-6">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-950">
              <Settings className="h-5 w-5 text-black" />
              Configuración del proyecto
            </h2>
            <p className="mt-1 text-sm text-slate-600">{project.name} · Conexiones y fuentes de datos orgánicos</p>
          </div>
          <button onClick={onClose} className="text-slate-600 hover:text-slate-950" aria-label="Cerrar configuración">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 p-3">
          {TABS.map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                tab === item ? "bg-[#d7ff00] text-slate-950" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === "General" && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-lg font-semibold text-slate-950">Información del proyecto</h3>
              <p className="mt-1 text-sm text-slate-600">Nombre, dominio, conversión, moneda y ubicación SERP.</p>
              <div className="mt-5 grid gap-4">
                <label>
                  <span className="mb-1.5 block text-sm text-slate-700">Nombre del proyecto</span>
                  <input value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-[#f4f4f0] px-3 py-2.5 text-slate-950" />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm text-slate-700">Dominio</span>
                  <input value={domain} onChange={(event) => setDomain(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-[#f4f4f0] px-3 py-2.5 text-slate-950" />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="mb-1.5 block text-sm text-slate-700">Tipo de conversión</span>
                    <select className="w-full rounded-lg border border-slate-300 bg-[#f4f4f0] px-3 py-2.5 text-slate-950">
                      <option>Compras</option><option>Leads</option>
                    </select>
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm text-slate-700">Moneda</span>
                    <select className="w-full rounded-lg border border-slate-300 bg-[#f4f4f0] px-3 py-2.5 text-slate-950">
                      <option>Sol peruano (S/)</option><option>Dólar estadounidense (US$)</option><option>Euro (€)</option>
                    </select>
                  </label>
                </div>
                <label>
                  <span className="mb-1.5 block text-sm text-slate-700">Ubicación SERP por defecto</span>
                  <select className="w-full rounded-lg border border-slate-300 bg-[#f4f4f0] px-3 py-2.5 text-slate-950">
                    <option>Perú</option><option>Chile</option><option>México</option><option>Colombia</option>
                  </select>
                </label>
              </div>
              <button onClick={onClose} className="mt-5 rounded-lg bg-[#d7ff00] px-4 py-2.5 text-sm font-semibold text-slate-950">
                Guardar cambios
              </button>
            </section>
          )}

          {tab === "Search Console" && (
            <ConnectionCard
              title="Google Search Console"
              description="Obtiene clics, impresiones, CTR, posición media, consultas y páginas orgánicas. La autorización usa OAuth 2.0 en modo solo lectura."
              connected={connections.searchConsole}
              onToggle={() => toggle("searchConsole")}
            >
              <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
                Propiedad sugerida: <span className="font-mono text-black">sc-domain:{project.domain.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
              </div>
            </ConnectionCard>
          )}

          {tab === "Google Analytics" && (
            <ConnectionCard
              title="Google Analytics 4"
              description="Conecta la propiedad GA4 para sesiones orgánicas, usuarios, engagement, conversiones, ingresos y embudo. Acceso de solo lectura."
              connected={connections.analytics}
              onToggle={() => toggle("analytics")}
            >
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm text-slate-700">ID de propiedad GA4</span>
                <input placeholder="Ej. 123456789" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950" />
              </label>
            </ConnectionCard>
          )}

          {tab === "DataForSEO" && (
            <ConnectionCard
              title="DataForSEO"
              description="Consulta rankings, volumen, SERP y competidores. Puedes usar la cuenta de la organización o credenciales propias del cliente."
              connected={connections.dataForSeo}
              onToggle={() => toggle("dataForSeo")}
            >
              <select className="mt-4 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950">
                <option>Organización (cuenta DataForSEO compartida)</option>
                <option>Cuenta propia del cliente</option>
              </select>
            </ConnectionCard>
          )}

          {tab === "Shopify" && (
            <ConnectionCard
              title="Shopify"
              description="Conecta pedidos, productos y clientes en modo solo lectura para validar ingresos y conversiones atribuidas al canal orgánico."
              connected={connections.shopify}
              onToggle={() => toggle("shopify")}
            >
              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm text-slate-700">Dominio de la tienda</span>
                <input placeholder="mitienda.myshopify.com" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950" />
              </label>
            </ConnectionCard>
          )}
        </div>

        <footer className="flex flex-wrap gap-2 border-t border-slate-200 px-6 py-4 text-xs text-slate-500">
          {[
            ["GSC", connections.searchConsole],
            ["GA4", connections.analytics],
            ["DataForSEO", connections.dataForSeo],
            ["Shopify", connections.shopify],
          ].map(([label, connected]) => (
            <span key={String(label)} className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f4f0] px-2.5 py-1">
              {connected ? <CheckCircle2 className="h-3 w-3 text-emerald-400" /> : <Database className="h-3 w-3 text-slate-600" />}
              {label}
            </span>
          ))}
        </footer>
      </div>
    </div>
  )
}
