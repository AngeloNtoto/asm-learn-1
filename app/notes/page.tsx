"use client"

import * as React from "react"
import { StickyNote, Trophy, Lock, RefreshCw, AlertTriangle, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { useProgress, BADGES } from "@/components/progress-provider"
import { MODULES } from "@/lib/curriculum"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { cn } from "@/lib/utils"

export default function NotesPage() {
  const { progress, setNotes, resetAll } = useProgress()
  const [draft, setDraft] = React.useState(progress.notes)

  React.useEffect(() => { setDraft(progress.notes) }, [progress.notes])

  // exos avec >= 1 erreur, classés
  const errors = Object.entries(progress.errorTags).sort((a, b) => b[1] - a[1])
  const errLabel = (id: string) => {
    for (const m of MODULES) for (const l of m.lessons) {
      const e = l.exercises.find((x) => x.id === id)
      if (e) return { lessonTitle: l.title, moduleTitle: m.title, prompt: e.prompt }
    }
    return null
  }

  // compétences par module (% complétion)
  const skills = MODULES.map((m) => {
    const total = m.lessons.length
    const done = m.lessons.filter((l) => progress.completedLessons.includes(l.slug)).length
    return { title: m.title, slug: m.slug, pct: total === 0 ? 0 : Math.round((done / total) * 100) }
  })

  return (
    <div className="space-y-8 max-w-5xl">
      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <StickyNote className="size-5 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">Notes &amp; badges</h1>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Tableau de bord personnel : tes notes libres (sauvegardées localement), tes badges, tes compétences,
          et les exercices à retravailler en priorité.
        </p>
      </header>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        {/* Notes libres */}
        <Card className="p-5 bg-card/60 space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              carnet de bord
            </div>
            <Button
              size="sm"
              onClick={() => {
                setNotes(draft)
                toast.success("Notes sauvegardées localement.")
              }}
            >
              Enregistrer
            </Button>
          </div>
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Note ici tes intuitions, tes choix de design pour McuScript, les pièges que tu rencontres, les opcodes IR à ajouter..."
            className="min-h-72 font-mono text-sm leading-relaxed"
          />
          <div className="text-[10px] font-mono text-muted-foreground flex items-center gap-2">
            <Lock className="size-3" /> ces notes ne quittent jamais ton navigateur
          </div>
        </Card>

        {/* Compétences + badges */}
        <div className="space-y-4">
          <Card className="p-4 bg-card/60 space-y-3">
            <div className="flex items-center gap-2">
              <Trophy className="size-4 text-accent" />
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                niveau {progress.level} · {progress.xp} XP
              </div>
            </div>
            <div className="space-y-2">
              {skills.map((s) => (
                <div key={s.slug} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground/90">{s.title}</span>
                    <span className="font-mono text-muted-foreground">{s.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        s.pct === 100 ? "bg-primary" : "bg-primary/60",
                      )}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4 bg-card/60 space-y-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              badges
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(BADGES).map(([id, b]) => {
                const earned = progress.badges.includes(id)
                return (
                  <div
                    key={id}
                    className={cn(
                      "rounded-md border p-2 text-center",
                      earned
                        ? "border-accent/40 bg-accent/5"
                        : "border-border bg-muted/30 opacity-60",
                    )}
                  >
                    <div className="size-8 mx-auto rounded-full grid place-items-center mb-1.5"
                         style={{ background: earned ? "color-mix(in oklch, var(--accent) 20%, transparent)" : "transparent" }}>
                      {earned ? <Sparkles className="size-4 text-accent" /> : <Lock className="size-3.5 text-muted-foreground" />}
                    </div>
                    <div className="text-xs font-medium">{b.name}</div>
                    <div className="text-[10px] text-muted-foreground">{b.desc}</div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Erreurs fréquentes */}
      <section className="space-y-3">
        <div className="pb-1 border-b border-border">
          <h2 className="font-mono text-sm uppercase tracking-wider">Tes erreurs fréquentes</h2>
          <p className="text-xs text-muted-foreground mt-1">
            La meilleure feuille de révision : ce que TU as raté.
          </p>
        </div>
        {errors.length === 0 ? (
          <Card className="p-4 bg-card/60 text-sm text-muted-foreground">
            Aucune erreur enregistrée pour l&apos;instant. Lance-toi dans les exercices !
          </Card>
        ) : (
          <div className="space-y-2">
            {errors.slice(0, 12).map(([id, count]) => {
              const meta = errLabel(id)
              if (!meta) return null
              return (
                <Card key={id} className="p-3 bg-card/60 flex items-start gap-3">
                  <AlertTriangle className="size-4 text-destructive shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="font-mono text-[10px]">{meta.moduleTitle}</Badge>
                      <span className="text-sm font-medium">{meta.lessonTitle}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{meta.prompt}</p>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px] border-destructive/40 text-destructive shrink-0">
                    {count} erreur{count > 1 ? "s" : ""}
                  </Badge>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Reset */}
      <Card className="p-5 bg-destructive/5 border-destructive/30 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-medium flex items-center gap-2">
            <RefreshCw className="size-4 text-destructive" />
            Réinitialiser ma progression
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Efface tout : XP, leçons complétées, badges, notes. Action irréversible.
          </p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10">
              Réinitialiser
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Tout effacer ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action efface ton XP, tes badges, tes leçons complétées et tes notes locales.
                Elle est irréversible.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  resetAll()
                  toast.success("Progression réinitialisée.")
                }}
              >
                Réinitialiser
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </div>
  )
}
