"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
  Home, FlaskConical, BookOpen, Search, Trophy, Map as MapIcon,
  StickyNote, Menu, X, Zap, BookMarked, Rocket,
} from "lucide-react"

import { MODULES } from "@/lib/curriculum"
import { useProgress } from "@/components/progress-provider"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

// Mappage icône depuis le nom string du curriculum
const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
}

const NAV_TOP = [
  { href: "/", label: "Tableau de bord", icon: Home },
  { href: "/lessons", label: "Toutes les leçons", icon: BookOpen },
  { href: "/lab", label: "Laboratoire", icon: FlaskConical },
  { href: "/exercises", label: "Mode entraînement", icon: Zap },
  { href: "/projects", label: "Mini-projets & final", icon: Rocket },
  { href: "/path", label: "Du cours au langage", icon: MapIcon },
]

const NAV_REF = [
  { href: "/glossary", label: "Glossaire", icon: BookMarked },
  { href: "/cheatsheet", label: "Cheat sheet", icon: Search },
  { href: "/mcuscript", label: "Construire McuScript", icon: Wand },
  { href: "/notes", label: "Notes & badges", icon: StickyNote },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { progress, xpForNextLevel } = useProgress()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // calcul XP courant dans le niveau
  const xpInLevel = React.useMemo(() => {
    let lvl = 1
    let need = 50
    let acc = 0
    while (progress.xp >= acc + need) { acc += need; lvl++; need = 50 * lvl }
    return { current: progress.xp - acc, total: need }
  }, [progress.xp])

  return (
    <div className="relative z-10 flex min-h-screen">
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar/80 backdrop-blur sticky top-0 h-screen">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Sidebar — mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="fixed left-0 top-0 z-50 h-full w-80 border-r border-sidebar-border bg-sidebar lg:hidden">
            <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </>
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Ouvrir le menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" />
          </Button>

          <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <span className="size-2 rounded-full bg-primary animate-pulse-soft" />
            <span>session active</span>
          </div>

          <div className="flex-1" />

          {/* XP / niveau */}
          <div className="hidden sm:flex items-center gap-3">
            <Badge variant="outline" className="font-mono text-xs gap-1">
              <Trophy className="size-3 text-accent" />
              Niveau {progress.level}
            </Badge>
            <div className="w-44">
              <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground mb-1">
                <span>{progress.xp} XP</span>
                <span>{xpForNextLevel()} pour {progress.level + 1}</span>
              </div>
              <Progress
                value={(xpInLevel.current / xpInLevel.total) * 100}
                className="h-1.5"
              />
            </div>
          </div>

          <Badge variant="outline" className="font-mono text-xs gap-1">
            <BookOpen className="size-3 text-primary" />
            {progress.completedLessons.length} leçons
          </Badge>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-10 lg:py-10">{children}</main>

        <footer className="border-t border-border px-4 py-6 lg:px-10 text-xs font-mono text-muted-foreground">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>McuLab — apprends l&apos;ASM, construis ton langage.</span>
            <span>de l&apos;assembleur → IR → LLVM → McuScript → microcontrôleurs</span>
          </div>
        </footer>
      </div>
    </div>
  )
}

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string
  onNavigate?: () => void
}) {
  const { progress } = useProgress()

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border px-5 py-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 group"
        >
          <div className="relative">
            <div className="size-8 rounded-md bg-primary/15 border border-primary/40 grid place-items-center">
              <Cpu className="size-4 text-primary" />
            </div>
            <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-accent" />
          </div>
          <div className="leading-tight">
            <div className="font-mono text-sm font-semibold tracking-tight">
              McuLab<span className="text-primary">.</span>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground">
              ASM → McuScript
            </div>
          </div>
        </Link>
        {onNavigate && (
          <Button variant="ghost" size="icon" onClick={onNavigate} aria-label="Fermer">
            <X className="size-4" />
          </Button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Navigation principale */}
        <div>
          <SidebarLabel>Navigation</SidebarLabel>
          <ul className="space-y-0.5">
            {NAV_TOP.map((item) => (
              <SidebarLink
                key={item.href}
                href={item.href}
                active={pathname === item.href}
                onClick={onNavigate}
              >
                <item.icon className="size-4" />
                {item.label}
              </SidebarLink>
            ))}
          </ul>
        </div>

        {/* Modules de cours */}
        <div>
          <SidebarLabel>Parcours</SidebarLabel>
          <ul className="space-y-0.5">
            {MODULES.map((m, i) => {
              const Icon = ICON_MAP[m.icon] ?? Cpu
              const completedInModule = m.lessons.filter((l) =>
                progress.completedLessons.includes(l.slug),
              ).length
              const total = m.lessons.length
              const isActive = pathname === `/modules/${m.slug}`
              return (
                <li key={m.slug}>
                  <Link
                    href={`/modules/${m.slug}`}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                      "hover:bg-sidebar-accent",
                      isActive && "bg-sidebar-accent text-sidebar-accent-foreground",
                    )}
                  >
                    <span className="font-mono text-[10px] text-muted-foreground w-4">
                      0{i + 1}
                    </span>
                    <Icon className="size-4 text-primary/80" />
                    <span className="flex-1 truncate">{m.title}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {completedInModule}/{total}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Référence */}
        <div>
          <SidebarLabel>Référence</SidebarLabel>
          <ul className="space-y-0.5">
            {NAV_REF.map((item) => (
              <SidebarLink
                key={item.href}
                href={item.href}
                active={pathname === item.href}
                onClick={onNavigate}
              >
                <item.icon className="size-4" />
                {item.label}
              </SidebarLink>
            ))}
          </ul>
        </div>
      </nav>

      <div className="border-t border-sidebar-border px-5 py-3 text-[10px] font-mono text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-primary" />
          progression sauvegardée localement
        </div>
      </div>
    </div>
  )
}

function SidebarLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-3 mb-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
      {children}
    </div>
  )
}

function SidebarLink({
  href,
  active,
  onClick,
  children,
}: {
  href: string
  active: boolean
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
          "hover:bg-sidebar-accent",
          active && "bg-sidebar-accent text-sidebar-accent-foreground border border-sidebar-border",
        )}
      >
        {children}
      </Link>
    </li>
  )
}
