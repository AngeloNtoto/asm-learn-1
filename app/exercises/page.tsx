"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Zap, Flame, Shuffle, ArrowRight, Target, RotateCcw, Sparkles } from "lucide-react"

import { MODULES, type Exercise } from "@/lib/curriculum"
import { useProgress } from "@/components/progress-provider"
import { ExerciseRunner } from "@/components/exercise-runner"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ExoEntry {
  exo: Exercise
  lessonSlug: string
  lessonTitle: string
  moduleTitle: string
}

function buildPool(): ExoEntry[] {
  const out: ExoEntry[] = []
  for (const m of MODULES)
    for (const l of m.lessons)
      for (const e of l.exercises)
        out.push({ exo: e, lessonSlug: l.slug, lessonTitle: l.title, moduleTitle: m.title })
  return out
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Mode = "random" | "review" | "todo"

export default function ExercisesPage() {
  const search = useSearchParams()
  const initialMode = (search.get("mode") as Mode) || "random"
  const [mode, setMode] = React.useState<Mode>(initialMode)
  const [seed, setSeed] = React.useState(0)
  const { progress } = useProgress()

  const pool = React.useMemo(() => buildPool(), [])

  const queue = React.useMemo<ExoEntry[]>(() => {
    if (mode === "review") {
      // exos avec erreurs ou non encore validés
      const errs = pool.filter((p) => (progress.errorTags[p.exo.id] ?? 0) > 0)
      const todos = pool.filter((p) => !progress.exercises[p.exo.id]?.correct && !errs.includes(p))
      return [...errs.sort(
        (a, b) => (progress.errorTags[b.exo.id] ?? 0) - (progress.errorTags[a.exo.id] ?? 0),
      ), ...todos].slice(0, 12)
    }
    if (mode === "todo") {
      const todos = pool.filter((p) => !progress.exercises[p.exo.id]?.correct)
      return shuffle(todos).slice(0, 12)
    }
    // random
    void seed
    return shuffle(pool).slice(0, 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, seed, progress.exercises, progress.errorTags, pool])

  const [idx, setIdx] = React.useState(0)
  React.useEffect(() => { setIdx(0) }, [mode, seed])

  const totalThisRound = queue.length
  const cur = queue[idx]
  const finished = idx >= totalThisRound

  const sessionXp = queue
    .slice(0, idx)
    .reduce((s, q) => s + (progress.exercises[q.exo.id]?.correct ? q.exo.xp : 0), 0)

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Zap className="size-5 text-accent" />
          <h1 className="text-2xl font-semibold tracking-tight">Mode entraînement</h1>
        </div>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Le mode jeu : enchaîne les exercices, réveille tes réflexes, cible tes erreurs.
          Idéal en complément des leçons pour ancrer durablement.
        </p>
      </header>

      {/* Sélecteur de mode */}
      <div className="grid sm:grid-cols-3 gap-3">
        <ModeButton
          active={mode === "random"}
          onClick={() => setMode("random")}
          icon={Shuffle}
          title="Aléatoire"
          desc="10 exercices tirés au sort dans tout le parcours."
        />
        <ModeButton
          active={mode === "review"}
          onClick={() => setMode("review")}
          icon={Flame}
          title="Révision ciblée"
          desc="Les exos où tu as échoué le plus, en priorité."
          tone="destructive"
        />
        <ModeButton
          active={mode === "todo"}
          onClick={() => setMode("todo")}
          icon={Target}
          title="À valider"
          desc="Les exercices que tu n'as jamais réussis."
          tone="accent"
        />
      </div>

      {/* Stats session */}
      <Card className="p-4 bg-card/60 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-[10px]">
            {finished ? "session terminée" : `exo ${idx + 1} / ${totalThisRound}`}
          </Badge>
          <Badge variant="outline" className="font-mono text-[10px] gap-1">
            <Sparkles className="size-3 text-accent" /> +{sessionXp} XP cette session
          </Badge>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={() => setSeed((s) => s + 1)}>
            <RotateCcw className="size-3.5" /> Nouvelle série
          </Button>
        </div>
      </Card>

      {/* Exercice courant */}
      {totalThisRound === 0 ? (
        <Card className="p-8 text-center bg-card/60 space-y-3">
          <div className="font-mono text-sm text-muted-foreground">
            Rien à pratiquer dans ce mode. Bravo !
          </div>
          <p className="text-sm text-muted-foreground">
            Essaie un autre mode, ou retourne aux leçons pour débloquer plus de matière.
          </p>
        </Card>
      ) : finished ? (
        <Card className="p-8 text-center bg-card/60 space-y-4">
          <div className="size-12 mx-auto rounded-full bg-primary/10 border border-primary/40 grid place-items-center">
            <Sparkles className="size-6 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Session terminée</h2>
          <p className="text-sm text-muted-foreground">
            +{sessionXp} XP gagnés. La régularité bat l&apos;intensité — reviens demain.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Button onClick={() => setSeed((s) => s + 1)}>
              <Shuffle className="size-4" /> Nouvelle série
            </Button>
          </div>
        </Card>
      ) : cur ? (
        <div className="space-y-3">
          <div className="text-xs font-mono text-muted-foreground">
            <span>{cur.moduleTitle}</span>
            <span className="mx-2">·</span>
            <span className="text-foreground">{cur.lessonTitle}</span>
          </div>
          <ExerciseRunner
            exercise={cur.exo}
            onSolved={() => setTimeout(() => setIdx((i) => i + 1), 500)}
          />
          <div className="flex items-center justify-between pt-2">
            <Button size="sm" variant="ghost" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
              ← précédent
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIdx((i) => i + 1)}>
              passer <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function ModeButton({
  active, onClick, icon: Icon, title, desc, tone,
}: {
  active: boolean
  onClick: () => void
  icon: React.ComponentType<{ className?: string }>
  title: string
  desc: string
  tone?: "destructive" | "accent"
}) {
  const ring = tone === "destructive"
    ? "border-destructive/40 bg-destructive/5"
    : tone === "accent"
      ? "border-accent/40 bg-accent/5"
      : "border-primary/40 bg-primary/5"

  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-lg border p-4 text-left transition-all hover:-translate-y-0.5",
        active ? ring : "border-border bg-card/40 hover:border-primary/40",
      )}
    >
      <Icon className={cn(
        "size-5 mb-2",
        active && tone === "destructive" ? "text-destructive" :
        active && tone === "accent" ? "text-accent" :
        active ? "text-primary" : "text-muted-foreground",
      )} />
      <div className="font-medium mb-1">{title}</div>
      <div className="text-xs text-muted-foreground leading-relaxed">{desc}</div>
    </button>
  )
}
