"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Menu } from "lucide-react"
import { Sidebar, type ViewKey } from "@/components/seo-platform/sidebar"
import { KpiDashboard } from "@/components/seo-platform/kpi-dashboard"
import { McpAssistant } from "@/components/seo-platform/mcp-assistant"
import { ReportsHistory } from "@/components/seo-platform/reports-history"
import { AgentMonitor } from "@/components/seo-platform/agent-monitor"
import { KeywordMapping } from "@/components/seo-platform/keyword-mapping"
import { ToastProvider } from "@/components/seo-platform/toast"
import { CLIENTS, getKeywordMapping, type Client, type OptimizedCategory } from "@/lib/mock-data"
import { ProjectSelector } from "@/components/seo-platform/project-selector"
import { getCurrentUser, logoutUser, type AuthUser } from "@/lib/auth"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [view, setView] = useState<ViewKey>("dashboard")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [projects, setProjects] = useState<Client[]>(CLIENTS)
  const [selectedProject, setSelectedProject] = useState<Client | null>(null)
  const [projectMappings, setProjectMappings] = useState<Record<string, OptimizedCategory[]>>({})

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) router.replace("/login")
    else setUser(currentUser)
    setCheckingSession(false)
  }, [router])

  if (checkingSession || !user) {
    return <div className="grid min-h-screen place-items-center bg-[#f4f4f0] text-sm text-slate-500">Comprobando sesión...</div>
  }

  function logout() {
    logoutUser()
    router.replace("/")
  }

  if (!selectedProject) {
    return (
      <ProjectSelector
        projects={projects}
        user={user}
        onLogout={logout}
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
      <div className="flex min-h-screen bg-[#f4f4f0] text-slate-950">
        <Sidebar
          active={view}
          onSelect={(nextView) => {
            setView(nextView)
            setMobileOpen(false)
          }}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          projectName={selectedProject.name}
          onChangeProject={() => setSelectedProject(null)}
          user={user}
          onLogout={logout}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
            <button onClick={() => setMobileOpen(true)} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm" aria-label="Abrir menú de navegación">
              <Menu className="h-4 w-4" /> Menú
            </button>
            <span className="text-sm font-bold">enova. SEO</span>
          </header>

          <main className="min-w-0 flex-1">
            {view === "dashboard" && <KpiDashboard project={selectedProject} />}
            {view === "assistant" && <McpAssistant clientId={selectedProject.id} projectName={selectedProject.name} />}
            {view === "keywords" && (
              <KeywordMapping
                project={selectedProject}
                categories={projectMappings[selectedProject.id] ?? getKeywordMapping(selectedProject.id)}
                onImport={(categories) => setProjectMappings((current) => ({ ...current, [selectedProject.id]: categories }))}
              />
            )}
            {view === "history" && <ReportsHistory project={selectedProject} categories={projectMappings[selectedProject.id] ?? getKeywordMapping(selectedProject.id)} />}
            {view === "admin" && <AgentMonitor />}
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
