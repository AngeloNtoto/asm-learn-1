"use client"

import * as React from "react"
import Link from "next/link"
import { notFound, useParams } from "next/navigation"
import {
  ArrowLeft, ArrowRight, BookOpen, Lightbulb, AlertTriangle, Wrench,
  Sparkles, Cpu, GraduationCap, Brain, Wand, CheckCircle2, FlaskConical,
} from "lucide-react"

import { findLesson, lessonNeighbors } from "@/lib/curriculum"
import { useProgress } from "@/components/progress-provider"
import { CodeBlock } from "@/components/code-block"
import { ExerciseRunner } from "@/components/exercise-runner"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export default function LessonPage() {
  const { slug } = useParams<{ slug: string }>()
  const data = findLesson(slug)
  if (!data) notFound()
  const { lesson, module } = data!
  const { progress, completeLesson } = useProgress()
  const neighbors = lessonNeighbors(slug)

  // Combien d'exos ont été réussis sur cette leçon
  const correctCount = lesson.exercises.filter(
    (e) => progress.exercises[e.id]?.correct,
  ).length
  const totalExos = lesson.exercises.length
  const allDone = correctCount === totalExos
  const lessonComplete = progress.completedLessons.includes(lesson.slug)

  React.useEffect(() => {
    if (allDone && !lessonComplete) {
      completeLesson(lesson.slug)
    }
  }, [allDone, lessonComplete, lesson.slug, completeLesson])

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Breadcrumb + nav */}
      <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
        <div className="flex items-center gap-2">
          <Link href="/lessons" className="hover:text-foreground">leçons</Link>
          <span>/</span>
          <Link href={`/modules/${module.slug}`} className="hover:text-foreground">{module.title}</Link>
          <span>/</span>
          <span className="text-foreground">{lesson.title}</span>
        </div>
        <span>{neighbors.index + 1} / {neighbors.total}</span>
      </div>

      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="font-mono text-[10px]">{module.title}</Badge>
          <Badge variant="outline" className="font-mono text-[10px]">~{lesson.estMin} min</Badge>
          {lessonComplete && (
            <Badge variant="outline" className="font-mono text-[10px] gap-1 border-primary/40 text-primary">
              <CheckCircle2 className="size-3" /> leçon complétée
            </Badge>
          )}
        </div>
        <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-balance">
          {lesson.title}
        </h1>
        <p className="text-muted-foreground leading-relaxed text-pretty">{lesson.summary}</p>

        {/* Progression d'exos sur cette leçon */}
        <div className="flex items-center gap-3 pt-2">
          <Progress value={(correctCount / totalExos) * 100} className="h-1.5 flex-1" />
          <span className="font-mono text-[11px] text-muted-foreground shrink-0">
            {correctCount} / {totalExos} exos
          </span>
        </div>
      </header>

      {/* Bloc explication simple */}
      <Section icon={GraduationCap} title="L'idée simple" tone="primary">
        <p className="leading-relaxed text-foreground/90">{lesson.blocks.simple}</p>
      </Section>

      {/* Bloc explication profonde */}
      <Section icon={Brain} title="En profondeur" tone="muted">
        <p className="leading-relaxed text-foreground/90 whitespace-pre-line">
          {lesson.blocks.deep}
        </p>
      </Section>

      {/* Exemple */}
      <Section icon={BookOpen} title="Exemple concret" tone="muted">
        <CodeBlock code={lesson.blocks.example.code} title={lesson.title} />
        <p className="text-sm text-muted-foreground leading-relaxed pt-3">
          {lesson.blocks.example.explain}
        </p>
        <div className="pt-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/lab?code=${encodeURIComponent(lesson.blocks.example.code)}`}>
              <FlaskConical className="size-3.5" /> Ouvrir dans le labo
            </Link>
          </Button>
        </div>
      </Section>

      {/* Erreur fréquente + astuce, en deux colonnes */}
      <div className="grid md:grid-cols-2 gap-4">
        <CalloutCard
          icon={AlertTriangle}
          title="Erreur fréquente"
          tone="destructive"
        >
          {lesson.blocks.pitfall}
        </CalloutCard>
        <CalloutCard
          icon={Lightbulb}
          title="Astuce de pro"
          tone="accent"
        >
          {lesson.blocks.tip}
        </CalloutCard>
      </div>

      {/* Lien projet McuScript */}
      <CalloutCard icon={Wand} title="Lien direct avec McuScript" tone="primary">
        {lesson.blocks.mcuLink}
      </CalloutCard>

      {/* Exercices */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3 pb-1 border-b border-border">
          <div>
            <h2 className="font-mono text-sm uppercase tracking-wider">Mets-toi à l&apos;épreuve</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Tu apprends en faisant. Réussis tous les exos pour valider la leçon et débloquer la suivante.
            </p>
          </div>
          <Badge variant="outline" className="font-mono text-[10px] gap-1">
            <Sparkles className="size-3 text-accent" />
            {lesson.exercises.reduce((s, e) => s + e.xp, 0)} XP
          </Badge>
        </div>
        <div className="space-y-4">
          {lesson.exercises.map((ex) => (
            <ExerciseRunner key={ex.id} exercise={ex} />
          ))}
        </div>
      </section>

      {/* Lien vers la suite */}
      <CalloutCard icon={Cpu} title="Pour aller plus loin" tone="primary">
        {lesson.blocks.next}
      </CalloutCard>

      {/* Navigation */}
      <nav className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-border">
        {neighbors.prev ? (
          <Link
            href={`/lessons/${neighbors.prev.lesson.slug}`}
            className="group rounded-md border border-border p-4 hover:border-primary/40 hover:bg-card/60 transition-colors"
          >
            <div className="flex items-center gap-2 font-mono text-[10px] text-muted-foreground mb-1">
              <ArrowLeft className="size-3" /> précédent
            </div>
            <div className="font-medium group-hover:text-primary transition-colors">
              {neighbors.prev.lesson.title}
            </div>
          </Link>
        ) : <span />}

        {neighbors.next ? (
          <Link
            href={`/lessons/${neighbors.next.lesson.slug}`}
            className={cn(
              "group rounded-md border p-4 transition-colors text-right",
              allDone
                ? "border-primary/40 bg-primary/5 hover:bg-primary/10"
                : "border-border hover:border-primary/40 hover:bg-card/60",
            )}
          >
            <div className="flex items-center justify-end gap-2 font-mono text-[10px] text-muted-foreground mb-1">
              suivant <ArrowRight className="size-3" />
            </div>
            <div className="font-medium group-hover:text-primary transition-colors">
              {neighbors.next.lesson.title}
            </div>
          </Link>
        ) : (
          <Link
            href="/path"
            className="group rounded-md border border-accent/40 bg-accent/5 p-4 hover:bg-accent/10 transition-colors text-right"
          >
            <div className="flex items-center justify-end gap-2 font-mono text-[10px] text-accent mb-1">
              fin du parcours <ArrowRight className="size-3" />
            </div>
            <div className="font-medium">Du cours d&apos;ASM à ton langage McuScript</div>
          </Link>
        )}
      </nav>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  tone = "muted",
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  tone?: "primary" | "muted"
  children: React.ReactNode
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2 pb-1 border-b border-border">
        <Icon className={cn("size-4", tone === "primary" ? "text-primary" : "text-muted-foreground")} />
        <h2 className="font-mono text-xs uppercase tracking-wider">{title}</h2>
      </div>
      <div>{children}</div>
    </section>
  )
}

function CalloutCard({
  icon: Icon,
  title,
  tone,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  tone: "primary" | "accent" | "destructive"
  children: React.ReactNode
}) {
  const cls = {
    primary: "border-primary/30 bg-primary/5",
    accent: "border-accent/30 bg-accent/5",
    destructive: "border-destructive/30 bg-destructive/5",
  }[tone]
  const iconCls = {
    primary: "text-primary",
    accent: "text-accent",
    destructive: "text-destructive",
  }[tone]

  return (
    <Card className={cn("p-4", cls)}>
      <div className="flex items-start gap-3">
        <Icon className={cn("size-4 shrink-0 mt-1", iconCls)} />
        <div className="flex-1 space-y-2">
          <div className={cn("font-mono text-[10px] uppercase tracking-wider", iconCls)}>
            {title}
          </div>
          <div className="text-sm text-foreground/90 leading-relaxed">{children}</div>
        </div>
      </div>
    </Card>
  )
}
