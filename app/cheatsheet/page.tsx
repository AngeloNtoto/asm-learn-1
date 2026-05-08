"use client"

import { Search, ScrollText } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CodeBlock } from "@/components/code-block"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

interface Row { mnemonic: string; usage: string; effect: string; flags: string }

const ARITH: Row[] = [
  { mnemonic: "MOV dst, src", usage: "MOV RAX, 5", effect: "dst = src (registre, immédiat, mémoire)", flags: "—" },
  { mnemonic: "ADD dst, src", usage: "ADD RAX, RBX", effect: "dst += src", flags: "ZF SF CF OF" },
  { mnemonic: "SUB dst, src", usage: "SUB RAX, 1", effect: "dst -= src", flags: "ZF SF CF OF" },
  { mnemonic: "INC dst", usage: "INC RCX", effect: "dst++", flags: "ZF SF OF" },
  { mnemonic: "DEC dst", usage: "DEC RCX", effect: "dst--", flags: "ZF SF OF" },
  { mnemonic: "IMUL dst, src", usage: "IMUL RAX, RBX", effect: "dst *= src (signé)", flags: "CF OF" },
  { mnemonic: "NEG dst", usage: "NEG RAX", effect: "dst = -dst", flags: "ZF SF CF OF" },
]

const LOGIC: Row[] = [
  { mnemonic: "AND dst, src", usage: "AND RAX, 0xF", effect: "ET bit-à-bit (masquer)", flags: "ZF SF (CF=0)" },
  { mnemonic: "OR  dst, src", usage: "OR RAX, 1<<3", effect: "OU bit-à-bit (set bit)", flags: "ZF SF (CF=0)" },
  { mnemonic: "XOR dst, src", usage: "XOR RAX, RAX", effect: "OU exclusif (toggle / clear)", flags: "ZF SF (CF=0)" },
  { mnemonic: "NOT dst", usage: "NOT RAX", effect: "complément à 1", flags: "—" },
  { mnemonic: "SHL dst, n", usage: "SHL RAX, 2", effect: "décalage logique gauche (×2ⁿ)", flags: "CF" },
  { mnemonic: "SHR dst, n", usage: "SHR RAX, 1", effect: "décalage logique droit (÷2ⁿ unsigned)", flags: "CF" },
  { mnemonic: "TEST a, b", usage: "TEST RAX, RAX", effect: "AND sans stocker — positionne flags", flags: "ZF SF" },
  { mnemonic: "CMP a, b", usage: "CMP RAX, 10", effect: "soustrait sans stocker — positionne flags", flags: "ZF SF CF OF" },
]

const FLOW: Row[] = [
  { mnemonic: "JMP label", usage: "JMP .end", effect: "saut inconditionnel", flags: "—" },
  { mnemonic: "JE / JZ", usage: "JE .equal", effect: "saute si ZF=1 (égal / zéro)", flags: "—" },
  { mnemonic: "JNE / JNZ", usage: "JNZ .loop", effect: "saute si ZF=0", flags: "—" },
  { mnemonic: "JL / JG", usage: "JL .less", effect: "signé : <  ou  >", flags: "lit SF/OF/ZF" },
  { mnemonic: "JLE / JGE", usage: "JGE .ok", effect: "signé : ≤  ou  ≥", flags: "—" },
  { mnemonic: "JC / JNC", usage: "JC .carry", effect: "saute si CF=1 ou =0", flags: "—" },
  { mnemonic: "CALL label", usage: "CALL square", effect: "empile retour, saute (appel de fonction)", flags: "—" },
  { mnemonic: "RET", usage: "RET", effect: "dépile et saute (retour)", flags: "—" },
  { mnemonic: "PUSH src", usage: "PUSH RBP", effect: "empile (RSP -= 8)", flags: "—" },
  { mnemonic: "POP dst", usage: "POP RBP", effect: "dépile (RSP += 8)", flags: "—" },
]

const CC: { reg: string; role: string }[] = [
  { reg: "RDI", role: "1er argument (System V)" },
  { reg: "RSI", role: "2e argument" },
  { reg: "RDX", role: "3e argument" },
  { reg: "RCX", role: "4e argument" },
  { reg: "R8 ", role: "5e argument" },
  { reg: "R9 ", role: "6e argument" },
  { reg: "RAX", role: "valeur de retour" },
  { reg: "RBP/RBX/R12-R15", role: "callee-saved (à préserver)" },
  { reg: "RAX/RCX/RDX/RSI/RDI/R8-R11", role: "caller-saved (peut être écrasés)" },
]

export default function CheatSheetPage() {
  return (
    <div className="space-y-6 max-w-5xl">
      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <ScrollText className="size-5 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">Cheat sheet ASM</h1>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Mémo dense des instructions, conventions et idiomes les plus utiles. Imprime-la, garde-la ouverte
          pendant le laboratoire.
        </p>
      </header>

      <Tabs defaultValue="arith" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto justify-start">
          <TabsTrigger value="arith" className="font-mono text-xs">arithmétique</TabsTrigger>
          <TabsTrigger value="logic" className="font-mono text-xs">logique / bits</TabsTrigger>
          <TabsTrigger value="flow" className="font-mono text-xs">contrôle de flux</TabsTrigger>
          <TabsTrigger value="cc" className="font-mono text-xs">convention d&apos;appel</TabsTrigger>
          <TabsTrigger value="idioms" className="font-mono text-xs">idiomes</TabsTrigger>
        </TabsList>

        <TabsContent value="arith"><InstructionTable rows={ARITH} /></TabsContent>
        <TabsContent value="logic"><InstructionTable rows={LOGIC} /></TabsContent>
        <TabsContent value="flow"><InstructionTable rows={FLOW} /></TabsContent>

        <TabsContent value="cc">
          <Card className="p-4 bg-card/60">
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-3">
              System V x86-64 (Linux/macOS)
            </div>
            <div className="space-y-1">
              {CC.map((r) => (
                <div key={r.reg} className="grid grid-cols-[120px_1fr] gap-3 font-mono text-sm py-1.5 border-b border-border/50 last:border-0">
                  <span className="text-accent">{r.reg.trim()}</span>
                  <span className="text-foreground/90">{r.role}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
              <span className="text-accent">À retenir : </span>
              ce sont des choix de la <em>plateforme</em>, pas du processeur. Ton langage McuScript devra définir
              SA propre convention (et la documenter dans DESIGN.md).
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="idioms" className="space-y-3">
          <IdiomCard title="Mettre un registre à 0">
            <CodeBlock code={`XOR RAX, RAX   ; plus court que MOV RAX, 0`} />
          </IdiomCard>
          <IdiomCard title="Tester si zéro">
            <CodeBlock code={`TEST RAX, RAX
JZ .est_zero    ; saute si RAX == 0`} />
          </IdiomCard>
          <IdiomCard title="Activer un bit (set)">
            <CodeBlock code={`OR RAX, 1 << 3   ; positionne le bit 3`} />
          </IdiomCard>
          <IdiomCard title="Éteindre un bit (clear)">
            <CodeBlock code={`AND RAX, NOT (1 << 3)   ; pseudo
; en pratique : précalculer le masque
MOV RBX, 0xFFFFFFFFFFFFFFF7
AND RAX, RBX`} />
          </IdiomCard>
          <IdiomCard title="Basculer un bit (toggle)">
            <CodeBlock code={`XOR RAX, 1 << 3   ; flip le bit 3`} />
          </IdiomCard>
          <IdiomCard title="Multiplier par 2ⁿ (rapide)">
            <CodeBlock code={`SHL RAX, 3   ; RAX *= 8`} />
          </IdiomCard>
          <IdiomCard title="Boucle compteur descendant (idiomatique)">
            <CodeBlock code={`MOV RCX, 10
.loop:
  ; ... corps ...
  DEC RCX
  JNZ .loop`} />
          </IdiomCard>
          <IdiomCard title="Prologue / épilogue de fonction">
            <CodeBlock code={`fonction:
  PUSH RBP
  MOV  RBP, RSP
  SUB  RSP, 32      ; espace pour locales
  ; ... corps ...
  MOV  RSP, RBP
  POP  RBP
  RET`} />
          </IdiomCard>
        </TabsContent>
      </Tabs>

      <Card className="p-4 bg-accent/5 border-accent/30">
        <div className="flex items-start gap-3">
          <Search className="size-4 text-accent shrink-0 mt-1" />
          <div className="text-sm leading-relaxed">
            <span className="font-semibold text-accent">Méthode pro : </span>
            quand tu lis du code généré par GCC ou Clang, ouvre cette cheat sheet à côté.
            Au bout de quelques heures, tu n&apos;en auras plus besoin — c&apos;est le but.
          </div>
        </div>
      </Card>
    </div>
  )
}

function InstructionTable({ rows }: { rows: Row[] }) {
  return (
    <Card className="p-0 bg-card/60 overflow-hidden">
      <div className="grid grid-cols-[180px_minmax(0,1.4fr)_minmax(0,1.6fr)_120px] gap-2 px-4 py-2 border-b border-border bg-muted/20 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        <span>mnémonique</span>
        <span>usage</span>
        <span>effet</span>
        <span className="text-right">flags</span>
      </div>
      <div className="divide-y divide-border/60">
        {rows.map((r) => (
          <div key={r.mnemonic} className="grid grid-cols-[180px_minmax(0,1.4fr)_minmax(0,1.6fr)_120px] gap-2 px-4 py-2.5 items-center text-sm">
            <span className="font-mono text-primary text-xs">{r.mnemonic}</span>
            <span className="font-mono text-xs text-foreground/90">{r.usage}</span>
            <span className="text-xs text-muted-foreground">{r.effect}</span>
            <span className="font-mono text-[10px] text-accent text-right">{r.flags}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}

function IdiomCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-4 bg-card/60 space-y-2">
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="font-mono text-[10px]">idiome</Badge>
        <h3 className="font-medium">{title}</h3>
      </div>
      {children}
    </Card>
  )
}
