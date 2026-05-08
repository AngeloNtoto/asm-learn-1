"use client"

import * as React from "react"
import { Check, X, RotateCcw, Lightbulb, Sparkles, ArrowRight } from "lucide-react"
import { toast } from "sonner"

import type { Exercise } from "@/lib/curriculum"
import { useProgress } from "@/components/progress-provider"
import { run } from "@/lib/asm-simulator"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { CodeBlock } from "@/components/code-block"
import { cn } from "@/lib/utils"

interface Props {
  exercise: Exercise
  onSolved?: () => void
  compact?: boolean
}

function normalize(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ").replace(/\s*,\s*/g, ", ")
}

export function ExerciseRunner({ exercise, onSolved, compact }: Props) {
  const { progress, recordExercise } = useProgress()
  const record = progress.exercises[exercise.id]
  const alreadyCorrect = record?.correct ?? false

  const [verdict, setVerdict] = React.useState<"idle" | "ok" | "ko">(
    alreadyCorrect ? "ok" : "idle",
  )
  const [reveal, setReveal] = React.useState(alreadyCorrect)

  // États spécifiques à chaque type
  const [mcqChoice, setMcqChoice] = React.useState<number | null>(null)
  const [fillValues, setFillValues] = React.useState<string[]>([])
  const [matchOrder, setMatchOrder] = React.useState<number[]>([])
  const [matchPicked, setMatchPicked] = React.useState<number | null>(null)
  const [traceValue, setTraceValue] = React.useState("")
  const [translateValue, setTranslateValue] = React.useState("")
  const [hintShown, setHintShown] = React.useState(false)

  React.useEffect(() => {
    if (exercise.kind === "fill") {
      setFillValues(new Array(exercise.blanks.length).fill(""))
    }
    if (exercise.kind === "match") {
      // ordre initial mélangé pour la colonne droite
      const idx = exercise.pairs.map((_, i) => i)
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[idx[i], idx[j]] = [idx[j], idx[i]]
      }
      setMatchOrder(idx)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id])

  const submit = () => {
    let correct = false
    switch (exercise.kind) {
      case "mcq":
        correct = mcqChoice === exercise.answer
        break
      case "fill":
        correct = exercise.blanks.every(
          (b, i) => normalize(fillValues[i] ?? "") === normalize(b),
        )
        break
      case "match":
        correct = matchOrder.every((v, i) => v === i)
        break
      case "trace": {
        // On peut soit faire confiance à expected, soit re-simuler.
        const expected = exercise.expected
        const parsed = parseInt(traceValue, 10)
        correct = !Number.isNaN(parsed) && parsed === expected
        // Bonus : essayer de simuler pour vérifier (sécurise les cas limites)
        try {
          const final = run(exercise.code)
          const got = final.regs[exercise.register as never] as unknown as number
          if (typeof got === "number" && got === parsed) correct = true
        } catch {
          // ignore — on garde la comparaison sur expected
        }
        break
      }
      case "translate": {
        const v = normalize(translateValue)
        correct = exercise.solutions.some((s) => normalize(s) === v)
        break
      }
    }
    setVerdict(correct ? "ok" : "ko")
    if (correct) setReveal(true)
    const r = recordExercise(exercise.id, correct, exercise.xp)
    if (correct) {
      if (r.newlyCorrect) {
        toast.success(`+${r.xpDelta} XP`, {
          description: "Bonne réponse — tu as gagné de l'XP.",
          icon: <Sparkles className="size-4 text-primary" />,
        })
      } else {
        toast.success("Toujours juste.", { description: "Déjà validé, pas d'XP supplémentaire." })
      }
      onSolved?.()
    } else {
      toast.error("Essaie encore.", {
        description: "Regarde l'indice ou la correction si tu bloques.",
      })
    }
  }

  const reset = () => {
    setVerdict("idle")
    setReveal(false)
    setMcqChoice(null)
    setFillValues((v) => v.map(() => ""))
    setTraceValue("")
    setTranslateValue("")
    setHintShown(false)
  }

  // ─── Rendus par type ────────────────────────────────────────

  const renderBody = () => {
    switch (exercise.kind) {
      case "mcq":
        return (
          <div className="space-y-2">
            {exercise.options.map((opt, i) => {
              const isPicked = mcqChoice === i
              const isAnswer = exercise.answer === i
              const showAnswer = verdict !== "idle"
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => verdict === "idle" && setMcqChoice(i)}
                  disabled={verdict === "ok"}
                  className={cn(
                    "w-full text-left rounded-md border px-3 py-2.5 text-sm transition-all",
                    "border-border bg-card hover:border-primary/40 hover:bg-card/80",
                    isPicked && verdict === "idle" && "border-primary/60 bg-primary/5",
                    showAnswer && isAnswer && "border-primary/60 bg-primary/10 text-foreground",
                    showAnswer && isPicked && !isAnswer && "border-destructive/60 bg-destructive/10",
                    "disabled:cursor-default",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 size-5 shrink-0 rounded border font-mono text-[11px] grid place-items-center",
                        showAnswer && isAnswer
                          ? "border-primary bg-primary/20 text-primary"
                          : showAnswer && isPicked
                            ? "border-destructive bg-destructive/20"
                            : "border-border",
                      )}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {showAnswer && isAnswer && <Check className="size-4 text-primary shrink-0" />}
                    {showAnswer && isPicked && !isAnswer && <X className="size-4 text-destructive shrink-0" />}
                  </div>
                </button>
              )
            })}
          </div>
        )

      case "fill": {
        // Découpe le template par "___"
        const parts = exercise.template.split("___")
        return (
          <div className="font-mono text-sm rounded-md border border-border bg-card p-3 leading-7">
            {parts.map((p, i) => (
              <React.Fragment key={i}>
                <span className="whitespace-pre-wrap">{p}</span>
                {i < parts.length - 1 && (
                  <Input
                    value={fillValues[i] ?? ""}
                    disabled={verdict === "ok"}
                    onChange={(e) =>
                      setFillValues((vals) => {
                        const next = [...vals]
                        next[i] = e.target.value
                        return next
                      })
                    }
                    className={cn(
                      "inline-block h-7 w-28 px-2 mx-1 align-middle font-mono",
                      verdict === "ok" && "border-primary/60",
                      verdict === "ko" && "border-destructive/60",
                    )}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )
      }

      case "match":
        return (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              {exercise.pairs.map((p, i) => (
                <div
                  key={i}
                  className="rounded-md border border-border bg-card px-3 py-2 text-sm font-mono"
                >
                  <span className="text-muted-foreground mr-2">{i + 1}.</span>
                  {p.left}
                </div>
              ))}
            </div>
            <div className="space-y-2">
              {matchOrder.map((origIdx, posIdx) => {
                const isPicked = matchPicked === posIdx
                const isCorrect = verdict !== "idle" && origIdx === posIdx
                const isWrong = verdict !== "idle" && origIdx !== posIdx
                return (
                  <button
                    key={posIdx}
                    type="button"
                    disabled={verdict === "ok"}
                    onClick={() => {
                      if (verdict === "ok") return
                      if (matchPicked === null) {
                        setMatchPicked(posIdx)
                      } else if (matchPicked === posIdx) {
                        setMatchPicked(null)
                      } else {
                        // swap
                        setMatchOrder((arr) => {
                          const next = [...arr]
                          ;[next[matchPicked], next[posIdx]] = [next[posIdx], next[matchPicked]]
                          return next
                        })
                        setMatchPicked(null)
                      }
                    }}
                    className={cn(
                      "w-full text-left rounded-md border px-3 py-2 text-sm transition-all",
                      "border-border bg-card hover:border-primary/40",
                      isPicked && "border-primary bg-primary/10",
                      isCorrect && "border-primary/60 bg-primary/10",
                      isWrong && "border-destructive/40 bg-destructive/5",
                    )}
                  >
                    <span className="text-muted-foreground mr-2 font-mono">→</span>
                    {exercise.pairs[origIdx].right}
                  </button>
                )
              })}
            </div>
          </div>
        )

      case "trace":
        return (
          <div className="space-y-3">
            <CodeBlock code={exercise.code} title="à tracer mentalement" />
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-muted-foreground">
                Valeur finale de <span className="text-accent">{exercise.register}</span> :
              </span>
              <Input
                value={traceValue}
                disabled={verdict === "ok"}
                onChange={(e) => setTraceValue(e.target.value)}
                className="w-28 font-mono"
                placeholder="ex: 42"
              />
            </div>
          </div>
        )

      case "translate":
        return (
          <div className="space-y-3">
            <div className="rounded-md border border-border bg-muted/30 p-3 text-sm">
              <div className="font-mono text-[10px] uppercase text-muted-foreground tracking-wider mb-1">
                pseudo-code
              </div>
              <pre className="font-mono text-sm text-foreground whitespace-pre-wrap">
                {exercise.pseudo}
              </pre>
            </div>
            <Textarea
              value={translateValue}
              disabled={verdict === "ok"}
              onChange={(e) => setTranslateValue(e.target.value)}
              className="font-mono text-sm min-h-24"
              placeholder="; écris ton ASM ici..."
            />
            {hintShown && (
              <div className="rounded-md border border-accent/30 bg-accent/5 p-3 text-sm">
                <div className="flex items-start gap-2">
                  <Lightbulb className="size-4 text-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="font-mono text-[10px] uppercase text-accent tracking-wider mb-1">
                      indice
                    </div>
                    <div className="text-foreground/90">{exercise.hint}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )
    }
  }

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card/40 backdrop-blur overflow-hidden",
        compact ? "" : "",
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/20 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-[10px] uppercase">
            {exercise.kind === "mcq" && "QCM"}
            {exercise.kind === "fill" && "à trous"}
            {exercise.kind === "match" && "associer"}
            {exercise.kind === "trace" && "tracer"}
            {exercise.kind === "translate" && "traduire"}
          </Badge>
          {alreadyCorrect && (
            <Badge variant="outline" className="font-mono text-[10px] gap-1 border-primary/40 text-primary">
              <Check className="size-3" /> validé
            </Badge>
          )}
        </div>
        <div className="font-mono text-[10px] text-muted-foreground">
          +{exercise.xp} XP
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="text-sm text-foreground/90 leading-relaxed">{exercise.prompt}</div>
        {renderBody()}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {verdict === "ok" ? (
            <Button size="sm" variant="outline" onClick={reset}>
              <RotateCcw className="size-3.5" /> Recommencer
            </Button>
          ) : (
            <Button size="sm" onClick={submit}>
              Vérifier <ArrowRight className="size-3.5" />
            </Button>
          )}
          {exercise.kind === "translate" && verdict !== "ok" && (
            <Button size="sm" variant="ghost" onClick={() => setHintShown(true)}>
              <Lightbulb className="size-3.5" /> Indice
            </Button>
          )}
          {verdict === "ko" && (
            <Button size="sm" variant="ghost" onClick={() => setReveal(true)}>
              Voir la correction
            </Button>
          )}
        </div>

        {verdict === "ko" && !reveal && (
          <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm">
            Ce n&apos;est pas la bonne réponse. Relis l&apos;énoncé et essaie encore.
          </div>
        )}

        {(verdict === "ok" || reveal) && (
          <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm space-y-2">
            <div className="flex items-start gap-2">
              <Sparkles className="size-4 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase text-primary tracking-wider">
                  correction
                </div>
                <div className="text-foreground/90 leading-relaxed">{exercise.explanation}</div>
                {exercise.kind === "translate" && (
                  <div className="font-mono text-xs text-muted-foreground">
                    Solution attendue : <span className="text-accent">{exercise.solutions[0]}</span>
                  </div>
                )}
                {exercise.kind === "fill" && (
                  <div className="font-mono text-xs text-muted-foreground">
                    Réponses : {exercise.blanks.map((b, i) => (
                      <span key={i} className="text-accent">
                        {b}
                        {i < exercise.blanks.length - 1 ? " · " : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
