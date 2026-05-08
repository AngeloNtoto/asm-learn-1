"use client"

import * as React from "react"
import { Search, BookMarked } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

interface Term {
  term: string
  category: "ASM" | "Architecture" | "Mémoire" | "IR/LLVM" | "Compilateur" | "MCU"
  short: string
  deep: string
}

const TERMS: Term[] = [
  { term: "Registre", category: "ASM", short: "Mini-mémoire ultra-rapide intégrée au processeur.", deep: "Les registres (RAX, RBX...) sont les variables physiques du CPU. Les opérations ASM passent presque toujours par eux. Sur x86-64, on en a 16 généraux." },
  { term: "Drapeau (flag)", category: "ASM", short: "Bit positionné par les instructions arithmétiques/comparaisons.", deep: "ZF (zero), SF (sign), CF (carry), OF (overflow). CMP positionne ces drapeaux comme une soustraction sans écrire le résultat. Les Jcc lisent ces drapeaux pour décider de sauter." },
  { term: "Pile (stack)", category: "Mémoire", short: "Zone mémoire LIFO pour variables locales et adresses de retour.", deep: "RSP pointe le sommet. PUSH décrémente RSP et écrit. POP lit et incrémente. Sur x86-64, la pile descend (adresses qui décroissent)." },
  { term: "Pointeur", category: "Mémoire", short: "Adresse mémoire stockée dans un registre ou en mémoire.", deep: "[RAX] signifie 'la valeur en mémoire à l'adresse contenue dans RAX'. Confondre une valeur et son adresse est l'erreur classique." },
  { term: "Convention d'appel", category: "ASM", short: "Règle qui dit qui passe quoi via quel registre/pile.", deep: "System V x86-64 : RDI, RSI, RDX, RCX, R8, R9 pour les 6 premiers args. Retour dans RAX. Ton langage doit choisir une convention claire et la documenter." },
  { term: "Saut conditionnel (Jcc)", category: "ASM", short: "Instruction qui modifie IP si une condition est vraie.", deep: "JE/JZ saute si ZF=1, JNE/JNZ si ZF=0, JL si SF≠OF (signed less than), etc. Toujours précédé d'un CMP ou TEST." },
  { term: "CMP", category: "ASM", short: "Soustrait sans stocker, positionne les drapeaux.", deep: "CMP a, b équivaut à 'a - b' mais ne change que les flags. À utiliser AVANT un Jcc." },
  { term: "TEST", category: "ASM", short: "AND logique sans stocker, positionne ZF/SF.", deep: "TEST RAX, RAX permet de tester si RAX est zéro plus rapidement que CMP RAX, 0 (encodage plus court)." },
  { term: "Mot (word, dword, qword)", category: "Architecture", short: "Tailles de données : word=16, dword=32, qword=64 bits.", deep: "byte=8 bits, word=16, dword=32, qword=64. ASM 'MOV byte ptr [RAX], 1' précise la taille mémoire à toucher." },
  { term: "Endianness", category: "Architecture", short: "Ordre des octets en mémoire (little vs big endian).", deep: "x86 et ARM (par défaut) sont little-endian : l'octet de poids faible est à l'adresse la plus basse. Important quand tu lis un buffer brut." },
  { term: "ABI", category: "Compilateur", short: "Application Binary Interface : les règles de bas niveau.", deep: "Convention d'appel + alignement + format des structs + conventions sur les exceptions. Indispensable pour interopérer avec du C." },
  { term: "IR", category: "IR/LLVM", short: "Représentation Intermédiaire entre source et machine.", deep: "Le pivot du compilateur. Plus simple que le langage source (sucres syntaxiques retirés), plus haut niveau que l'ASM (pas de registres physiques, types préservés)." },
  { term: "SSA", category: "IR/LLVM", short: "Static Single Assignment : chaque variable IR n'est assignée qu'une fois.", deep: "Forme privilégiée par LLVM. Simplifie énormément l'analyse et l'optimisation. Implique l'usage de fonctions phi pour les jonctions de blocs." },
  { term: "Basic Block", category: "IR/LLVM", short: "Bloc d'instructions sans saut interne.", deep: "Une suite d'instructions où l'on entre uniquement par le début et l'on sort par la fin (saut, ret). C'est l'unité de base du contrôle de flux dans un IR." },
  { term: "phi", category: "IR/LLVM", short: "Instruction SSA qui fusionne des valeurs venues de plusieurs blocs.", deep: "Quand un bloc a plusieurs prédécesseurs, phi choisit la valeur selon le bloc d'origine. Ne consomme pas de cycle réel : c'est une fiction de l'IR SSA." },
  { term: "alloca", category: "IR/LLVM", short: "Allocation d'une variable locale sur la pile.", deep: "Renvoie un pointeur vers un emplacement réservé sur la stack frame. Plus simple que de gérer SSA dès le départ : utilise alloca + load/store, puis applique mem2reg." },
  { term: "LLVM IR", category: "IR/LLVM", short: "Le langage intermédiaire de LLVM.", deep: "Texte ou bitcode. Bien typé, SSA, indépendant de la cible. Tu y génères depuis ton IR personnel avec llvm::IRBuilder." },
  { term: "Lowering", category: "Compilateur", short: "Traduction d'une représentation vers une plus 'basse'.", deep: "AST → IR, IR → LLVM IR, LLVM IR → ASM. Chaque lowering perd de l'abstraction et gagne du détail machine." },
  { term: "Pass", category: "Compilateur", short: "Étape de transformation/analyse sur l'IR.", deep: "Constant folding, DCE (dead code elimination), inlining... Une pass lit/modifie l'IR. LLVM en propose des centaines, mais tes propres passes valent souvent mieux pour ton domaine." },
  { term: "Volatile", category: "MCU", short: "Empêche le compilateur d'optimiser les accès mémoire.", deep: "Crucial pour les registres matériels mappés. Sans volatile, le compilateur peut supprimer ou déplacer des reads/writes essentiels." },
  { term: "GPIO", category: "MCU", short: "General Purpose Input/Output : broches pilotables.", deep: "Tu allumes une LED en écrivant 1 dans un bit d'un registre OD/ODR. C'est le 'hello world' de l'embarqué." },
  { term: "Vecteur d'interruptions", category: "MCU", short: "Table des handlers pour chaque source d'interruption.", deep: "À l'adresse de base de la flash. Le CPU saute automatiquement au handler quand un événement matériel se produit." },
  { term: "Linker script", category: "MCU", short: "Description des sections mémoire (flash, RAM) et de leur placement.", deep: "Sur MCU, tu décris où va le code (.text en flash), les données (.data, .bss en RAM), et le vecteur. Sans lui, le binaire ne boote pas." },
  { term: "Endianness", category: "Architecture", short: "Voir plus haut.", deep: "Doublon — ne pas afficher." },
]

const CATEGORIES = ["Tous", "ASM", "Architecture", "Mémoire", "IR/LLVM", "Compilateur", "MCU"] as const

export default function GlossaryPage() {
  const [q, setQ] = React.useState("")
  const [cat, setCat] = React.useState<typeof CATEGORIES[number]>("Tous")

  // dédup
  const unique = React.useMemo(() => {
    const seen = new Set<string>()
    return TERMS.filter((t) => {
      const k = t.term.toLowerCase() + "::" + t.category
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  }, [])

  const filtered = unique.filter((t) => {
    if (cat !== "Tous" && t.category !== cat) return false
    if (q) {
      const ql = q.toLowerCase()
      if (!(t.term.toLowerCase().includes(ql) || t.short.toLowerCase().includes(ql) || t.deep.toLowerCase().includes(ql))) {
        return false
      }
    }
    return true
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="space-y-2">
        <div className="flex items-center gap-2">
          <BookMarked className="size-5 text-primary" />
          <h1 className="text-2xl font-semibold tracking-tight">Glossaire</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Le vocabulaire indispensable, classé par domaine. Une définition courte pour aller vite, une définition profonde pour vraiment comprendre.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3 sticky top-16 z-10 bg-background/80 backdrop-blur py-3 border-b border-border">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="rechercher un terme..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9 font-mono"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-mono transition-colors ${
                cat === c
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border bg-card hover:bg-muted"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center text-muted-foreground py-10">Aucun terme trouvé.</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map((t) => (
            <Card key={t.term + t.category} className="p-4 bg-card/60 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-mono text-base font-semibold text-foreground">{t.term}</h3>
                <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                  {t.category}
                </Badge>
              </div>
              <p className="text-sm text-foreground/90 italic">{t.short}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{t.deep}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
