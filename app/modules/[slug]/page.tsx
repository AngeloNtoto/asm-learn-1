"use client"

import Link from "next/link"
import { notFound, useParams } from "next/navigation"
import {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
  ArrowRight, CheckCircle2, Clock, Sparkles,
} from "lucide-react"

import { MODULES } from "@/lib/curriculum"
import { useProgress } from "@/components/progress-provider"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
}

export default function ModulePage() {
  const { slug } = useParams<{ slug: string }>()
  const m = MODULES.find((x) => x.slug === slug)
  if (!m) notFound()
  const { progress } = useProgress()
  const Icon = ICON_MAP[m!.icon] ?? Cpu
  const idx = MODULES.findIndex((x) => x.slug === slug)

  const total = m!.lessons.length
  const done = m!.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length
  const moduleXp = m!.lessons.reduce(
    (acc, l) => acc + l.exercises.reduce((s, e) => s + e.xp, 0),
    0,
  )

  const next = m!.lessons.find((l) => !progress.completedLessons.includes(l.slug)) ?? m!.lessons[0]

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="text-xs font-mono text-muted-foreground">
        <Link href="/lessons" className="hover:text-foreground">leçons</Link>
        {" / "}
        <span className="text-foreground">{m!.title}</span>
      </div>

      <header className="rounded-xl border border-border bg-card/60 p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="size-12 rounded-md bg-primary/10 border border-primary/30 grid place-items-center shrink-0">
            <Icon className="size-6 text-primary" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono text-[10px]">
                module 0{idx + 1}
              </Badge>
              <Badge variant="outline" className="font-mono text-[10px] gap-1">
                <Sparkles className="size-3 text-accent" /> {moduleXp} XP
              </Badge>
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">{m!.title}</h1>
            <p className="text-muted-foreground leading-relaxed">{m!.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Progress value={total === 0 ? 0 : (done / total) * 100} className="h-1.5 flex-1" />
          <span className="font-mono text-[11px] text-muted-foreground">{done} / {total}</span>
        </div>

        <div>
          <Button asChild>
            <Link href={`/lessons/${next.slug}`}>
              {done === 0 ? "Commencer le module" : "Continuer"} <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="space-y-3">
        <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground pb-1 border-b border-border">
          Leçons du module
        </div>
        <ol className="space-y-2">
          {m!.lessons.map((l, i) => {
            const isDone = progress.completedLessons.includes(l.slug)
            const correctOnLesson = l.exercises.filter(
              (e) => progress.exercises[e.id]?.correct,
            ).length
            const t = l.exercises.length
            return (
              <li key={l.slug}>
                <Link
                  href={`/lessons/${l.slug}`}
                  className={cn(
                    "group flex items-center gap-4 rounded-md border p-3 hover:bg-card transition-colors",
                    isDone ? "border-primary/30 bg-primary/5" : "border-border bg-card/40 hover:border-primary/40",
                  )}
                >
                  <span className="size-8 shrink-0 rounded border border-border bg-card grid place-items-center font-mono text-xs text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{l.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{l.summary}</div>
                  </div>
                  <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono text-muted-foreground shrink-0">
                    <span className="flex items-center gap-1"><Clock className="size-3" /> {l.estMin}min</span>
                    <span>{correctOnLesson}/{t}</span>
                  </div>
                  {isDone ? (
                    <CheckCircle2 className="size-4 text-primary shrink-0" />
                  ) : (
                    <ArrowRight className="size-4 text-muted-foreground shrink-0 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  )}
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      <Card className="p-5 bg-card/60 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            envie de manipuler ?
          </div>
          <div className="text-sm">
            Le laboratoire te laisse exécuter de l&apos;ASM pas-à-pas — c&apos;est la meilleure manière d&apos;ancrer ce module.
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/lab">Ouvrir le laboratoire</Link>
        </Button>
      </Card>
    </div>
  )
}
