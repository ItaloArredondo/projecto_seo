"use client"

import { useEffect, useRef, useState } from "react"
import { Bot, Send, User, Loader2, Sparkles } from "lucide-react"
import { CLIENTS } from "@/lib/mock-data"
import {
  LOADING_STAGES,
  processQuery,
  buildAgentLog,
  type AiReport,
  type AgentLogPayload,
} from "@/lib/seo-engine"
import { AiReportCard } from "./ai-report-card"
import { TracePanel } from "./trace-panel"
import { ClientSelect } from "./client-select"
import { PageHeader } from "./page-header"

interface Message {
  id: number
  role: "user" | "assistant"
  text?: string
  report?: AiReport
}

const SUGGESTIONS = [
  "¿Cómo han mejorado las categorías que optimizamos hace 1 mes en el keyword mapping?",
  "¿Cuántas conversiones tenemos este periodo?",
  "¿Cuál es la keyword con mayor mejora de posición?",
  "Analiza el rendimiento del blog y contenido informacional",
]

export function McpAssistant() {
  const [clientId, setClientId] = useState(CLIENTS[0].id)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [stageIndex, setStageIndex] = useState<number>(-1)
  const [lastLog, setLastLog] = useState<AgentLogPayload | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const isLoading = stageIndex >= 0

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, stageIndex])

  async function runQuery(prompt: string) {
    if (!prompt.trim() || isLoading) return
    const client = CLIENTS.find((c) => c.id === clientId)!
    const userMsg: Message = { id: Date.now(), role: "user", text: prompt }
    setMessages((prev) => [...prev, userMsg])
    setInput("")

    // Animaciones de carga técnica secuenciales (Diagrama de Secuencia 4.2.1-B)
    for (let i = 0; i < LOADING_STAGES.length; i++) {
      setStageIndex(i)
      await new Promise((r) => setTimeout(r, 850))
    }

    const result = processQuery(prompt, client.id)
    const reportId = `rpt_${Math.floor(1000 + Math.random() * 8999)}`
    const log = buildAgentLog(reportId)
    setLastLog(log)

    setStageIndex(-1)
    if (result.type === "answer") {
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: "assistant", text: result.text }])
    } else {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", report: result.report },
      ])
    }
  }

  return (
    <div className="flex h-[calc(100vh-0px)] flex-col lg:h-screen">
      <div className="border-b border-slate-800 px-4 py-5 sm:px-6 lg:px-8">
        <PageHeader
          title="Asistente Conversacional MCP"
          subtitle="Núcleo del MVP · Model Context Protocol + Agentes de IA (Extractor → Analista → Redactor)"
        />
        <div className="max-w-md">
          <ClientSelect value={clientId} onChange={setClientId} />
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 xl:grid-cols-[1fr_360px]">
        {/* Columna de chat */}
        <div className="flex min-h-0 flex-col">
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
            {messages.length === 0 && !isLoading && (
              <div className="mx-auto max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600/15">
                  <Sparkles className="h-6 w-6 text-indigo-400" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-slate-200">
                  Ingresa una consulta en lenguaje natural
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  El analista SEO puede solicitar análisis sobre keywords, categorías o contenido.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => runQuery(s)}
                      className="rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-left text-sm text-slate-300 transition-colors hover:border-indigo-500/50 hover:bg-slate-800"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600">
                    <Bot className="h-4 w-4 text-white" />
                  </span>
                )}
                <div
                  className={
                    m.role === "user"
                      ? "max-w-lg rounded-2xl rounded-tr-sm bg-indigo-600 px-4 py-2.5 text-sm text-white"
                      : "max-w-2xl flex-1"
                  }
                >
                  {m.text && <p className="leading-relaxed">{m.text}</p>}
                  {m.report && <AiReportCard report={m.report} />}
                </div>
                {m.role === "user" && (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800">
                    <User className="h-4 w-4 text-slate-300" />
                  </span>
                )}
              </div>
            ))}

            {/* Estados de carga técnica */}
            {isLoading && (
              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600">
                  <Bot className="h-4 w-4 text-white" />
                </span>
                <div className="flex-1 space-y-2">
                  {LOADING_STAGES.map((stage, i) => {
                    const done = i < stageIndex
                    const current = i === stageIndex
                    if (i > stageIndex) return null
                    return (
                      <div
                        key={stage.tag}
                        className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 ${
                          current
                            ? "border-indigo-500/40 bg-indigo-600/10"
                            : "border-slate-800 bg-slate-950/40"
                        }`}
                      >
                        {current ? (
                          <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-indigo-400" />
                        ) : (
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        )}
                        <div className="min-w-0">
                          <span
                            className={`font-mono text-[11px] font-semibold ${
                              done ? "text-emerald-400" : "text-indigo-300"
                            }`}
                          >
                            [{stage.tag}]
                          </span>
                          <p className="text-xs leading-relaxed text-slate-400">{stage.label}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-slate-800 bg-slate-900/50 p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                runQuery(input)
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Ej: Revisa el keyword mapping de la categoría Zapatillas..."
                className="flex-1 rounded-lg border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </div>
        </div>

        {/* Panel de trazabilidad */}
        <div className="hidden min-h-0 overflow-y-auto xl:block">
          <TracePanel lastLog={lastLog} />
        </div>
      </div>

      {/* Trazabilidad en móvil/tablet */}
      <div className="border-t border-slate-800 xl:hidden">
        <TracePanel lastLog={lastLog} />
      </div>
    </div>
  )
}
