"use client"

import * as React from "react"
import Link from "next/link"
import {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
  ArrowRight, Trophy, FlaskConical, Zap, BookOpen, Map as MapIcon, Sparkles,
  Target, Flame, Rocket,
} from "lucide-react"

import { MODULES, getAllLessons, totalXp } from "@/lib/curriculum"
import { useProgress, BADGES } from "@/components/progress-provider"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/code-block"
import { cn } from "@/lib/utils"

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Cpu, MemoryStick, Terminal, GitBranch, Layers, Binary, CircuitBoard, Wand,
}

export default function DashboardPage() {
  const { progress, xpForNextLevel } = useProgress()
  const all = getAllLessons()
  const total = all.length
  const done = progress.completedLessons.length
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  const totalAvailableXp = totalXp()

  // prochaine leçon non complétée
  const next = all.find((x) => !progress.completedLessons.includes(x.lesson.slug)) ?? all[0]

  // exos faux les plus récents
  const struggling = Object.entries(progress.errorTags)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => {
      for (const m of MODULES)
        for (const l of m.lessons) {
          const ex = l.exercises.find((e) => e.id === id)
          if (ex) return { id, count, lesson: l, module: m, ex }
        }
      return null
    })
    .filter(Boolean)

  return (
    <div className="space-y-10 max-w-6xl">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-card via-card/80 to-background p-6 lg:p-10">
        <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
             style={{ backgroundImage: "radial-gradient(circle at 30% 20%, var(--primary), transparent 50%), radial-gradient(circle at 80% 80%, var(--accent), transparent 50%)" }} />
        <div className="relative space-y-5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="font-mono text-[10px] gap-1 border-primary/40 text-primary">
              <span className="size-1.5 rounded-full bg-primary animate-pulse-soft" />
              session.active
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              parcours · {MODULES.length} modules · {total} leçons
            </Badge>
          </div>
          <h1 className="text-3xl lg:text-5xl font-semibold tracking-tight text-balance">
            Apprendre l&apos;assembleur,<br />
            <span className="text-primary phosphor">construire ton langage.</span>
          </h1>
          <p className="text-muted-foreground text-pretty leading-relaxed max-w-2xl">
            Une plateforme de laboratoire pour passer de la machine nue jusqu&apos;à ton propre langage
            <span className="text-accent"> McuScript </span>
            pour microcontrôleurs : ASM → IR → LLVM → backend C++ → langage portable.
            Tu n&apos;apprends pas en lisant — tu apprends en manipulant.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="lg" className="font-mono">
              <Link href={`/lessons/${next.lesson.slug}`}>
                {done === 0 ? "Commencer" : "Continuer"} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="font-mono">
              <Link href="/lab">
                <FlaskConical className="size-4" /> Ouvrir le laboratoire
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="font-mono">
              <Link href="/path">
                <MapIcon className="size-4" /> Voir la trajectoire
              </Link>
            </Button>
          </div>

          {/* Pipeline visuel */}
          <div className="pt-4 flex flex-wrap items-center gap-2 font-mono text-xs">
            {["ASM", "machine", "IR", "LLVM", "C++", "McuScript", "MCU"].map((s, i) => (
              <React.Fragment key={s}>
                <span className={cn(
                  "px-2 py-1 rounded border",
                  i === 0 || i === 5 ? "border-primary/50 text-primary bg-primary/5" :
                  i === 6 ? "border-accent/50 text-accent bg-accent/5" :
                  "border-border text-muted-foreground bg-card/40"
                )}>
                  {s}
                </span>
                {i < 6 && <span className="text-muted-foreground">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Trophy}
          label="Niveau"
          value={String(progress.level)}
          sub={`${progress.xp} / ${progress.xp + xpForNextLevel()} XP`}
          accent
        />
        <StatCard
          icon={BookOpen}
          label="Leçons"
          value={`${done} / ${total}`}
          sub={`${pct}% du parcours`}
        />
        <StatCard
          icon={Sparkles}
          label="XP cumulé"
          value={String(progress.xp)}
          sub={`sur ${totalAvailableXp} disponibles`}
        />
        <StatCard
          icon={Flame}
          label="Badges"
          value={String(progress.badges.length)}
          sub={`${Object.keys(BADGES).length} possibles`}
        />
      </section>

      {/* Continue */}
      <section className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5 space-y-4 bg-card/60">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                prochaine leçon
              </div>
              <h2 className="text-lg font-semibold">{next.lesson.title}</h2>
            </div>
            <Badge variant="outline" className="font-mono text-[10px]">
              ~{next.lesson.estMin} min
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{next.lesson.summary}</p>
          <CodeBlock code={next.lesson.blocks.example.code} title="aperçu" />
          <div className="flex items-center gap-2">
            <Button asChild>
              <Link href={`/lessons/${next.lesson.slug}`}>
                Ouvrir cette leçon <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/lessons">Voir toutes les leçons</Link>
            </Button>
          </div>
        </Card>

        <Card className="p-5 space-y-4 bg-card/60">
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              progression globale
            </div>
            <Target className="size-4 text-primary" />
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-semibold font-mono text-primary">{pct}%</span>
              <span className="font-mono text-xs text-muted-foreground">{done}/{total}</span>
            </div>
            <Progress value={pct} className="h-2" />
          </div>
          <div className="space-y-1.5 pt-2">
            {MODULES.map((m) => {
              const c = m.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length
              const t = m.lessons.length
              const Icon = ICON_MAP[m.icon] ?? Cpu
              return (
                <Link
                  key={m.slug}
                  href={`/modules/${m.slug}`}
                  className="flex items-center gap-2 text-xs hover:bg-muted/30 rounded px-2 py-1.5 transition-colors"
                >
                  <Icon className="size-3.5 text-primary/80" />
                  <span className="flex-1 truncate">{m.title}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{c}/{t}</span>
                </Link>
              )
            })}
          </div>
        </Card>
      </section>

      {/* Modes d'apprentissage */}
      <section className="space-y-3">
        <SectionHeader
          title="Modes d'apprentissage"
          subtitle="six manières de pratiquer ; alterne pour ne jamais stagner"
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <ModeCard
            href="/lessons"
            icon={BookOpen}
            title="Cours"
            desc="Lis, comprends, valide chaque concept par un mini-exercice."
          />
          <ModeCard
            href="/exercises"
            icon={Zap}
            title="Entraînement"
            desc="Le mode jeu : exos en chaîne, tirés au sort, focus sur tes erreurs."
          />
          <ModeCard
            href="/lab"
            icon={FlaskConical}
            title="Laboratoire"
            desc="Écris et exécute de l'ASM. Visualise registres, mémoire, drapeaux."
            accent
          />
          <ModeCard
            href="/exercises?mode=review"
            icon={Flame}
            title="Révision"
            desc="Révision espacée des notions à risque selon tes erreurs."
          />
          <ModeCard
            href="/projects"
            icon={Rocket}
            title="Projets"
            desc="Mini-projets et projet final : transforme la théorie en code réel."
          />
          <ModeCard
            href="/mcuscript"
            icon={Wand}
            title="Stratégie"
            desc="Construire McuScript pas à pas : IR, backend, conception."
          />
        </div>
      </section>

      {/* À retravailler */}
      {struggling.length > 0 && (
        <section className="space-y-3">
          <SectionHeader
            title="À retravailler"
            subtitle="les exercices où tu as le plus échoué — révise-les en priorité"
          />
          <div className="grid md:grid-cols-3 gap-3">
            {struggling.map((s) => s && (
              <Card key={s.id} className="p-4 bg-card/60 space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {s.module.title}
                  </Badge>
                  <span className="font-mono text-[10px] text-destructive">
                    {s.count} erreur{s.count > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="text-sm font-medium">{s.lesson.title}</div>
                <div className="text-xs text-muted-foreground line-clamp-2">{s.ex.prompt}</div>
                <Button asChild size="sm" variant="outline" className="w-full">
                  <Link href={`/lessons/${s.lesson.slug}`}>Revoir <ArrowRight className="size-3" /></Link>
                </Button>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Modules */}
      <section className="space-y-3">
        <SectionHeader
          title="Parcours complet"
          subtitle={`${MODULES.length} modules pour passer de la machine nue à ton propre compilateur`}
        />
        <div className="grid md:grid-cols-2 gap-4">
          {MODULES.map((m, idx) => {
            const completedInModule = m.lessons.filter((l) =>
              progress.completedLessons.includes(l.slug),
            ).length
            const t = m.lessons.length
            const Icon = ICON_MAP[m.icon] ?? Cpu
            const moduleXp = m.lessons.reduce(
              (acc, l) => acc + l.exercises.reduce((s, e) => s + e.xp, 0),
              0,
            )
            return (
              <Link
                key={m.slug}
                href={`/modules/${m.slug}`}
                className="group rounded-lg border border-border bg-card/60 p-5 hover:border-primary/40 transition-all hover:bg-card/80"
              >
                <div className="flex items-start gap-4">
                  <div className="size-10 rounded-md bg-primary/10 border border-primary/30 grid place-items-center shrink-0 group-hover:bg-primary/20 transition-colors">
                    <Icon className="size-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        module 0{idx + 1}
                      </span>
                      <span className="font-mono text-[10px] text-accent">+{moduleXp} XP</span>
                    </div>
                    <div className="font-medium">{m.title}</div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{m.tagline}</p>
                    <div className="flex items-center gap-3 pt-1">
                      <Progress
                        value={(completedInModule / t) * 100}
                        className="h-1 flex-1"
                      />
                      <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                        {completedInModule}/{t}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 pb-1 border-b border-border">
      <div>
        <h2 className="font-mono text-sm uppercase tracking-wider text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon, label, value, sub, accent,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  sub: string
  accent?: boolean
}) {
  return (
    <Card className="p-4 bg-card/60 space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <Icon className={cn("size-4", accent ? "text-accent" : "text-primary/80")} />
      </div>
      <div className={cn("text-2xl font-mono font-semibold", accent && "text-accent")}>
        {value}
      </div>
      <div className="font-mono text-[10px] text-muted-foreground">{sub}</div>
    </Card>
  )
}

function ModeCard({
  href, icon: Icon, title, desc, accent,
}: {
  href: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  desc: string
  accent?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group rounded-lg border bg-card/60 p-4 hover:bg-card transition-all hover:-translate-y-0.5",
        accent ? "border-accent/40 hover:border-accent" : "border-border hover:border-primary/40",
      )}
    >
      <Icon className={cn("size-5 mb-3", accent ? "text-accent" : "text-primary")} />
      <div className="font-medium mb-1">{title}</div>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </Link>
  )
}
