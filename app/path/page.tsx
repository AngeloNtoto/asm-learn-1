"use client"

import Link from "next/link"
import {
  Cpu, FileCode, GitBranch, Layers, Wand, CircuitBoard,
  ArrowRight, Sparkles, Brain, Wrench, BookOpen,
} from "lucide-react"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/code-block"

const STAGES = [
  {
    icon: Cpu,
    code: "01",
    title: "Assembleur",
    subtitle: "tu apprends ici",
    desc: "Tu maîtrises les registres, la pile, les sauts, les conventions d'appel. Tu sais lire et écrire un programme simple. Tu as construit dans ta tête le modèle physique de la machine.",
    deliverables: [
      "lire un extrait ASM sans paniquer",
      "écrire une boucle, un if/else, une fonction",
      "comprendre pile, drapeaux, mémoire",
    ],
    href: "/lessons",
  },
  {
    icon: Brain,
    code: "02",
    title: "Compréhension machine",
    subtitle: "ton modèle mental",
    desc: "Tu raisonnes en termes de fetch-decode-execute, d'adressage, d'ABI. Tu sais ce que coûte une instruction, ce qu'est un cycle, et pourquoi les compilateurs font certains choix.",
    deliverables: [
      "expliquer pourquoi tel ASM est généré",
      "estimer un coût mémoire / cycles",
      "lire le code généré par GCC ou Clang",
    ],
    href: "/glossary",
  },
  {
    icon: GitBranch,
    code: "03",
    title: "IR personnalisé",
    subtitle: "ton mini-langage interne",
    desc: "Tu conçois ta propre représentation intermédiaire : SSA (ou pas), opérations claires, types simples. C'est le pivot entre ton frontend et la cible (LLVM ou ASM direct).",
    deliverables: [
      "définir 12-20 opcodes IR",
      "modéliser variables, blocs, jumps",
      "écrire un printer pour debug",
    ],
    href: "/mcuscript",
  },
  {
    icon: Layers,
    code: "04",
    title: "LLVM",
    subtitle: "backend industriel",
    desc: "Tu génères du LLVM IR à partir de ton IR. LLVM s'occupe de l'optimisation et de la génération native (x86, ARM, RISC-V, AVR). Tu profites d'un travail colossal gratuit.",
    deliverables: [
      "émettre du .ll lisible",
      "compiler vers ARM / AVR / RISC-V",
      "comprendre le passage Module / Function / BasicBlock",
    ],
    href: "/mcuscript#llvm",
  },
  {
    icon: FileCode,
    code: "05",
    title: "Backend C++",
    subtitle: "ton compilateur",
    desc: "Le compilateur tourne en C++. Architecture : frontend (parser → AST), middle-end (AST → IR + passes), backend (IR → LLVM IR). Tu tiens chaque pièce et tu sais où regarder en cas de bug.",
    deliverables: [
      "parser robuste avec messages d'erreur clairs",
      "passes IR : constant folding, DCE, peephole",
      "binding LLVM (llvm::IRBuilder)",
    ],
    href: "/mcuscript#cpp",
  },
  {
    icon: Wand,
    code: "06",
    title: "McuScript",
    subtitle: "ton langage",
    desc: "Un langage qui combine le contrôle de l'ASM, la portabilité du C, la simplicité du Python. Sobre, lisible, prévisible. Pensé MCU dès le départ : pas de GC, pas d'allocations cachées.",
    deliverables: [
      "syntaxe stable et documentée",
      "stdlib minimale (registres, IO, timing)",
      "compile end-to-end vers MCU réel",
    ],
    href: "/mcuscript",
  },
  {
    icon: CircuitBoard,
    code: "07",
    title: "Microcontrôleurs",
    subtitle: "ta cible",
    desc: "AVR, ARM Cortex-M, RISC-V embarqué. Tu écris du McuScript qui pilote des LED, lit des capteurs, gère des interruptions, des timers. Ton langage est utile, et il est à toi.",
    deliverables: [
      "blink, UART, ADC en McuScript",
      "interruptions et IRQ déclaratives",
      "binaire flash de taille raisonnable",
    ],
    href: "/cheatsheet",
  },
]

export default function PathPage() {
  return (
    <div className="space-y-10 max-w-5xl">
      <header className="space-y-3">
        <Badge variant="outline" className="font-mono text-[10px] border-accent/40 text-accent">
          parcours stratégique
        </Badge>
        <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-balance">
          Du cours d&apos;assembleur à <span className="text-primary phosphor">ton propre langage</span>
        </h1>
        <p className="text-muted-foreground max-w-3xl leading-relaxed">
          L&apos;ASM n&apos;est pas la fin du chemin. C&apos;est la base sur laquelle tu vas construire McuScript :
          un langage à toi, propre, portable, pensé pour les microcontrôleurs. Voici la trajectoire complète.
        </p>
      </header>

      {/* Pipeline visuel */}
      <Card className="p-5 bg-card/60 overflow-x-auto">
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
          pipeline technique
        </div>
        <div className="flex items-center gap-2 min-w-max font-mono text-xs">
          {["ASM", "modèle machine", "IR", "LLVM IR", "asm natif", "binaire MCU"].map((s, i, arr) => (
            <span key={s} className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded border border-border bg-card whitespace-nowrap">{s}</span>
              {i < arr.length - 1 && <span className="text-muted-foreground">→</span>}
            </span>
          ))}
        </div>
      </Card>

      {/* Étapes */}
      <div className="relative space-y-6">
        <div className="absolute left-[27px] top-6 bottom-6 w-px bg-border hidden md:block" />
        {STAGES.map((s, i) => {
          const Icon = s.icon
          return (
            <div key={s.code} className="relative">
              <div className="flex flex-col md:flex-row gap-5">
                <div className="md:w-14 shrink-0 flex md:flex-col items-center md:items-start gap-3">
                  <div className="size-14 rounded-lg bg-primary/10 border border-primary/40 grid place-items-center relative z-10 backdrop-blur">
                    <Icon className="size-6 text-primary" />
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground md:hidden">
                    étape {s.code}
                  </div>
                </div>
                <Card className="flex-1 p-5 bg-card/60 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        étape {s.code}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                        {s.subtitle}
                      </span>
                    </div>
                    {i === 0 && (
                      <Badge variant="outline" className="font-mono text-[10px] border-primary/40 text-primary gap-1">
                        <Sparkles className="size-3" /> en cours
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-xl font-semibold">{s.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                  <div className="space-y-1.5 pt-1">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      livrables
                    </div>
                    <ul className="space-y-1 text-sm">
                      {s.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2 text-foreground/90">
                          <span className="text-primary mt-1.5">▸</span>
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-1">
                    <Button asChild size="sm" variant="outline">
                      <Link href={s.href}>Aller sur cette étape <ArrowRight className="size-3.5" /></Link>
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pont conceptuel ASM → IR → LLVM */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-semibold">De l&apos;ASM à l&apos;IR : un exemple concret</h2>
        <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
          Voici la même fonction <code className="text-accent font-mono">add(a, b)</code> dans 3 représentations.
          Plus tu comprends ces traductions, plus tu sauras concevoir ton compilateur.
        </p>

        <div className="grid lg:grid-cols-3 gap-3">
          <CodeBlock
            title="McuScript (ce que tu vises)"
            language="text"
            code={`fn add(a: i32, b: i32) -> i32 {
    return a + b
}`}
          />
          <CodeBlock
            title="IR personnalisé (ton pivot)"
            language="text"
            code={`fn add(%a: i32, %b: i32) -> i32 {
  entry:
    %r = iadd %a, %b
    ret %r
}`}
          />
          <CodeBlock
            title="ASM (x86-64)"
            code={`add:
  mov rax, rdi    ; a
  add rax, rsi    ; + b
  ret`}
          />
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
          L&apos;IR est la <span className="text-accent">colonne vertébrale</span> : il garde la sémantique du langage,
          libère le frontend des détails de la machine, et donne au backend une cible stable à abaisser.
        </p>
      </section>

      <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/30">
        <div className="flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <Wrench className="size-5 text-primary shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold">Prêt à passer à la conception du langage ?</h3>
              <p className="text-sm text-muted-foreground mt-1">
                La section <span className="text-accent">Construire McuScript</span> détaille la stratégie complète :
                IR, frontend, backend C++, intégration LLVM, design de la syntaxe.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/lessons"><BookOpen className="size-4" /> Continuer le cours</Link>
            </Button>
            <Button asChild>
              <Link href="/mcuscript">Construire McuScript <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
