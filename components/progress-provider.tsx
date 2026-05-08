"use client"

import * as React from "react"

// ─────────────────────────────────────────────────────────────
// Suivi local (localStorage) — l'utilisateur l'a explicitement
// demandé : "sauvegarde locale de progression".
// On stocke : XP, exos réussis, lessons complétées, badges.
// ─────────────────────────────────────────────────────────────

const STORAGE_KEY = "mculab.progress.v1"

export interface ExerciseRecord {
  attempts: number
  correct: boolean
  earnedXp: number
  lastTriedAt: number
}

export interface Progress {
  xp: number
  level: number
  exercises: Record<string, ExerciseRecord>
  completedLessons: string[]
  badges: string[]
  errorTags: Record<string, number> // exoId -> nb d'erreurs
  notes: string
}

const DEFAULT: Progress = {
  xp: 0,
  level: 1,
  exercises: {},
  completedLessons: [],
  badges: [],
  errorTags: {},
  notes: "",
}

interface ProgressContextValue {
  progress: Progress
  recordExercise: (exoId: string, correct: boolean, xp: number) => { newlyCorrect: boolean; xpDelta: number }
  completeLesson: (slug: string) => void
  resetAll: () => void
  setNotes: (s: string) => void
  awardBadge: (id: string) => void
  xpForNextLevel: () => number
}

const Ctx = React.createContext<ProgressContextValue | null>(null)

function levelFromXp(xp: number) {
  // courbe progressive : niveau N nécessite 50*N XP cumulés
  // niveau 1 : 0-49, niveau 2 : 50-149, niveau 3 : 150-299, etc.
  let lvl = 1
  let need = 50
  let acc = 0
  while (xp >= acc + need) {
    acc += need
    lvl++
    need = 50 * lvl
  }
  return lvl
}

function xpToNext(xp: number) {
  let lvl = 1
  let need = 50
  let acc = 0
  while (xp >= acc + need) {
    acc += need
    lvl++
    need = 50 * lvl
  }
  return acc + need - xp
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = React.useState<Progress>(DEFAULT)
  const [hydrated, setHydrated] = React.useState(false)

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        setProgress({ ...DEFAULT, ...parsed })
      }
    } catch {
      // ignore
    }
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // ignore
    }
  }, [progress, hydrated])

  const recordExercise = React.useCallback<ProgressContextValue["recordExercise"]>(
    (exoId, correct, xp) => {
      let xpDelta = 0
      let newlyCorrect = false
      setProgress((p) => {
        const prev = p.exercises[exoId]
        const wasCorrect = prev?.correct ?? false
        if (correct && !wasCorrect) {
          newlyCorrect = true
          xpDelta = xp
        }
        const exo: ExerciseRecord = {
          attempts: (prev?.attempts ?? 0) + 1,
          correct: wasCorrect || correct,
          earnedXp: (prev?.earnedXp ?? 0) + xpDelta,
          lastTriedAt: Date.now(),
        }
        const newXp = p.xp + xpDelta
        const errorTags = { ...p.errorTags }
        if (!correct) errorTags[exoId] = (errorTags[exoId] ?? 0) + 1
        return {
          ...p,
          xp: newXp,
          level: levelFromXp(newXp),
          exercises: { ...p.exercises, [exoId]: exo },
          errorTags,
        }
      })
      return { newlyCorrect, xpDelta }
    },
    [],
  )

  const completeLesson = React.useCallback((slug: string) => {
    setProgress((p) => {
      if (p.completedLessons.includes(slug)) return p
      const completed = [...p.completedLessons, slug]
      const badges = [...p.badges]
      // Badges automatiques
      if (completed.length === 1 && !badges.includes("first-lesson")) badges.push("first-lesson")
      if (completed.length === 5 && !badges.includes("apprenti")) badges.push("apprenti")
      if (completed.length === 10 && !badges.includes("technicien")) badges.push("technicien")
      if (completed.length === 20 && !badges.includes("ingenieur")) badges.push("ingenieur")
      return { ...p, completedLessons: completed, badges }
    })
  }, [])

  const awardBadge = React.useCallback((id: string) => {
    setProgress((p) =>
      p.badges.includes(id) ? p : { ...p, badges: [...p.badges, id] },
    )
  }, [])

  const setNotes = React.useCallback((s: string) => {
    setProgress((p) => ({ ...p, notes: s }))
  }, [])

  const resetAll = React.useCallback(() => {
    setProgress(DEFAULT)
  }, [])

  const xpForNextLevel = React.useCallback(() => xpToNext(progress.xp), [progress.xp])

  const value: ProgressContextValue = {
    progress,
    recordExercise,
    completeLesson,
    resetAll,
    setNotes,
    awardBadge,
    xpForNextLevel,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useProgress() {
  const v = React.useContext(Ctx)
  if (!v) throw new Error("useProgress doit être utilisé dans ProgressProvider")
  return v
}

export const BADGES: Record<string, { name: string; desc: string }> = {
  "first-lesson": { name: "Premier signal", desc: "Compléter ta première leçon." },
  apprenti: { name: "Apprenti", desc: "5 leçons complétées." },
  technicien: { name: "Technicien", desc: "10 leçons complétées." },
  ingenieur: { name: "Ingénieur", desc: "20 leçons complétées." },
  "lab-runner": { name: "Lab Runner", desc: "Exécuter 10 programmes au laboratoire." },
  "perfect-quiz": { name: "Sans-faute", desc: "Réussir tous les exos d'une leçon du premier coup." },
}
