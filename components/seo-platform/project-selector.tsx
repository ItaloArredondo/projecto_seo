"use client"

import { useState } from "react"
import { Globe2, Plus, X } from "lucide-react"
import type { Client, ClientIndustry } from "@/lib/mock-data"

const CURRENCIES = [
  "Sol peruano (S/)",
  "Dólar estadounidense (US$)",
  "Euro (€)",
  "Peso mexicano (MX$)",
  "Peso colombiano (CO$)",
  "Peso chileno (CL$)",
  "Peso argentino (AR$)",
  "Real brasileño (R$)",
  "Libra esterlina (£)",
]

interface ProjectForm {
  name: string
  domain: string
  conversionType: "Compras" | "Leads"
  currency: string
}

const EMPTY_FORM: ProjectForm = {
  name: "",
  domain: "",
  conversionType: "Compras",
  currency: "Sol peruano (S/)",
}

function ProjectModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (form: ProjectForm) => void
}) {
  const [form, setForm] = useState(EMPTY_FORM)

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (form.name.trim()) onCreate(form)
        }}
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Crear proyecto de analítica</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              Cada proyecto representa un dominio o cliente. Luego podrás cargar su keyword mapping.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-200">Nombre del proyecto</span>
            <input
              autoFocus
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Ej. Enova Website"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-200">Dominio (opcional)</span>
            <input
              value={form.domain}
              onChange={(event) => setForm({ ...form, domain: event.target.value })}
              placeholder="Ej. enova.agency"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </label>

          <fieldset>
            <legend className="text-sm font-medium text-slate-200">Tipo de conversión</legend>
            <p className="mt-1 text-xs text-slate-500">Define qué cuenta como resultado de negocio.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {(["Compras", "Leads"] as const).map((type) => (
                <label
                  key={type}
                  className={`cursor-pointer rounded-xl border p-4 ${
                    form.conversionType === type
                      ? "border-indigo-500 bg-indigo-500/10"
                      : "border-slate-700 bg-slate-950/40"
                  }`}
                >
                  <input
                    type="radio"
                    className="mr-2 accent-indigo-500"
                    checked={form.conversionType === type}
                    onChange={() => setForm({ ...form, conversionType: type })}
                  />
                  <span className="font-medium text-slate-100">{type}</span>
                  <p className="mt-1 text-xs text-slate-500">
                    {type === "Compras" ? "E-commerce, ingresos y ticket medio." : "Formularios, contactos y cotizaciones."}
                  </p>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-200">Moneda</span>
            <select
              value={form.currency}
              onChange={(event) => setForm({ ...form, currency: event.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            >
              {CURRENCIES.map((currency) => <option key={currency}>{currency}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300">
            Cancelar
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500">
            Crear proyecto
          </button>
        </div>
      </form>
    </div>
  )
}

export function ProjectSelector({
  projects,
  onSelect,
  onCreate,
}: {
  projects: Client[]
  onSelect: (project: Client) => void
  onCreate: (project: Client) => void
}) {
  const [showModal, setShowModal] = useState(false)

  function createProject(form: ProjectForm) {
    const now = new Date().toISOString()
    const project: Client = {
      id: `Client_${Date.now()}`,
      name: form.name.trim(),
      domain: form.domain.trim() || "Dominio pendiente",
      industry: "E-commerce Moda" as ClientIndustry,
      conversionType: form.conversionType,
      currency: form.currency,
      created_at: now,
      updated_at: now,
    }
    onCreate(project)
    setShowModal(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 px-5 py-8 text-slate-100 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p className="text-sm font-semibold text-indigo-400">Enova SEO</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Seleccionar proyecto</h1>
            <p className="mt-1 text-sm text-slate-400">Elige un cliente para abrir sus datos, reportes y keyword mapping.</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Nuevo proyecto
          </button>
        </header>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => onSelect(project)}
              className="group min-h-44 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-left transition hover:-translate-y-0.5 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-950/20"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">{project.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                    <Globe2 className="h-3.5 w-3.5" />
                    {project.domain}
                  </p>
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] text-slate-400 group-hover:bg-indigo-500/15 group-hover:text-indigo-300">
                  Abrir
                </span>
              </div>
              <div className="mt-10 flex items-center justify-between text-xs text-slate-500">
                <span>{project.conversionType ?? "Compras"}</span>
                <span>{new Date(project.updated_at).toLocaleDateString("es-PE")}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {showModal && <ProjectModal onClose={() => setShowModal(false)} onCreate={createProject} />}
    </div>
  )
}
