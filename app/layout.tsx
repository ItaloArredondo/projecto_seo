import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Enova SEO Intelligence Platform",
  description: "Plataforma para centralizar datos orgánicos, keyword mappings y reportes SEO.",
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
}

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f4f4f0",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="bg-[#f4f4f0]">
      <body className="bg-[#f4f4f0] font-sans text-[#171a21] antialiased">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
