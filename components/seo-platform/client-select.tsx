"use client"

import { ChevronDown } from "lucide-react"
import { CLIENTS } from "@/lib/mock-data"

export function ClientSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 pr-9 text-sm text-slate-200 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        aria-label="Seleccionar cliente"
      >
        {CLIENTS.map((c) => (
          <option key={c.id} value={c.id} className="bg-slate-900">
            {c.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
    </div>
  )
}
