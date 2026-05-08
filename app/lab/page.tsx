"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import {
  Play, StepForward, RotateCcw, Square, FlaskConical, Save,
  Trash2, ChevronRight, Cpu, MemoryStick, Layers, Flag, BookMarked,
} from "lucide-react"
import { toast } from "sonner"

import {
  parseProgram, makeInitialState, step, REGS, SNIPPETS,
  type CpuState, type Program, type RegName,
} from "@/lib/asm-simulator"
import { useProgress } from "@/components/progress-provider"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const DEFAULT_CODE = `; Bienvenue au laboratoire McuLab
; Exécute pas-à-pas pour voir registres, drapeaux, mémoire.
; Pense à modifier ce code, casse-le, remets-le, observe.

MOV RAX, 7
MOV RBX, 5
ADD RAX, RBX     ; RAX = 12
HLT
`

interface SavedProgram { name: string; code: string; ts: number }

export default function LabPage() {
  const search = useSearchParams()
  const initialCode = search.get("code") ?? DEFAULT_CODE
  const [code, setCode] = React.useState(initialCode)
  const [state, setState] = React.useState<CpuState>(makeInitialState())
  const [program, setProgram] = React.useState<Program>(parseProgram(initialCode))
  const [running, setRunning] = React.useState(false)
  const [autoSpeed, setAutoSpeed] = React.useState(140)
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState<SavedProgram[]>([])
  const { awardBadge } = useProgress()

  const runsRef = React.useRef(0)

  // chargement programmes sauvegardés
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("mculab.lab.saved")
      if (raw) setSaved(JSON.parse(raw))
    } catch { /* ignore */ }
  }, [])

  // recompile à chaque modification du code
  React.useEffect(() => {
    setProgram(parseProgram(code))
  }, [code])

  const reset = React.useCallback(() => {
    setState(makeInitialState())
    setError(null)
    setRunning(false)
  }, [])

  const doStep = React.useCallback(() => {
    setState((s) => {
      if (s.halted) return s
      const next = { ...s, regs: { ...s.regs }, flags: { ...s.flags }, memory: [...s.memory], stack: [...s.stack], output: [...s.output] }
      const r = step(next, program)
      if (!r.ok) {
        setError(r.error ?? "erreur d'exécution")
        setRunning(false)
      }
      return next
    })
  }, [program])

  const runAll = React.useCallback(() => {
    setError(null)
    if (program.errors.length > 0) {
      setError(program.errors[0])
      return
    }
    setRunning(true)
  }, [program])

  // boucle d'exécution auto
  React.useEffect(() => {
    if (!running) return
    if (state.halted) {
      setRunning(false)
      runsRef.current++
      if (runsRef.current >= 10) awardBadge("lab-runner")
      return
    }
    const id = setTimeout(() => doStep(), autoSpeed)
    return () => clearTimeout(id)
  }, [running, state.halted, autoSpeed, doStep, awardBadge])

  const saveProgram = () => {
    const name = window.prompt("Nom du programme :", "mon-programme")
    if (!name) return
    const next: SavedProgram[] = [{ name, code, ts: Date.now() }, ...saved.filter((s) => s.name !== name)]
    setSaved(next)
    try {
      localStorage.setItem("mculab.lab.saved", JSON.stringify(next))
      toast.success("Programme sauvegardé")
    } catch {
      toast.error("Sauvegarde impossible")
    }
  }

  const loadSaved = (s: SavedProgram) => {
    setCode(s.code)
    reset()
  }

  const deleteSaved = (name: string) => {
    const next = saved.filter((s) => s.name !== name)
    setSaved(next)
    try { localStorage.setItem("mculab.lab.saved", JSON.stringify(next)) } catch {}
  }

  const loadSnippet = (code: string) => {
    setCode(code)
    reset()
  }

  // ligne courante (instruction qui sera exécutée au prochain step)
  const currentLine = React.useMemo(() => {
    if (state.ip < 0 || state.ip >= program.instructions.length) return -1
    return program.instructions[state.ip].line
  }, [state.ip, program])

  return (
    <div className="space-y-6 max-w-7xl">
      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="size-5 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">Laboratoire ASM</h1>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Écris, exécute pas-à-pas, observe registres, drapeaux et mémoire.
          Une vraie machine pédagogique : sous-ensemble Intel x86-64 simplifié,
          parfaite pour ancrer chaque concept du cours.
        </p>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-5">
        {/* Éditeur */}
        <div className="space-y-3 min-w-0">
          <Card className="overflow-hidden bg-card/60 p-0">
            <div className="flex items-center justify-between border-b border-border bg-muted/20 px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-primary animate-pulse-soft" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  editor.asm
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={saveProgram}>
                  <Save className="size-3.5" /> sauver
                </Button>
                <Button size="sm" variant="ghost" onClick={() => { setCode(DEFAULT_CODE); reset() }}>
                  <Trash2 className="size-3.5" /> effacer
                </Button>
              </div>
            </div>
            <CodeEditor
              code={code}
              onChange={setCode}
              currentLine={currentLine}
              errors={program.errors}
            />
          </Card>

          {/* Console contrôle */}
          <Card className="p-3 bg-card/60">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={doStep} disabled={state.halted || running} size="sm">
                <StepForward className="size-3.5" /> Step
              </Button>
              <Button onClick={runAll} disabled={state.halted || running} size="sm" variant="outline">
                <Play className="size-3.5" /> Run
              </Button>
              <Button onClick={() => setRunning(false)} disabled={!running} size="sm" variant="outline">
                <Square className="size-3.5" /> Stop
              </Button>
              <Button onClick={reset} size="sm" variant="ghost">
                <RotateCcw className="size-3.5" /> Reset
              </Button>
              <div className="ml-auto flex items-center gap-2">
                <span className="font-mono text-[10px] text-muted-foreground">vitesse</span>
                <input
                  type="range"
                  min={20}
                  max={500}
                  step={20}
                  value={autoSpeed}
                  onChange={(e) => setAutoSpeed(Number(e.target.value))}
                  className="w-24 accent-[var(--primary)]"
                />
              </div>
            </div>
            {(error || program.errors.length > 0) && (
              <div className="mt-3 rounded border border-destructive/40 bg-destructive/10 p-2 text-xs font-mono text-destructive">
                {program.errors.length > 0
                  ? `parser : ${program.errors[0]}`
                  : `runtime : ${error}`}
              </div>
            )}
            {state.halted && !error && (
              <div className="mt-3 rounded border border-primary/40 bg-primary/10 p-2 text-xs font-mono text-primary">
                ✓ HLT — programme terminé. Reset pour rejouer.
              </div>
            )}
          </Card>
        </div>

        {/* Inspecteur */}
        <div className="space-y-3 min-w-0">
          <Tabs defaultValue="cpu">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="cpu" className="font-mono text-xs gap-1">
                <Cpu className="size-3" /> CPU
              </TabsTrigger>
              <TabsTrigger value="mem" className="font-mono text-xs gap-1">
                <MemoryStick className="size-3" /> mem
              </TabsTrigger>
              <TabsTrigger value="stack" className="font-mono text-xs gap-1">
                <Layers className="size-3" /> pile
              </TabsTrigger>
              <TabsTrigger value="snippets" className="font-mono text-xs gap-1">
                <BookMarked className="size-3" /> ex
              </TabsTrigger>
            </TabsList>

            <TabsContent value="cpu" className="space-y-3 mt-3">
              <Card className="bg-card/60 p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
                  registres
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
                  {REGS.map((r) => {
                    const v = state.regs[r]
                    const changed = v !== 0 && v !== (r === "RSP" ? 0xF0 : 0)
                    return (
                      <div
                        key={r}
                        className={cn(
                          "flex items-center justify-between rounded border px-2 py-1.5",
                          changed
                            ? "border-primary/40 bg-primary/5 text-foreground"
                            : "border-border bg-card/40 text-muted-foreground",
                        )}
                      >
                        <span className="text-accent">{r}</span>
                        <span>{formatVal(v)}</span>
                      </div>
                    )
                  })}
                </div>
              </Card>

              <Card className="bg-card/60 p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1">
                  <Flag className="size-3" /> drapeaux
                </div>
                <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                  {(["ZF", "SF", "CF", "OF"] as const).map((f) => (
                    <div
                      key={f}
                      className={cn(
                        "rounded border px-2 py-1.5 text-center",
                        state.flags[f]
                          ? "border-primary/50 bg-primary/10 text-primary"
                          : "border-border bg-card/40 text-muted-foreground",
                      )}
                    >
                      <div className="text-[10px]">{f}</div>
                      <div className="text-base font-semibold">{state.flags[f]}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 font-mono text-[10px] text-muted-foreground space-y-0.5">
                  <div>ZF : zero · SF : sign · CF : carry · OF : overflow</div>
                  <div>IP = {state.ip} · halted = {String(state.halted)}</div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="mem" className="mt-3">
              <Card className="bg-card/60 p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
                  mémoire (256 octets) · hex
                </div>
                <MemoryGrid memory={state.memory} />
              </Card>
            </TabsContent>

            <TabsContent value="stack" className="mt-3">
              <Card className="bg-card/60 p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
                  pile (sommet en haut)
                </div>
                {state.stack.length === 0 ? (
                  <div className="text-xs text-muted-foreground font-mono">(pile vide)</div>
                ) : (
                  <ul className="space-y-1 font-mono text-xs">
                    {[...state.stack].reverse().map((v, i, arr) => (
                      <li
                        key={i}
                        className={cn(
                          "flex items-center justify-between rounded border px-2 py-1.5",
                          i === 0 ? "border-accent/40 bg-accent/5" : "border-border bg-card/40",
                        )}
                      >
                        <span className="text-muted-foreground">[{arr.length - 1 - i}]</span>
                        <span>{formatVal(v)}</span>
                        {i === 0 && <span className="text-[10px] text-accent ml-2">← top</span>}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 text-[10px] font-mono text-muted-foreground">
                  RSP = {formatVal(state.regs.RSP)}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="snippets" className="mt-3 space-y-2">
              {SNIPPETS.map((s) => (
                <button
                  key={s.name}
                  onClick={() => loadSnippet(s.code)}
                  className="group w-full text-left rounded-md border border-border bg-card/40 p-3 hover:bg-card hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{s.name}</span>
                    <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">{s.description}</div>
                </button>
              ))}

              {saved.length > 0 && (
                <>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground pt-3">
                    mes programmes
                  </div>
                  {saved.map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center gap-2 rounded-md border border-border bg-card/40 p-2"
                    >
                      <button
                        onClick={() => loadSaved(s)}
                        className="flex-1 text-left text-sm font-mono hover:text-primary"
                      >
                        {s.name}
                      </button>
                      <Button size="icon" variant="ghost" onClick={() => deleteSaved(s.name)}>
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Logs / sortie */}
      {state.output.length > 0 && (
        <Card className="bg-card/60 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
            sortie
          </div>
          <pre className="font-mono text-xs whitespace-pre-wrap text-primary">
            {state.output.join("\n")}
          </pre>
        </Card>
      )}
    </div>
  )
}

function formatVal(v: number) {
  if (v === 0) return "0"
  const sign = v < 0 ? "-" : ""
  const abs = Math.abs(v)
  return `${sign}${abs} (0x${abs.toString(16).toUpperCase()})`
}

// ─── Editor (textarea + gutter) ───────────────────────────────
function CodeEditor({
  code, onChange, currentLine, errors,
}: {
  code: string
  onChange: (s: string) => void
  currentLine: number
  errors: string[]
}) {
  const lines = code.split("\n")
  const taRef = React.useRef<HTMLTextAreaElement>(null)
  const gutRef = React.useRef<HTMLDivElement>(null)

  return (
    <div className="relative grid grid-cols-[40px_minmax(0,1fr)] font-mono text-[13px] bg-card">
      <div
        ref={gutRef}
        className="select-none border-r border-border bg-muted/20 py-3 text-right text-[11px] text-muted-foreground/60 overflow-hidden"
      >
        {lines.map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-[1.6em] pr-2 leading-[1.6em]",
              i + 1 === currentLine && "text-accent font-semibold",
            )}
          >
            {i + 1}
          </div>
        ))}
      </div>
      <textarea
        ref={taRef}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        onScroll={(e) => {
          if (gutRef.current) gutRef.current.scrollTop = (e.target as HTMLTextAreaElement).scrollTop
        }}
        className="w-full min-h-80 resize-y bg-transparent py-3 px-3 outline-none leading-[1.6em] tracking-[0.005em] caret-primary"
        style={{ tabSize: 2 }}
      />
      {errors.length > 0 && (
        <div className="absolute right-2 top-2">
          <Badge variant="outline" className="font-mono text-[10px] border-destructive/40 text-destructive">
            {errors.length} erreur{errors.length > 1 ? "s" : ""}
          </Badge>
        </div>
      )}
    </div>
  )
}

// ─── Memory grid ─────────────────────────────────────────────
function MemoryGrid({ memory }: { memory: number[] }) {
  // 16 colonnes × 16 lignes = 256
  const cols = 16
  const rows = Math.ceil(memory.length / cols)
  return (
    <div className="overflow-x-auto">
      <table className="font-mono text-[11px]">
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              <td className="pr-3 text-muted-foreground/60 text-right">
                0x{(r * cols).toString(16).toUpperCase().padStart(2, "0")}
              </td>
              {Array.from({ length: cols }).map((_, c) => {
                const i = r * cols + c
                const v = memory[i] ?? 0
                return (
                  <td
                    key={c}
                    className={cn(
                      "w-7 h-6 text-center align-middle border border-border/40",
                      v === 0
                        ? "text-muted-foreground/40 bg-card/20"
                        : "text-primary bg-primary/10 border-primary/20",
                    )}
                    title={`[${i}] = ${v}`}
                  >
                    {v.toString(16).toUpperCase().padStart(2, "0")}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
