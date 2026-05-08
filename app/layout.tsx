import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"

import { ProgressProvider } from "@/components/progress-provider"
import { AppShell } from "@/components/app-shell"
import { Toaster } from "@/components/ui/sonner"

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
})
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: "McuLab — Apprendre l'assembleur, construire son langage",
  description:
    "Plateforme interactive : de l'assembleur à la conception de votre propre langage pour microcontrôleurs (McuScript).",
  generator: "v0.app",
}

export const viewport: Viewport = {
  themeColor: "#0d1117",
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`dark ${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground">
        <ProgressProvider>
          <Suspense fallback={null}>
            <AppShell>{children}</AppShell>
          </Suspense>
          <Toaster position="bottom-right" />
        </ProgressProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
