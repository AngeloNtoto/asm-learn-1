"use client"

import * as React from "react"
import { Copy, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface CodeBlockProps {
  code: string
  language?: string
  title?: string
  className?: string
  showLineNumbers?: boolean
}

// Tokenizer simple ASM/pseudo — pas un vrai parser, juste pour la couleur.
function highlightAsm(line: string) {
  // commentaires en premier
  const commentIdx = line.indexOf(";")
  let codePart = line
  let comment: string | null = null
  if (commentIdx >= 0) {
    codePart = line.slice(0, commentIdx)
    comment = line.slice(commentIdx)
  }

  const tokens: { text: string; cls: string }[] = []
  // découpe en conservant espaces et ponctuation
  const parts = codePart.split(/(\s+|[,\[\]:])/g)
  for (const p of parts) {
    if (!p) continue
    const u = p.trim().toUpperCase()
    if (/^(MOV|ADD|SUB|INC|DEC|MUL|IMUL|DIV|CMP|TEST|AND|OR|XOR|NOT|SHL|SHR|JMP|JE|JNE|JZ|JNZ|JL|JG|JLE|JGE|JC|JNC|PUSH|POP|CALL|RET|NOP|HLT|LEA|OUT)$/.test(u)) {
      tokens.push({ text: p, cls: "text-primary font-semibold" })
    } else if (/^(RAX|RBX|RCX|RDX|RSI|RDI|RBP|RSP|R8|R9|R10|R11|R12|R13|R14|R15|EAX|EBX|ECX|EDX|AX|BX|CX|DX|AL|BL|CL|DL)$/.test(u)) {
      tokens.push({ text: p, cls: "text-accent" })
    } else if (/^(0x[0-9a-f]+|0b[01]+|-?\d+)$/i.test(p.trim())) {
      tokens.push({ text: p, cls: "text-chart-3" })
    } else if (/^[a-zA-Z_.][\w.]*:$/.test(p.trim())) {
      tokens.push({ text: p, cls: "text-accent/80 italic" })
    } else if (/^(byte|word|dword|qword|ptr)$/i.test(u)) {
      tokens.push({ text: p, cls: "text-muted-foreground italic" })
    } else {
      tokens.push({ text: p, cls: "text-foreground" })
    }
  }
  return { tokens, comment }
}

export function CodeBlock({
  code,
  language = "asm",
  title,
  className,
  showLineNumbers = true,
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const lines = code.replace(/\n$/, "").split("\n")

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      // ignore
    }
  }

  return (
    <div
      className={cn(
        "group relative rounded-md border border-border bg-card/60 backdrop-blur overflow-hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="size-2 rounded-full bg-destructive/60" />
            <span className="size-2 rounded-full bg-accent/60" />
            <span className="size-2 rounded-full bg-primary/60" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {title ?? language}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 font-mono text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onCopy}
        >
          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
          {copied ? "copié" : "copier"}
        </Button>
      </div>
      <pre className="overflow-x-auto px-3 py-3 font-mono text-[13px] leading-relaxed">
        <code>
          {lines.map((line, i) => {
            if (language === "asm") {
              const { tokens, comment } = highlightAsm(line)
              return (
                <div key={i} className="flex">
                  {showLineNumbers && (
                    <span className="select-none w-8 shrink-0 text-right pr-3 text-muted-foreground/60 text-[11px]">
                      {i + 1}
                    </span>
                  )}
                  <span className="min-w-0">
                    {tokens.map((t, j) => (
                      <span key={j} className={t.cls}>
                        {t.text}
                      </span>
                    ))}
                    {comment && (
                      <span className="text-muted-foreground/80 italic">
                        {comment}
                      </span>
                    )}
                  </span>
                </div>
              )
            }
            return (
              <div key={i} className="flex">
                {showLineNumbers && (
                  <span className="select-none w-8 shrink-0 text-right pr-3 text-muted-foreground/60 text-[11px]">
                    {i + 1}
                  </span>
                )}
                <span className="text-foreground">{line || "\u00A0"}</span>
              </div>
            )
          })}
        </code>
      </pre>
    </div>
  )
}
