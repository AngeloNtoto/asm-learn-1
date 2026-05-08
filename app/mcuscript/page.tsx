"use client"

import * as React from "react"
import {
  Wand, GitBranch, Layers, FileCode, Brain, AlertTriangle, Lightbulb,
  ListChecks, Cpu, Sparkles, Wrench, Target, BookOpen,
} from "lucide-react"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { CodeBlock } from "@/components/code-block"

const PHASES = [
  {
    id: "vision",
    icon: Target,
    title: "1. Vision & cadrage",
    summary: "Avant la première ligne de C++, écris ce que tu veux et ce que tu refuses.",
    items: [
      "Public : toi (et plus tard, des passionnés MCU). Pas de besoin de plaire à tous.",
      "Cibles : ARM Cortex-M, AVR, RISC-V — via LLVM.",
      "Non-objectifs : pas de GC, pas d'exceptions, pas de runtime caché. Tout est explicite.",
      "Style : contrôle de l'ASM, portabilité du C, lisibilité du Python. Sobre.",
    ],
  },
  {
    id: "ir",
    icon: GitBranch,
    title: "2. Concevoir un IR petit et propre",
    summary: "L'IR est ton pivot. Garde-le minimal au début. Tu ajouteras au fur et à mesure des besoins.",
    items: [
      "12 à 20 opcodes max au démarrage : iadd, isub, imul, icmp, br, br_if, load, store, call, ret, alloca, const, gep, phi (si SSA).",
      "Types simples : i1, i8, i16, i32, i64, ptr. Ajoute float plus tard.",
      "Structure : Module → Function → BasicBlock → Instruction.",
      "Toujours écrivable et lisible en texte (printer + parser). Facilite le debug et les tests.",
    ],
  },
  {
    id: "frontend",
    icon: BookOpen,
    title: "3. Frontend : lexer, parser, AST",
    summary: "Le frontend traduit la syntaxe en arbre. Sois pragmatique : pratrice descendante (recursive descent) suffit.",
    items: [
      "Tokens : ident, number, string, kw_fn, kw_if, ponctuations.",
      "Parser récursif descendant — facile à débugger et à étendre.",
      "AST : un nœud par construction (Fn, Block, If, Return, BinOp, Var, Literal).",
      "Bonus : reporte des erreurs PRÉCISES (ligne, colonne, suggestion). C'est ce qui distingue un langage agréable.",
    ],
  },
  {
    id: "lower",
    icon: Layers,
    title: "4. Abaissement AST → IR",
    summary: "Visite l'AST et émets des instructions IR. Sans optimisation au début : seulement la correction.",
    items: [
      "Variables locales → alloca + load/store. Plus simple que d'aller directement en SSA.",
      "Branches : if/else → 3 BasicBlock (then, else, merge).",
      "Boucles : while/for → 3-4 BasicBlock (header, body, latch, exit).",
      "Appels : map les arguments selon ta convention d'appel choisie.",
    ],
  },
  {
    id: "llvm",
    icon: FileCode,
    title: "5. Backend LLVM",
    summary: "Tu ne réinventes pas l'allocation de registres ni l'ordonnancement. LLVM le fait mieux que toi (au début).",
    items: [
      "Mappe ton IR → llvm::IRBuilder. Garde la même structure (Module/Function/BasicBlock).",
      "Cible avec llc : -march=arm, -march=avr, -march=riscv32. Test sur 1 cible d'abord.",
      "Lis les .ll en sortie : tu apprends énormément en comparant ton IR au LLVM IR.",
      "Plus tard : ajoute tes propres passes IR (constant folding, DCE, peephole) en amont.",
    ],
  },
  {
    id: "cpp",
    icon: Cpu,
    title: "6. Architecture C++",
    summary: "Sépare strictement frontend / IR / backend. Une dette de couplage tôt = projet bloqué dans 6 mois.",
    items: [
      "frontend/ : Lexer, Parser, AST, Sema (types).",
      "ir/ : Module, Function, BasicBlock, Instruction, IRBuilder, Verifier.",
      "passes/ : ConstFold, DCE, Mem2Reg (si SSA), Inline.",
      "backend/llvm/ : LLVMEmitter qui consomme l'IR.",
      "tests/ : un .mcu → comparer la sortie ASM/IR à un fichier de référence (golden tests).",
    ],
  },
  {
    id: "mcu",
    icon: Cpu,
    title: "7. Adapter au microcontrôleur",
    summary: "MCU = contraintes. Mémoire courte, pas d'OS, registres matériels mappés en mémoire.",
    items: [
      "Pas d'allocation dynamique par défaut. alloca local OK, malloc interdit (au début).",
      "Stdlib minimale : volatile read/write registres, delay, GPIO, UART.",
      "Linker script : zone .text en flash, .data en RAM, .bss à zéro au boot.",
      "Vecteur d'interruptions : permet d'écrire des handlers en McuScript directement.",
    ],
  },
]

export default function McuScriptPage() {
  return (
    <div className="space-y-10 max-w-5xl">
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Wand className="size-5 text-primary" />
          <h1 className="text-3xl font-semibold tracking-tight">Construire McuScript</h1>
        </div>
        <p className="text-muted-foreground max-w-3xl leading-relaxed">
          Le plan de bataille pour passer du cours d&apos;ASM à un vrai langage. Méthode, pièges,
          architecture, et exemples concrets. Reviens ici régulièrement, c&apos;est la carte du projet.
        </p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="font-mono text-[10px] gap-1 border-primary/40">
            <Sparkles className="size-3 text-primary" /> langage personnel
          </Badge>
          <Badge variant="outline" className="font-mono text-[10px]">portable</Badge>
          <Badge variant="outline" className="font-mono text-[10px]">ASM-aware</Badge>
          <Badge variant="outline" className="font-mono text-[10px]">microcontrôleurs</Badge>
        </div>
      </header>

      {/* Principes directeurs */}
      <section className="space-y-3">
        <SectionHeader title="Principes directeurs" subtitle="à imprimer au-dessus du clavier" />
        <div className="grid md:grid-cols-2 gap-3">
          <Principle
            icon={Brain}
            title="Petit avant grand"
            text="Implémente d'abord un sous-ensemble minimal qui compile end-to-end. Pas de feature sans qu'un programme la teste réellement."
          />
          <Principle
            icon={Layers}
            title="Sépare frontend, IR, backend"
            text="Trois couches indépendantes. Tu peux changer le backend (LLVM → ASM direct) sans toucher au parser."
          />
          <Principle
            icon={ListChecks}
            title="Tests à chaque étape"
            text="Chaque phase a ses tests : parser → AST attendu, IR → instructions attendues, backend → ASM attendu (golden tests)."
          />
          <Principle
            icon={Wrench}
            title="Garde l'IR petit"
            text="Mieux vaut 15 opcodes solides que 50 opcodes flous. Tu verras qu'on peut tout exprimer avec très peu."
          />
          <Principle
            icon={AlertTriangle}
            title="Pas de feature pour la frime"
            text="Closures, async, traits avancés... ça coûte cher en MCU. Refuse jusqu'à preuve d'utilité."
          />
          <Principle
            icon={Lightbulb}
            title="Un DESIGN.md vivant"
            text="Documente chaque choix : syntaxe, ABI, types. Ton futur toi te remerciera dans 6 mois."
          />
        </div>
      </section>

      {/* Phases */}
      <section className="space-y-4">
        <SectionHeader title="Plan en 7 phases" subtitle="suis-le dans l'ordre, ne saute pas" />
        <Tabs defaultValue={PHASES[0].id}>
          <TabsList className="flex flex-wrap h-auto justify-start">
            {PHASES.map((p) => {
              const Icon = p.icon
              return (
                <TabsTrigger key={p.id} value={p.id} className="font-mono text-xs gap-2">
                  <Icon className="size-3" /> {p.title.split(".")[0]}
                </TabsTrigger>
              )
            })}
          </TabsList>
          {PHASES.map((p) => {
            const Icon = p.icon
            return (
              <TabsContent key={p.id} value={p.id} className="mt-4">
                <Card className="p-5 bg-card/60 space-y-4" id={p.id}>
                  <div className="flex items-start gap-3">
                    <div className="size-10 rounded-md bg-primary/10 border border-primary/30 grid place-items-center shrink-0">
                      <Icon className="size-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold">{p.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{p.summary}</p>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {p.items.map((it) => (
                      <li key={it} className="flex items-start gap-2 text-sm">
                        <span className="text-primary mt-1.5 shrink-0">▸</span>
                        <span className="text-foreground/90 leading-relaxed">{it}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </TabsContent>
            )
          })}
        </Tabs>
      </section>

      {/* Trois représentations côte à côte */}
      <section className="space-y-3">
        <SectionHeader
          title="Du source jusqu'à l'ASM"
          subtitle="le même programme dans 4 formats — médite cette image"
        />
        <div className="grid lg:grid-cols-2 gap-3">
          <CodeBlock
            title="McuScript — boucle simple"
            language="text"
            code={`fn sum_n(n: i32) -> i32 {
    let s: i32 = 0
    let i: i32 = 1
    while i <= n {
        s = s + i
        i = i + 1
    }
    return s
}`}
          />
          <CodeBlock
            title="IR personnalisé"
            language="text"
            code={`fn sum_n(%n: i32) -> i32 {
  entry:
    %s = alloca i32
    %i = alloca i32
    store i32 0, %s
    store i32 1, %i
    br loop
  loop:
    %iv = load i32, %i
    %c  = icmp_le %iv, %n
    br_if %c, body, exit
  body:
    %sv = load i32, %s
    %ns = iadd %sv, %iv
    store i32 %ns, %s
    %ni = iadd %iv, 1
    store i32 %ni, %i
    br loop
  exit:
    %r = load i32, %s
    ret %r
}`}
          />
          <CodeBlock
            title="LLVM IR (extrait)"
            language="text"
            code={`define i32 @sum_n(i32 %n) {
entry:
  %s = alloca i32
  %i = alloca i32
  store i32 0, ptr %s
  store i32 1, ptr %i
  br label %loop
loop:
  %iv = load i32, ptr %i
  %c  = icmp sle i32 %iv, %n
  br i1 %c, label %body, label %exit
body:
  %sv = load i32, ptr %s
  %ns = add nsw i32 %sv, %iv
  store i32 %ns, ptr %s
  %ni = add nsw i32 %iv, 1
  store i32 %ni, ptr %i
  br label %loop
exit:
  %r = load i32, ptr %s
  ret i32 %r
}`}
          />
          <CodeBlock
            title="ASM x86-64 (sortie probable)"
            code={`sum_n:
  xor eax, eax     ; s = 0
  mov ecx, 1       ; i = 1
.loop:
  cmp ecx, edi
  jg  .end
  add eax, ecx     ; s += i
  inc ecx
  jmp .loop
.end:
  ret`}
          />
        </div>
      </section>

      {/* Pièges */}
      <section className="space-y-3">
        <SectionHeader title="Pièges classiques (apprends-les avant de tomber dedans)" />
        <div className="grid md:grid-cols-2 gap-3">
          <Pitfall title="Vouloir faire trop tôt">
            Closures, génériques, traits, async — tout en même temps.
            Tu n&apos;as même pas un parser stable. <span className="text-accent">Refuse</span> jusqu&apos;à ce qu&apos;un programme réel le réclame.
          </Pitfall>
          <Pitfall title="Coupler frontend et backend">
            Si ton parser fabrique directement du LLVM IR, tu es coincé.
            Passe TOUJOURS par ton IR à toi.
          </Pitfall>
          <Pitfall title="IR trop riche">
            50 opcodes le premier mois ? Mauvaise idée. Garde un IR trivialement compréhensible.
          </Pitfall>
          <Pitfall title="Pas de tests automatisés">
            Tu casses tout en silence. Mets en place des golden tests sur l&apos;IR ET sur l&apos;ASM dès le début.
          </Pitfall>
          <Pitfall title="Ignorer l'ABI">
            Sur MCU, qui passe quoi dans quel registre ? Si tu ne le décides pas, tu auras des bugs aléatoires.
          </Pitfall>
          <Pitfall title="Réinventer LLVM">
            Tu peux écrire ton allocateur de registres... dans 3 ans. Pas maintenant.
          </Pitfall>
        </div>
      </section>

      {/* Méthodologie */}
      <section className="space-y-3">
        <SectionHeader title="Méthode pour avancer vite et durablement" />
        <Card className="p-5 bg-card/60 space-y-3">
          <ol className="space-y-2 text-sm">
            {[
              "Définis un programme cible (ex: blink LED) et compile-le dès le sprint 1, même avec un compilateur incomplet.",
              "Écris d'abord l'IR à la main pour ce programme — ça révèle les opcodes nécessaires.",
              "Implémente le parser pour le sous-ensemble de syntaxe nécessaire à ce programme.",
              "Implémente le lowering AST → IR. Vérifie en imprimant l'IR.",
              "Branche LLVM. Compile. Lis le .ll. Compare au tien.",
              "Étends petit par petit : un nouveau programme cible → nouvelle feature minimale.",
              "Refactorise quand tu as 3 cas qui se ressemblent — pas avant.",
            ].map((s, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="font-mono text-[10px] text-primary mt-1 size-5 rounded border border-primary/40 grid place-items-center shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-foreground/90 leading-relaxed">{s}</span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      {/* Mini squelette C++ */}
      <section className="space-y-3" id="cpp">
        <SectionHeader title="Squelette de projet C++" subtitle="point de départ minimaliste" />
        <CodeBlock
          title="layout suggéré"
          language="text"
          code={`mcuscript/
├── CMakeLists.txt
├── DESIGN.md           ; tes choix de langage et d'IR
├── include/
│   ├── frontend/Lexer.h
│   ├── frontend/Parser.h
│   ├── frontend/AST.h
│   ├── ir/Module.h
│   ├── ir/Builder.h
│   ├── ir/Instruction.h
│   ├── passes/ConstFold.h
│   └── backend/LLVMEmitter.h
├── src/
│   ├── main.cpp        ; CLI : mcuc fichier.mcu -o sortie.ll
│   ├── frontend/
│   ├── ir/
│   ├── passes/
│   └── backend/llvm/
└── tests/
    ├── parse/
    ├── ir/             ; .mcu + .ir attendus
    └── codegen/        ; .mcu + .ll attendus`}
        />
        <CodeBlock
          title="cœur de l'IRBuilder"
          language="text"
          code={`// ir/Builder.h — squelette
class Builder {
public:
  explicit Builder(BasicBlock* bb) : bb_(bb) {}
  Value* createIAdd(Value* a, Value* b);
  Value* createICmp(Cmp pred, Value* a, Value* b);
  void   createBr(BasicBlock* dst);
  void   createBrIf(Value* c, BasicBlock* t, BasicBlock* f);
  Value* createCall(Function* f, std::vector<Value*> args);
  Value* createAlloca(Type* t);
  Value* createLoad(Value* addr);
  void   createStore(Value* v, Value* addr);
  void   createRet(Value* v);
private:
  BasicBlock* bb_;
};`}
        />
      </section>

      {/* Microcontrôleurs */}
      <section className="space-y-3">
        <SectionHeader
          title="Spécificités microcontrôleurs"
          subtitle="ce que ton langage doit prévoir nativement"
        />
        <div className="grid md:grid-cols-2 gap-3">
          <Card className="p-4 bg-card/60 space-y-2">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-primary" />
              <h3 className="font-medium">Registres mappés en mémoire</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sur ARM/AVR, GPIO, UART, etc. sont à des adresses fixes.
              Ton langage doit exposer un type <code className="text-accent font-mono">volatile ptr</code> et garantir
              que les load/store ne sont pas optimisés out.
            </p>
            <CodeBlock
              language="text"
              code={`// idée : déclaration symbolique
@volatile let GPIOA_ODR: ptr<u32> = 0x40020014

fn led_on() {
    *GPIOA_ODR = *GPIOA_ODR | (1 << 5)
}`}
            />
          </Card>
          <Card className="p-4 bg-card/60 space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-accent" />
              <h3 className="font-medium">Interruptions natives</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Permets d&apos;écrire un handler comme une fonction normale, et place-le automatiquement dans le vecteur
              via une annotation.
            </p>
            <CodeBlock
              language="text"
              code={`@irq("TIM2")
fn on_tim2() {
    // toggle LED périodique
    *GPIOA_ODR = *GPIOA_ODR ^ (1 << 5)
    // clear flag matériel
    *TIM2_SR = 0
}`}
            />
          </Card>
        </div>
      </section>
    </div>
  )
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="pb-1 border-b border-border">
      <h2 className="font-mono text-sm uppercase tracking-wider">{title}</h2>
      {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
    </div>
  )
}

function Principle({
  icon: Icon, title, text,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  text: string
}) {
  return (
    <Card className="p-4 bg-card/60 space-y-2">
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-primary" />
        <h3 className="font-medium">{title}</h3>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
    </Card>
  )
}

function Pitfall({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-4 bg-destructive/5 border-destructive/30 space-y-2">
      <div className="flex items-center gap-2">
        <AlertTriangle className="size-4 text-destructive" />
        <h3 className="font-medium">{title}</h3>
      </div>
      <p className="text-sm text-foreground/90 leading-relaxed">{children}</p>
    </Card>
  )
}
