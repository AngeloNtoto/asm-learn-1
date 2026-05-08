"use client"

import * as React from "react"
import Link from "next/link"
import {
  Search, Cpu, MemoryStick, Terminal, GitBranch, Layers,
  Binary, CircuitBoard, Wand, CheckCircle2, Clock, ArrowRight,
} from "lucide-react"

import { MODULES } from "@/lib/curriculum"
import { useProgress } from "@/components/progress-provider"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
}

export default function LessonsPage() {
  const { progress } = useProgress()
  const [q, setQ] = React.useState("")
  const [filter, setFilter] = React.useState<"all" | "todo" | "done">("all")

  const ql = q.trim().toLowerCase()

  return (
    <div className="space-y-8 max-w-5xl">
      <header className="space-y-3">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          mode cours · {MODULES.length} modules
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Toutes les leçons</h1>
        <p className="text-muted-foreground max-w-2xl">
          Le parcours complet, du langage machine jusqu&apos;à la conception d&apos;un compilateur en C++ avec LLVM.
          Suis-le dans l&apos;ordre, ou pioche selon tes besoins.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 sticky top-16 z-10 bg-background/80 backdrop-blur py-3 border-b border-border">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="rechercher une leçon, un mot-clé (registre, pile, IR...)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9 font-mono"
          />
        </div>
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5 bg-card">
          {(["all", "todo", "done"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={cn(
                "px-3 py-1.5 rounded text-xs font-mono transition-colors",
                filter === k ? "bg-primary text-primary-foreground" : "hover:bg-muted",
              )}
            >
              {k === "all" ? "tous" : k === "todo" ? "à faire" : "validés"}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-10">
        {MODULES.map((m, idx) => {
          const Icon = ICON_MAP[m.icon] ?? Cpu
          const lessons = m.lessons.filter((l) => {
            const isDone = progress.completedLessons.includes(l.slug)
            if (filter === "done" && !isDone) return false
            if (filter === "todo" && isDone) return false
            if (ql) {
              const txt = (l.title + " " + l.summary + " " + l.blocks.simple).toLowerCase()
              if (!txt.includes(ql)) return false
            }
            return true
          })
          if (lessons.length === 0) return null
          return (
            <section key={m.slug} className="space-y-4">
              <div className="flex items-end justify-between gap-3 pb-1 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-md bg-primary/10 border border-primary/30 grid place-items-center">
                    <Icon className="size-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      module 0{idx + 1}
                    </div>
                    <h2 className="font-semibold">{m.title}</h2>
                  </div>
                </div>
                <Link
                  href={`/modules/${m.slug}`}
                  className="text-xs font-mono text-muted-foreground hover:text-primary"
                >
                  vue d&apos;ensemble →
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                {lessons.map((l) => {
                  const isDone = progress.completedLessons.includes(l.slug)
                  const correctOnLesson = l.exercises.filter(
                    (e) => progress.exercises[e.id]?.correct,
                  ).length
                  const total = l.exercises.length
                  return (
                    <Link
                      key={l.slug}
                      href={`/lessons/${l.slug}`}
                      className={cn(
                        "group rounded-lg border p-4 transition-all hover:bg-card",
                        isDone
                          ? "border-primary/30 bg-primary/5"
                          : "border-border bg-card/50 hover:border-primary/40",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="font-medium">{l.title}</div>
                        {isDone && <CheckCircle2 className="size-4 text-primary shrink-0" />}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {l.summary}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-border/60">
                        <div className="flex items-center gap-3 text-[10px] font-mono text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="size-3" /> {l.estMin}min
                          </span>
                          <span>{correctOnLesson}/{total} exos</span>
                        </div>
                        <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <Card className="p-5 bg-card/60 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            besoin d&apos;une pause active ?
          </div>
          <div className="text-sm">
            Bascule en mode entraînement pour réviser tes points faibles, ou ouvre le laboratoire.
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/exercises">Mode entraînement</Link>
          </Button>
          <Button asChild>
            <Link href="/lab">Ouvrir le labo <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </Card>
    </div>
  )
}
