"use client"

import { useState } from "react"
import { Sidebar, type ViewKey } from "@/components/seo-platform/sidebar"
import { KpiDashboard } from "@/components/seo-platform/kpi-dashboard"
import { McpAssistant } from "@/components/seo-platform/mcp-assistant"
import { ReportsHistory } from "@/components/seo-platform/reports-history"
import { AgentMonitor } from "@/components/seo-platform/agent-monitor"
import { KeywordMapping } from "@/components/seo-platform/keyword-mapping"
import { ToastProvider } from "@/components/seo-platform/toast"
import { Menu } from "lucide-react"
import { CLIENTS, getKeywordMapping, type Client, type OptimizedCategory } from "@/lib/mock-data"
import { ProjectSelector } from "@/components/seo-platform/project-selector"

export default function Page() {
  const [view, setView] = useState<ViewKey>("dashboard")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [projects, setProjects] = useState<Client[]>(CLIENTS)
  const [selectedProject, setSelectedProject] = useState<Client | null>(null)
  const [projectMappings, setProjectMappings] = useState<Record<string, OptimizedCategory[]>>({})

  if (!selectedProject) {
    return (
      <ProjectSelector
        projects={projects}
        onSelect={setSelectedProject}
        onCreate={(project) => {
          setProjects((current) => [project, ...current])
          setSelectedProject(project)
        }}
      />
    )
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar
          active={view}
          onSelect={(v) => {
            setView(v)
            setMobileOpen(false)
          }}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          projectName={selectedProject.name}
          onChangeProject={() => setSelectedProject(null)}
        />

        <div className="flex flex-1 min-w-0 flex-col">
          {/* Barra superior (móvil) */}
          <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900/60 px-4 py-3 lg:hidden">
            <button
              onClick={() => setMobileOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-slate-800 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="h-4 w-4" />
              Menú
            </button>
            <span className="text-sm font-semibold text-slate-200">Enova SEO</span>
          </header>

          <main className="min-w-0 flex-1">
            {view === "dashboard" && (
              <KpiDashboard clientId={selectedProject.id} projectName={selectedProject.name} />
            )}
            {view === "assistant" && (
              <McpAssistant clientId={selectedProject.id} projectName={selectedProject.name} />
            )}
            {view === "keywords" && (
              <KeywordMapping
                project={selectedProject}
                categories={projectMappings[selectedProject.id] ?? getKeywordMapping(selectedProject.id)}
                onImport={(categories) =>
                  setProjectMappings((current) => ({ ...current, [selectedProject.id]: categories }))
                }
              />
            )}
            {view === "history" && (
              <ReportsHistory
                project={selectedProject}
                categories={projectMappings[selectedProject.id] ?? getKeywordMapping(selectedProject.id)}
              />
            )}
            {view === "admin" && <AgentMonitor />}
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
