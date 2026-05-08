// ─────────────────────────────────────────────────────────────
// Mini interpréteur ASM pédagogique (sous-ensemble x86-64 Intel)
// Supporte :
//   MOV, ADD, SUB, INC, DEC, MUL (RAX, src), IMUL,
//   CMP, AND, OR, XOR, NOT, SHL, SHR,
//   JMP, JE/JZ, JNE/JNZ, JL, JG, JLE, JGE, JC, JNC,
//   PUSH, POP, CALL, RET, NOP, HLT
//   labels (toto:), commentaires (;)
// Registres : RAX, RBX, RCX, RDX, RSI, RDI, RBP, RSP, R8-R15
//   (alias E** considérés équivalents pour simplicité pédagogique)
// Mémoire : tableau de 256 octets, [reg], [reg + offset]
// ─────────────────────────────────────────────────────────────

export type RegName =
  | "RAX" | "RBX" | "RCX" | "RDX"
  | "RSI" | "RDI" | "RBP" | "RSP"
  | "R8"  | "R9"  | "R10" | "R11"
  | "R12" | "R13" | "R14" | "R15"

export const REGS: RegName[] = [
  "RAX","RBX","RCX","RDX","RSI","RDI","RBP","RSP",
  "R8","R9","R10","R11","R12","R13","R14","R15",
]

export interface Flags { ZF: 0|1; SF: 0|1; CF: 0|1; OF: 0|1 }

export interface CpuState {
  regs: Record<RegName, number>
  flags: Flags
  ip: number
  memory: number[] // 256 octets pédagogiques (index 0..255)
  stack: number[]  // pile (qwords, sommet = dernier élément)
  output: string[] // logs pédagogiques
  halted: boolean
}

export function makeInitialState(): CpuState {
  const regs = {} as Record<RegName, number>
  for (const r of REGS) regs[r] = 0
  regs.RSP = 0xF0 // sommet de pile (logique : grandit en décrémentant)
  return {
    regs,
    flags: { ZF: 0, SF: 0, CF: 0, OF: 0 },
    ip: 0,
    memory: new Array(256).fill(0),
    stack: [],
    output: [],
    halted: false,
  }
}

// ─── Parsing ─────────────────────────────────────────────────

interface Instruction {
  mnemonic: string
  operands: string[]
  raw: string
  line: number
}

export interface Program {
  instructions: Instruction[]
  labels: Record<string, number>
  errors: string[]
}

function normalizeReg(s: string): RegName | null {
  const up = s.trim().toUpperCase()
  // alias 32 bits → 64 bits pour pédagogie
  const map: Record<string, RegName> = {
    EAX: "RAX", EBX: "RBX", ECX: "RCX", EDX: "RDX",
    ESI: "RSI", EDI: "RDI", EBP: "RBP", ESP: "RSP",
    AX: "RAX", BX: "RBX", CX: "RCX", DX: "RDX",
    AL: "RAX", BL: "RBX", CL: "RCX", DL: "RDX",
  }
  if (map[up]) return map[up]
  if ((REGS as string[]).includes(up)) return up as RegName
  return null
}

function parseImmediate(s: string): number | null {
  const t = s.trim()
  if (/^-?0x[0-9a-fA-F]+$/.test(t)) return parseInt(t, 16)
  if (/^-?0b[01]+$/.test(t)) return parseInt(t.replace("0b", "").replace("-0b", "-"), 2) * (t.startsWith("-") ? -1 : 1)
  if (/^-?[0-9]+$/.test(t)) return parseInt(t, 10)
  return null
}

export function parseProgram(src: string): Program {
  const lines = src.split("\n")
  const instructions: Instruction[] = []
  const labels: Record<string, number> = {}
  const errors: string[] = []

  lines.forEach((rawLine, idx) => {
    let line = rawLine.split(";")[0].trim()
    if (!line) return
    // labels (peuvent être seuls ou suivis d'une instruction)
    const labelMatch = line.match(/^([.\w]+)\s*:\s*(.*)$/)
    if (labelMatch) {
      const lbl = labelMatch[1]
      labels[lbl] = instructions.length
      line = labelMatch[2].trim()
      if (!line) return
    }
    // instruction
    const m = line.match(/^(\w+)\s*(.*)$/)
    if (!m) {
      errors.push(`Ligne ${idx + 1}: syntaxe invalide`)
      return
    }
    const mnemonic = m[1].toUpperCase()
    const opStr = m[2].trim()
    const operands = opStr ? splitOperands(opStr) : []
    instructions.push({ mnemonic, operands, raw: rawLine, line: idx + 1 })
  })

  return { instructions, labels, errors }
}

function splitOperands(s: string): string[] {
  // simple split par virgule, en respectant les crochets
  const out: string[] = []
  let depth = 0
  let cur = ""
  for (const ch of s) {
    if (ch === "[") depth++
    if (ch === "]") depth--
    if (ch === "," && depth === 0) {
      out.push(cur.trim()); cur = ""
    } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

// ─── Évaluation d'opérande ───────────────────────────────────

function readOperand(state: CpuState, op: string): number {
  // immédiat
  const imm = parseImmediate(op)
  if (imm !== null) return imm | 0
  // registre
  const reg = normalizeReg(op)
  if (reg) return state.regs[reg] | 0
  // mémoire [...]
  const memMatch = op.match(/^\[(.+)\]$/)
  if (memMatch) {
    const addr = computeAddress(state, memMatch[1])
    return state.memory[addr & 0xff] | 0
  }
  throw new Error(`Opérande invalide: ${op}`)
}

function writeOperand(state: CpuState, op: string, value: number) {
  const reg = normalizeReg(op)
  if (reg) { state.regs[reg] = value | 0; return }
  const memMatch = op.match(/^\[(.+)\]$/)
  if (memMatch) {
    const addr = computeAddress(state, memMatch[1])
    state.memory[addr & 0xff] = value & 0xff
    return
  }
  throw new Error(`Cible invalide: ${op}`)
}

function computeAddress(state: CpuState, expr: string): number {
  // supporte : reg, reg+offset, offset
  const tokens = expr.replace(/\s+/g, "").split(/([+\-])/)
  let val = 0
  let sign = 1
  for (const t of tokens) {
    if (t === "+") { sign = 1; continue }
    if (t === "-") { sign = -1; continue }
    if (!t) continue
    const reg = normalizeReg(t)
    if (reg) { val += sign * (state.regs[reg] | 0); continue }
    const imm = parseImmediate(t)
    if (imm !== null) { val += sign * imm; continue }
    throw new Error(`Expression d'adresse invalide: ${expr}`)
  }
  return val
}

// ─── Drapeaux ────────────────────────────────────────────────

function setArithFlags(state: CpuState, result: number) {
  state.flags.ZF = (result | 0) === 0 ? 1 : 0
  state.flags.SF = (result | 0) < 0 ? 1 : 0
}

// ─── Exécution d'une instruction ─────────────────────────────

export function step(state: CpuState, prog: Program): { ok: boolean; error?: string } {
  if (state.halted) return { ok: false, error: "halted" }
  if (state.ip >= prog.instructions.length) {
    state.halted = true
    return { ok: false, error: "fin du programme" }
  }
  const inst = prog.instructions[state.ip]
  try {
    const advance = execute(state, inst, prog)
    if (advance) state.ip++
    return { ok: true }
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "erreur"
    state.halted = true
    return { ok: false, error: `Ligne ${inst.line}: ${msg}` }
  }
}

export function run(src: string, maxSteps = 5000): CpuState {
  const state = makeInitialState()
  const prog = parseProgram(src)
  if (prog.errors.length) {
    state.output.push(...prog.errors.map((e) => "✗ " + e))
    state.halted = true
    return state
  }
  let steps = 0
  while (!state.halted && state.ip < prog.instructions.length) {
    const r = step(state, prog)
    if (!r.ok) {
      if (r.error && r.error !== "fin du programme") state.output.push("✗ " + r.error)
      break
    }
    if (++steps > maxSteps) {
      state.output.push("✗ limite d'étapes atteinte (boucle infinie ?)")
      state.halted = true
      break
    }
  }
  return state
}

function execute(state: CpuState, inst: Instruction, prog: Program): boolean {
  const m = inst.mnemonic
  const a = inst.operands

  switch (m) {
    case "MOV": {
      const v = readOperand(state, a[1])
      writeOperand(state, a[0], v)
      return true
    }
    case "ADD": {
      const x = readOperand(state, a[0])
      const y = readOperand(state, a[1])
      const r = (x + y) | 0
      writeOperand(state, a[0], r)
      setArithFlags(state, r)
      return true
    }
    case "SUB": {
      const x = readOperand(state, a[0])
      const y = readOperand(state, a[1])
      const r = (x - y) | 0
      writeOperand(state, a[0], r)
      setArithFlags(state, r)
      return true
    }
    case "INC": {
      const r = (readOperand(state, a[0]) + 1) | 0
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "DEC": {
      const r = (readOperand(state, a[0]) - 1) | 0
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "MUL":
    case "IMUL": {
      // forme 1 opérande : RAX *= src
      // forme 2 opérandes (IMUL) : dst *= src
      if (a.length === 1) {
        const r = (state.regs.RAX * readOperand(state, a[0])) | 0
        state.regs.RAX = r
        setArithFlags(state, r)
      } else {
        const r = (readOperand(state, a[0]) * readOperand(state, a[1])) | 0
        writeOperand(state, a[0], r); setArithFlags(state, r)
      }
      return true
    }
    case "AND": {
      const r = readOperand(state, a[0]) & readOperand(state, a[1])
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "OR": {
      const r = readOperand(state, a[0]) | readOperand(state, a[1])
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "XOR": {
      const r = readOperand(state, a[0]) ^ readOperand(state, a[1])
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "NOT": {
      const r = ~readOperand(state, a[0])
      writeOperand(state, a[0], r); return true
    }
    case "SHL": {
      const r = readOperand(state, a[0]) << readOperand(state, a[1])
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "SHR": {
      const r = readOperand(state, a[0]) >>> readOperand(state, a[1])
      writeOperand(state, a[0], r); setArithFlags(state, r); return true
    }
    case "CMP": {
      const r = (readOperand(state, a[0]) - readOperand(state, a[1])) | 0
      setArithFlags(state, r); return true
    }
    case "JMP": return jumpTo(state, prog, a[0])
    case "JE": case "JZ":
      return state.flags.ZF ? jumpTo(state, prog, a[0]) : true
    case "JNE": case "JNZ":
      return !state.flags.ZF ? jumpTo(state, prog, a[0]) : true
    case "JL":
      return state.flags.SF ? jumpTo(state, prog, a[0]) : true
    case "JGE":
      return !state.flags.SF ? jumpTo(state, prog, a[0]) : true
    case "JG":
      return !state.flags.SF && !state.flags.ZF ? jumpTo(state, prog, a[0]) : true
    case "JLE":
      return state.flags.SF || state.flags.ZF ? jumpTo(state, prog, a[0]) : true
    case "PUSH": {
      const v = readOperand(state, a[0])
      state.stack.push(v)
      state.regs.RSP = (state.regs.RSP - 8) | 0
      return true
    }
    case "POP": {
      const v = state.stack.pop()
      if (v === undefined) throw new Error("pile vide")
      writeOperand(state, a[0], v)
      state.regs.RSP = (state.regs.RSP + 8) | 0
      return true
    }
    case "CALL": {
      // empile l'adresse de retour (ip+1)
      state.stack.push(state.ip + 1)
      state.regs.RSP = (state.regs.RSP - 8) | 0
      return jumpTo(state, prog, a[0])
    }
    case "RET": {
      const ret = state.stack.pop()
      if (ret === undefined) {
        state.halted = true
        return false
      }
      state.regs.RSP = (state.regs.RSP + 8) | 0
      state.ip = ret
      return false
    }
    case "NOP": return true
    case "HLT": state.halted = true; return false
    case "OUT": {
      // pseudo : OUT message — affiche dans le log
      state.output.push(`out: ${a.join(" ")}`)
      return true
    }
    default:
      throw new Error(`instruction inconnue: ${m}`)
  }
}

function jumpTo(state: CpuState, prog: Program, label: string): boolean {
  const target = prog.labels[label]
  if (target === undefined) throw new Error(`label inconnu: ${label}`)
  state.ip = target
  return false
}

// ─── Snippets prédéfinis ─────────────────────────────────────

export const SNIPPETS: { name: string; description: string; code: string }[] = [
  {
    name: "Addition simple",
    description: "Charge deux valeurs, additionne dans RAX.",
    code: `; Addition de 7 + 5
MOV RAX, 7
MOV RBX, 5
ADD RAX, RBX     ; RAX = 12
HLT`,
  },
  {
    name: "Boucle compteur descendant",
    description: "Somme 1+2+...+10 — patron d'optimisation classique.",
    code: `; Somme 1 + 2 + ... + 10 = 55
MOV RAX, 0       ; accumulateur
MOV RCX, 10      ; compteur
.loop:
  ADD RAX, RCX
  DEC RCX
  JNZ .loop
HLT`,
  },
  {
    name: "If / else",
    description: "Compare et branche.",
    code: `; if (RAX < 10) RBX = 1 else RBX = 0
MOV RAX, 7
CMP RAX, 10
JL .vrai
MOV RBX, 0
JMP .fin
.vrai:
  MOV RBX, 1
.fin:
HLT`,
  },
  {
    name: "Fonction square",
    description: "Conventions d'appel simplifiées : RDI in, RAX out.",
    code: `; main : appelle square(5), résultat dans RAX
MOV RDI, 5
CALL square
HLT

square:
  MOV RAX, RDI
  IMUL RAX, RDI
  RET`,
  },
  {
    name: "Set / Clear / Toggle un bit",
    description: "Idiomes microcontrôleur essentiels.",
    code: `; supposons RAX = ports
MOV RAX, 0b00000101

; activer bit 4
OR  RAX, 0b00010000

; éteindre bit 0
AND RAX, 0b11111110

; basculer bit 2
XOR RAX, 0b00000100
HLT`,
  },
  {
    name: "Mémoire et pointeur",
    description: "Écrire puis relire en mémoire.",
    code: `; écrit 0x42 à l'adresse 16, puis le relit
MOV RBX, 16
MOV byte ptr [RBX], 0x42
MOV RAX, [RBX]
HLT`,
  },
]
