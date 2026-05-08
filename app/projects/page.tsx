"use client"

import * as React from "react"
import Link from "next/link"
import {
  Rocket, FlaskConical, Trophy, Target, Wrench, Sparkles, ArrowRight,
  Layers, Cpu, Wand, Lightbulb, CheckSquare, Square, ListChecks,
} from "lucide-react"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CodeBlock } from "@/components/code-block"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// ─────────────────────────────────────────────────────────────
// Mini-projets : énoncés concrets, indices, code de départ.
// Chaque projet a un lien direct vers le laboratoire.
// La progression (cases cochées) est sauvée localement.
// ─────────────────────────────────────────────────────────────

interface Project {
  slug: string
  title: string
  difficulty: "facile" | "moyen" | "difficile"
  estMin: number
  goal: string
  learnings: string[]
  brief: string
  starter: string
  hints: string[]
  tests: string[]
  mcuLink: string
}

const PROJECTS: Project[] = [
  {
    slug: "factorielle",
    title: "Mini 01 — Factorielle itérative",
    difficulty: "facile",
    estMin: 25,
    goal: "Écrire fact(n) en ASM, sans récursion, avec une boucle.",
    learnings: [
      "Maîtriser une boucle compteur descendant",
      "Utiliser IMUL pour accumuler",
      "Respecter la convention RDI in / RAX out",
    ],
    brief:
      "Reçois n dans RDI, calcule n! et place le résultat dans RAX. Pour n = 5, RAX doit valoir 120.",
    starter: `; fact(n) — n dans RDI, résultat dans RAX
MOV RDI, 5            ; teste avec 5 (5! = 120)
CALL fact
HLT

fact:
  ; — TODO : écrire ta solution ici
  RET`,
    hints: [
      "Initialise RAX à 1 (élément neutre du produit).",
      "Boucle : tant que RDI > 1, RAX *= RDI puis RDI--.",
      "Utilise IMUL RAX, RDI pour multiplier.",
    ],
    tests: [
      "fact(0) = 1",
      "fact(1) = 1",
      "fact(5) = 120",
      "fact(7) = 5040",
    ],
    mcuLink:
      "C'est exactement la forme que ton compilateur McuScript doit générer pour un `fn fact(n: u32) -> u32`. Lower l'AST en boucle while + IMUL.",
  },
  {
    slug: "fibonacci",
    title: "Mini 02 — Fibonacci itératif",
    difficulty: "facile",
    estMin: 25,
    goal: "Calculer le n-ième Fibonacci en O(n) avec deux registres-accumulateurs.",
    learnings: [
      "Manipuler deux variables d'état (a, b) en parallèle",
      "Utiliser un registre temporaire (swap pattern)",
      "Boucle classique avec condition de sortie",
    ],
    brief:
      "Reçois n dans RDI. Calcule fib(n) (avec fib(0)=0, fib(1)=1) et place-le dans RAX.",
    starter: `; fib(n)
MOV RDI, 10           ; fib(10) = 55
CALL fib
HLT

fib:
  ; — TODO : implémente l'algorithme itératif
  ; idée : a=0, b=1 ; pour i de 0 à n-1 : tmp=a+b ; a=b ; b=tmp
  RET`,
    hints: [
      "Trois registres suffisent : RAX=a, RBX=b, RCX=tmp.",
      "Compteur dans RDI : décrémente, sors quand zéro.",
      "Le résultat final est dans a (RAX) après n itérations.",
    ],
    tests: [
      "fib(0) = 0",
      "fib(1) = 1",
      "fib(10) = 55",
      "fib(15) = 610",
    ],
    mcuLink:
      "Sur AVR 8 bits, fib(15) déborde déjà l'octet. Ton compilateur doit choisir la bonne taille de retour selon le contexte. Penses-y dans ton type system.",
  },
  {
    slug: "popcount",
    title: "Mini 03 — Compter les bits à 1",
    difficulty: "moyen",
    estMin: 30,
    goal: "Compter combien de bits sont à 1 dans un mot. Le pattern 'popcount'.",
    learnings: [
      "Manipuler bits avec AND et SHR",
      "Utiliser ZF pour sortir d'une boucle",
      "Comprendre un algorithme bit-à-bit fondamental",
    ],
    brief:
      "Entrée : RDI contient une valeur entière. Compte combien de ses bits valent 1, et place ce nombre dans RAX.",
    starter: `; popcount(x)
MOV RDI, 0b10110101    ; 5 bits à 1
CALL popcount
HLT

popcount:
  ; — TODO
  ; idée naïve : tester bit 0 (AND avec 1), accumuler, SHR, recommencer
  RET`,
    hints: [
      "RAX = 0 au départ (compteur).",
      "Boucle : si RDI != 0 → bit = RDI AND 1 ; ajouter à RAX ; SHR RDI, 1.",
      "Variante avancée (Kernighan) : x = x AND (x-1) efface le bit le plus bas.",
    ],
    tests: [
      "popcount(0) = 0",
      "popcount(0xFF) = 8",
      "popcount(0b10110101) = 5",
    ],
    mcuLink:
      "x86 a une instruction native POPCNT. AVR n'en a pas. Ton compilateur doit savoir : sur cible avec POPCNT → 1 instruction, sinon → fallback logiciel. C'est un cas typique de 'feature detection'.",
  },
  {
    slug: "max-array",
    title: "Mini 04 — Max d'un tableau",
    difficulty: "moyen",
    estMin: 35,
    goal: "Parcourir un tableau en mémoire, retourner la valeur maximale.",
    learnings: [
      "Adressage indexé [reg + reg*scale]",
      "Comparaison signée (JG)",
      "Init du max à la première valeur",
    ],
    brief:
      "Le tableau est en mémoire à partir de l'adresse 0x10, sur 8 octets (donc 8 valeurs car notre simulateur stocke des octets). RDI contient la longueur. Place le max dans RAX.",
    starter: `; max(arr, n) — arr en [0x10..], n dans RDI
; on prépare un tableau de test en mémoire
MOV byte ptr [0x10], 7
MOV byte ptr [0x11], 3
MOV byte ptr [0x12], 12
MOV byte ptr [0x13], 1
MOV byte ptr [0x14], 9
MOV RDI, 5
CALL max
HLT

max:
  ; — TODO : initialiser RAX au premier élément, puis comparer
  RET`,
    hints: [
      "RBX = 0 (index de boucle), RAX = [0x10] (premier élément).",
      "Boucle : si RBX < RDI → comparer [0x10 + RBX] avec RAX ; si plus grand, mettre à jour ; INC RBX.",
      "Sortie quand RBX == RDI.",
    ],
    tests: [
      "[7,3,12,1,9] → 12",
      "[5] → 5",
      "[1,2,3,4,5] → 5",
    ],
    mcuLink:
      "Tableau et indexation = c'est ton premier 'gep' (getelementptr) en LLVM IR. Comprendre ce mapping IR ↔ adressage SIB est crucial pour ton backend.",
  },
  {
    slug: "blink-virtuel",
    title: "Mini 05 — Blink virtuel (style MCU)",
    difficulty: "moyen",
    estMin: 30,
    goal: "Simuler le 'hello world' de l'embarqué : faire toggler un bit en mémoire en boucle.",
    learnings: [
      "Pattern set/clear/toggle de bit",
      "Boucle infinie + sortie contrôlée",
      "Préfigurer l'écriture sur un registre matériel mappé",
    ],
    brief:
      "À l'adresse 0x20, considère qu'il y a un 'PORTB virtuel'. Toggle son bit 5 (la 'LED') 10 fois. À chaque cycle, écris la valeur, attends symboliquement (NOP), recommence.",
    starter: `; blink virtuel
MOV byte ptr [0x20], 0    ; PORT initial
MOV RCX, 10               ; nombre de toggles

.loop:
  ; — TODO : XOR le bit 5 du PORT
  ; — TODO : décrémenter RCX, sortir si zéro
  JMP .loop

HLT`,
    hints: [
      "Charger : MOV AL, [0x20]. Toggle : XOR AL, 0b00100000. Stocker : MOV [0x20], AL.",
      "DEC RCX puis JNZ .loop pour boucler.",
      "Pour faire un 'délai', insère plusieurs NOP (sur vraie machine, on attend des cycles).",
    ],
    tests: [
      "Après 10 toggles depuis 0 → bit 5 = 0 (10 est pair).",
      "PORTB ne change que sur le bit 5, jamais ailleurs.",
    ],
    mcuLink:
      "C'est LITTÉRALEMENT le programme cible #1 de McuScript. Quand tu pourras compiler `loop 10 { pinB[5] := !pinB[5] }` en cet ASM, tu as un compilateur fonctionnel.",
  },
  {
    slug: "strlen",
    title: "Mini 06 — strlen sur chaîne C",
    difficulty: "difficile",
    estMin: 40,
    goal: "Compter la longueur d'une chaîne terminée par octet nul.",
    learnings: [
      "Parcours mémoire avec pointeur incrémenté",
      "Tester un octet contre zéro",
      "Sortie de boucle conditionnelle",
    ],
    brief:
      "Une chaîne est stockée à partir de l'adresse 0x30, terminée par 0x00. RDI = adresse de départ. Calcule la longueur (sans le 0 final) dans RAX.",
    starter: `; strlen — RDI = adresse, RAX = longueur
; place "AB" en mémoire
MOV byte ptr [0x30], 65
MOV byte ptr [0x31], 66
MOV byte ptr [0x32], 0

MOV RDI, 0x30
CALL strlen
HLT

strlen:
  ; — TODO
  RET`,
    hints: [
      "RAX = 0 au départ.",
      "Boucle : MOV BL, [RDI + RAX]. Si BL == 0, sortir. Sinon, INC RAX.",
      "Pour tester, utilise CMP BL, 0 puis JE.",
    ],
    tests: [
      "\"\" → 0",
      "\"AB\" → 2",
      "\"hello\" → 5 (place 'h','e','l','l','o',0 toi-même)",
    ],
    mcuLink:
      "Chaînes en McuScript : décide tôt — terminé null (C-style) ou longueur préfixée (Pascal-style) ? Le second est plus sûr et plus rapide. Documente le choix.",
  },
]

const FINAL: {
  title: string
  summary: string
  goals: string[]
  steps: { title: string; detail: string }[]
  deliverables: string[]
} = {
  title: "Projet final — McuScript v0.1",
  summary:
    "L'objectif ultime : un mini-compilateur en C++ qui lit un fichier .mcu, produit ton IR, l'abaisse en LLVM IR, et compile vers du code natif. End-to-end, même minimal.",
  goals: [
    "Compiler un programme `blink` McuScript → binaire AVR ou ARM exécutable.",
    "Disposer d'un IR documenté avec ≤20 opcodes.",
    "Avoir une suite de golden tests (.mcu → .ll attendu).",
  ],
  steps: [
    {
      title: "Spec du sous-ensemble v0.1",
      detail:
        "Choisis le sous-ensemble syntaxique : fonctions, entiers (i32, u8), if/else, while, affectation, accès mémoire volatile. Pas de struct, pas de tableau, pas de générique.",
    },
    {
      title: "Définir l'IR (DESIGN.md)",
      detail:
        "Liste d'opcodes : iadd, isub, imul, icmp, br, br_if, load, store, call, ret, alloca, const, gep, phi (optionnel). Définis types : i1, i8, i16, i32, ptr.",
    },
    {
      title: "Frontend : lexer + parser + AST",
      detail:
        "Tokeniseur simple. Parser récursif descendant. AST minimal. Erreurs précises (ligne, colonne, suggestion).",
    },
    {
      title: "Sema (vérifications)",
      detail:
        "Type-checker : pas de mismatch i32/u8, pas d'usage avant déclaration. Calcule le type de chaque expression.",
    },
    {
      title: "Lowering AST → IR",
      detail:
        "Visiteur récursif. Variables → alloca + load/store. Si/while → blocs basiques. Tests : print l'IR et compare à un .ir attendu.",
    },
    {
      title: "Backend : émission LLVM IR",
      detail:
        "Lien avec llvm::IRBuilder. Tests : la sortie .ll doit être valide (`llvm-as`, `llc`).",
    },
    {
      title: "Cible : compiler vers AVR ou ARM Cortex-M",
      detail:
        "llc -march=avr ou -march=arm. Tu as un .o. Linke avec un linker script minimal. Flash sur cible (qemu, simavr, ou hardware).",
    },
    {
      title: "Test bout-en-bout : blink",
      detail:
        "Programme blink.mcu → mcuc → blink.ll → blink.o → blink.elf → flash. La LED clignote. Tu as un compilateur réel.",
    },
  ],
  deliverables: [
    "Binaire `mcuc` qui prend un .mcu et émet du .ll",
    "DESIGN.md à jour (syntaxe + IR + ABI)",
    "Tests : 5 programmes-types validés via golden tests",
    "Un binaire MCU qui boote et fait clignoter une LED",
  ],
}

const STORAGE_KEY = "mculab.projects.checked.v1"

export default function ProjectsPage() {
  const [checked, setChecked] = React.useState<Record<string, Record<string, boolean>>>({})
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setChecked(JSON.parse(raw))
    } catch { /* ignore */ }
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(checked)) } catch { /* ignore */ }
  }, [checked, hydrated])

  const toggle = (proj: string, item: string) => {
    setChecked((c) => ({
      ...c,
      [proj]: { ...(c[proj] ?? {}), [item]: !(c[proj]?.[item] ?? false) },
    }))
  }

  const projectProgress = (proj: Project) => {
    const items = [...proj.tests]
    const done = items.filter((it) => checked[proj.slug]?.[it]).length
    return { done, total: items.length }
  }

  return (
    <div className="space-y-10 max-w-5xl">
      <header className="space-y-3">
        <Badge variant="outline" className="font-mono text-[10px] border-accent/40 text-accent gap-1">
          <Rocket className="size-3" /> mode projet
        </Badge>
        <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-balance">
          Mini-projets &amp; <span className="text-primary phosphor">projet final</span>
        </h1>
        <p className="text-muted-foreground max-w-3xl leading-relaxed">
          La théorie cimente. Les exercices entraînent. Les projets <em>transforment</em>.
          Six mini-projets pour ancrer chaque module dans du code réel, puis un projet final :
          ton mini-compilateur McuScript v0.1.
        </p>
      </header>

      <Tabs defaultValue="mini" className="space-y-6">
        <TabsList className="flex flex-wrap h-auto justify-start">
          <TabsTrigger value="mini" className="font-mono text-xs gap-2">
            <Wrench className="size-3" /> mini-projets
          </TabsTrigger>
          <TabsTrigger value="final" className="font-mono text-xs gap-2">
            <Trophy className="size-3" /> projet final
          </TabsTrigger>
        </TabsList>

        {/* Mini-projets */}
        <TabsContent value="mini" className="space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PROJECTS.map((p) => {
              const pp = projectProgress(p)
              return (
                <a
                  key={p.slug}
                  href={`#${p.slug}`}
                  className="group rounded-lg border border-border bg-card/60 p-4 hover:border-primary/40 hover:bg-card transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-mono text-[10px]",
                        p.difficulty === "facile" && "border-primary/40 text-primary",
                        p.difficulty === "moyen" && "border-accent/40 text-accent",
                        p.difficulty === "difficile" && "border-destructive/40 text-destructive",
                      )}
                    >
                      {p.difficulty}
                    </Badge>
                    <span className="font-mono text-[10px] text-muted-foreground">~{p.estMin} min</span>
                  </div>
                  <div className="font-medium text-sm">{p.title}</div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{p.goal}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-border/60">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      tests {pp.done}/{pp.total}
                    </span>
                    <ArrowRight className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </a>
              )
            })}
          </div>

          <div className="space-y-8 pt-4">
            {PROJECTS.map((p) => (
              <ProjectCard
                key={p.slug}
                project={p}
                checked={checked[p.slug] ?? {}}
                onToggle={(it) => toggle(p.slug, it)}
              />
            ))}
          </div>
        </TabsContent>

        {/* Projet final */}
        <TabsContent value="final" className="space-y-6">
          <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/30 space-y-4">
            <div className="flex items-start gap-4">
              <div className="size-12 rounded-md bg-primary/10 border border-primary/40 grid place-items-center shrink-0">
                <Trophy className="size-6 text-primary" />
              </div>
              <div className="flex-1 space-y-2">
                <Badge variant="outline" className="font-mono text-[10px] border-primary/40 text-primary gap-1">
                  <Sparkles className="size-3" /> capstone
                </Badge>
                <h2 className="text-2xl font-semibold">{FINAL.title}</h2>
                <p className="text-sm text-foreground/90 leading-relaxed">{FINAL.summary}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-3 pt-2">
              <Stat icon={Target} label="objectifs" value={String(FINAL.goals.length)} />
              <Stat icon={Layers} label="étapes" value={String(FINAL.steps.length)} />
              <Stat icon={CheckSquare} label="livrables" value={String(FINAL.deliverables.length)} />
            </div>
          </Card>

          {/* Objectifs */}
          <Card className="p-5 bg-card/60 space-y-3">
            <SectionHead icon={Target} title="Objectifs mesurables" />
            <ul className="space-y-2 text-sm">
              {FINAL.goals.map((g) => (
                <li key={g} className="flex items-start gap-2">
                  <span className="text-primary mt-1.5">▸</span>
                  <span className="text-foreground/90 leading-relaxed">{g}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Étapes */}
          <section className="space-y-3">
            <SectionHead icon={ListChecks} title="Plan d'attaque (8 étapes)" />
            <div className="relative space-y-3">
              <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border hidden md:block" />
              {FINAL.steps.map((s, i) => (
                <div key={s.title} className="relative flex gap-4">
                  <div className="size-8 rounded-md bg-primary/10 border border-primary/40 grid place-items-center font-mono text-[11px] text-primary shrink-0 z-10 backdrop-blur">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <Card className="flex-1 p-4 bg-card/60 space-y-1.5">
                    <h3 className="font-medium">{s.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{s.detail}</p>
                  </Card>
                </div>
              ))}
            </div>
          </section>

          {/* Livrables */}
          <Card className="p-5 bg-card/60 space-y-3">
            <SectionHead icon={CheckSquare} title="Livrables (definition of done)" />
            <ul className="space-y-2 text-sm">
              {FINAL.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <CheckSquare className="size-4 text-primary shrink-0 mt-0.5" />
                  <span className="text-foreground/90 leading-relaxed">{d}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Squelette de programme cible */}
          <section className="space-y-3">
            <SectionHead icon={Cpu} title="Programme cible : blink.mcu" />
            <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
              Si tu peux compiler ce fichier en un binaire qui clignote sur ARM Cortex-M ou AVR,
              tu as gagné. Tout le reste, c&apos;est de l&apos;extension.
            </p>
            <CodeBlock
              title="blink.mcu (programme final visé)"
              language="text"
              code={`@volatile let GPIOA_MODER: ptr<u32> = 0x40020000
@volatile let GPIOA_ODR:   ptr<u32> = 0x40020014

fn delay(n: u32) {
    let i: u32 = 0
    while i < n {
        i = i + 1
    }
}

fn main() {
    *GPIOA_MODER = (*GPIOA_MODER & ~(0b11 << 10)) | (0b01 << 10)
    while true {
        *GPIOA_ODR = *GPIOA_ODR ^ (1 << 5)
        delay(500_000)
    }
}`}
            />
          </section>

          <Card className="p-5 bg-accent/5 border-accent/30">
            <div className="flex items-start gap-3">
              <Lightbulb className="size-5 text-accent shrink-0 mt-1" />
              <div className="space-y-2">
                <h3 className="font-medium">Méthode pour réussir le projet final</h3>
                <ol className="space-y-1.5 text-sm text-foreground/90">
                  <li><span className="font-mono text-accent">01.</span> Écris d&apos;abord blink.mcu et compile-le À LA MAIN en LLVM IR. Tu obtiens le .ll cible.</li>
                  <li><span className="font-mono text-accent">02.</span> Implémente juste assez du compilateur pour reproduire ce .ll.</li>
                  <li><span className="font-mono text-accent">03.</span> Étends ensuite : nouveaux programmes cibles → nouvelles features minimales.</li>
                  <li><span className="font-mono text-accent">04.</span> Garde un DESIGN.md vivant. Documente chaque choix d&apos;ABI, syntaxe, IR.</li>
                  <li><span className="font-mono text-accent">05.</span> Ne refactorise QUE quand 3 cas se ressemblent. Pas avant.</li>
                </ol>
              </div>
            </div>
          </Card>

          <Card className="p-5 bg-card/60 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                continuer
              </div>
              <div className="text-sm">
                Toute la stratégie détaillée est dans la section <span className="text-accent">Construire McuScript</span>.
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href="/path">Voir la trajectoire</Link>
              </Button>
              <Button asChild>
                <Link href="/mcuscript">Construire McuScript <Wand className="size-4" /></Link>
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ─── Sous-composants ─────────────────────────────────────────

function ProjectCard({
  project, checked, onToggle,
}: {
  project: Project
  checked: Record<string, boolean>
  onToggle: (item: string) => void
}) {
  return (
    <Card id={project.slug} className="p-5 bg-card/60 space-y-4 scroll-mt-24">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={cn(
                "font-mono text-[10px]",
                project.difficulty === "facile" && "border-primary/40 text-primary",
                project.difficulty === "moyen" && "border-accent/40 text-accent",
                project.difficulty === "difficile" && "border-destructive/40 text-destructive",
              )}
            >
              {project.difficulty}
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              ~{project.estMin} min
            </Badge>
          </div>
          <h2 className="text-xl font-semibold">{project.title}</h2>
        </div>
        <Button asChild size="sm">
          <Link href={`/lab?code=${encodeURIComponent(project.starter)}`}>
            <FlaskConical className="size-3.5" /> Ouvrir dans le labo
          </Link>
        </Button>
      </div>

      <p className="text-sm text-foreground/90 leading-relaxed">{project.goal}</p>

      <div className="grid md:grid-cols-2 gap-3">
        <div className="space-y-2">
          <SubHead>tu vas apprendre</SubHead>
          <ul className="space-y-1 text-sm">
            {project.learnings.map((l) => (
              <li key={l} className="flex items-start gap-2">
                <span className="text-primary mt-1.5">▸</span>
                <span className="text-foreground/90">{l}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <SubHead>indices (regarde si tu bloques)</SubHead>
          <ul className="space-y-1 text-sm">
            {project.hints.map((h, i) => (
              <li key={h} className="flex items-start gap-2">
                <span className="font-mono text-[10px] text-accent mt-1.5">{i + 1}.</span>
                <span className="text-muted-foreground">{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-2">
        <SubHead>énoncé</SubHead>
        <p className="text-sm text-foreground/90 leading-relaxed">{project.brief}</p>
      </div>

      <CodeBlock title="code de départ" code={project.starter} />

      <div className="space-y-2">
        <SubHead>cas de test à valider</SubHead>
        <div className="space-y-1.5">
          {project.tests.map((t) => {
            const isChecked = checked[t] ?? false
            return (
              <button
                key={t}
                onClick={() => onToggle(t)}
                className={cn(
                  "w-full text-left flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors font-mono",
                  isChecked
                    ? "border-primary/40 bg-primary/5 text-foreground"
                    : "border-border bg-card/40 hover:bg-card",
                )}
              >
                {isChecked ? (
                  <CheckSquare className="size-4 text-primary shrink-0" />
                ) : (
                  <Square className="size-4 text-muted-foreground shrink-0" />
                )}
                <span className={cn(isChecked && "line-through opacity-70")}>{t}</span>
              </button>
            )
          })}
        </div>
      </div>

      <Card className="p-3 bg-accent/5 border-accent/30">
        <div className="flex items-start gap-2">
          <Wand className="size-4 text-accent shrink-0 mt-0.5" />
          <p className="text-sm text-foreground/90 leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent mr-2">McuScript</span>
            {project.mcuLink}
          </p>
        </div>
      </Card>
    </Card>
  )
}

function SectionHead({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <div className="flex items-center gap-2 pb-1 border-b border-border">
      <Icon className="size-4 text-primary" />
      <h2 className="font-mono text-xs uppercase tracking-wider">{title}</h2>
    </div>
  )
}

function SubHead({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
      {children}
    </div>
  )
}

function Stat({
  icon: Icon, label, value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="rounded-md border border-border bg-card/40 p-3 flex items-center gap-3">
      <Icon className="size-4 text-primary" />
      <div>
        <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="text-lg font-semibold font-mono">{value}</div>
      </div>
    </div>
  )
}
