"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Zap, RotateCcw, Trophy, Target } from "lucide-react"
import { GameStorageManager } from "@/lib/game-storage"

interface PatternFlowProps {
  onComplete?: () => void
}

interface FlowPattern {
  id: number
  x: number
  y: number
  color: string
  active: boolean
  collected: boolean
}

export function PatternFlow({ onComplete }: PatternFlowProps) {
  const [patterns, setPatterns] = useState<FlowPattern[]>([])
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [timeLeft, setTimeLeft] = useState(60)
  const [gameActive, setGameActive] = useState(false)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const sessionRef = useRef<any>(null)

  const colors = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4", "#F97316", "#84CC16"]

  useEffect(() => {
    if (gameActive) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            endGame()
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [gameActive])

  useEffect(() => {
    if (gameActive) {
      generatePatterns()
      animate()
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [gameActive, level])

  const generatePatterns = () => {
    const newPatterns: FlowPattern[] = []
    const patternCount = Math.min(5 + level, 12)

    for (let i = 0; i < patternCount; i++) {
      newPatterns.push({
        id: i,
        x: Math.random() * 400,
        y: Math.random() * 300,
        color: colors[Math.floor(Math.random() * colors.length)],
        active: Math.random() > 0.7,
        collected: false,
      })
    }
    setPatterns(newPatterns)
  }

  const animate = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw flowing background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    gradient.addColorStop(0, "rgba(59, 130, 246, 0.1)")
    gradient.addColorStop(1, "rgba(139, 92, 246, 0.1)")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw patterns
    patterns.forEach((pattern) => {
      if (pattern.collected) return

      ctx.beginPath()
      ctx.arc(pattern.x, pattern.y, pattern.active ? 20 : 15, 0, 2 * Math.PI)
      ctx.fillStyle = pattern.active ? pattern.color : `${pattern.color}80`
      ctx.fill()

      if (pattern.active) {
        ctx.strokeStyle = pattern.color
        ctx.lineWidth = 3
        ctx.stroke()

        // Pulsing effect
        ctx.beginPath()
        ctx.arc(pattern.x, pattern.y, 25 + Math.sin(Date.now() * 0.01) * 5, 0, 2 * Math.PI)
        ctx.strokeStyle = `${pattern.color}40`
        ctx.lineWidth = 2
        ctx.stroke()
      }
    })

    if (gameActive) {
      animationRef.current = requestAnimationFrame(animate)
    }
  }

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!gameActive) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    let hit = false
    setPatterns((prev) =>
      prev.map((pattern) => {
        if (pattern.collected || hit) return pattern

        const distance = Math.sqrt((x - pattern.x) ** 2 + (y - pattern.y) ** 2)
        if (distance <= 20) {
          if (pattern.active) {
            hit = true
            setScore((s) => s + 10 * level + combo * 2)
            setCombo((c) => {
              const newCombo = c + 1
              setMaxCombo((max) => Math.max(max, newCombo))
              return newCombo
            })
            return { ...pattern, collected: true }
          } else {
            // Penalty for clicking inactive pattern
            setCombo(0)
            setScore((s) => Math.max(0, s - 5))
          }
        }
        return pattern
      }),
    )

    // Check if level complete
    const activePatterns = patterns.filter((p) => p.active && !p.collected)
    if (activePatterns.length === 0) {
      setTimeout(() => {
        setLevel((l) => l + 1)
        setTimeLeft((t) => Math.min(60, t + 10)) // Bonus time
        generatePatterns()
      }, 500)
    }
  }

  const startGame = () => {
    sessionRef.current = GameStorageManager.startSession("pattern-flow")
    setGameActive(true)
    setGameCompleted(false)
    setScore(0)
    setLevel(1)
    setTimeLeft(60)
    setCombo(0)
    setMaxCombo(0)
    generatePatterns()
  }

  const endGame = () => {
    setGameActive(false)
    setGameCompleted(true)

    const xpEarned = Math.floor(score / 10) + level * 5
    GameStorageManager.completeSession(score, xpEarned)

    setTimeout(() => onComplete?.(), 2000)
  }

  const resetGame = () => {
    setGameActive(false)
    setGameCompleted(false)
    setScore(0)
    setLevel(1)
    setTimeLeft(60)
    setCombo(0)
    setMaxCombo(0)
    setPatterns([])
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="backdrop-blur-lg bg-card/90 border border-border/30">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Zap className="h-8 w-8 text-primary" />
            Pattern Flow
          </CardTitle>
          <p className="text-muted-foreground">Click the glowing patterns to improve focus and reaction time</p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Game Stats */}
          <div className="flex justify-center space-x-6">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Score: {score}
            </Badge>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Level: {level}
            </Badge>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Time: {formatTime(timeLeft)}
            </Badge>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Combo: {combo}
            </Badge>
          </div>

          {/* Game Canvas */}
          <div className="flex justify-center">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={500}
                height={400}
                className="border-2 border-border rounded-xl cursor-pointer bg-gradient-to-br from-background/50 to-muted/50"
                onClick={handleCanvasClick}
              />
              {!gameActive && !gameCompleted && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-xl">
                  <Button onClick={startGame} size="lg">
                    <Target className="h-5 w-5 mr-2" />
                    Start Game
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Game Completion */}
          {gameCompleted && (
            <div className="text-center space-y-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <Trophy className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-2xl font-bold text-foreground">Flow Complete!</h3>
              <div className="space-y-2">
                <p className="text-muted-foreground">Final Score: {score}</p>
                <p className="text-muted-foreground">Reached Level: {level}</p>
                <p className="text-muted-foreground">Max Combo: {maxCombo}</p>
                <Badge className="text-lg px-4 py-2">+{Math.floor(score / 10) + level * 5} XP</Badge>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            <Button onClick={resetGame} variant="outline">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="backdrop-blur-lg bg-card/90 border border-border/30">
        <CardHeader>
          <CardTitle className="text-foreground">How to Play</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Gameplay:</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Click only the glowing (active) patterns</li>
                <li>• Avoid clicking inactive patterns</li>
                <li>• Build combos for bonus points</li>
                <li>• Complete levels to earn bonus time</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Benefits:</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Improves reaction time</li>
                <li>• Enhances visual attention</li>
                <li>• Builds focus and concentration</li>
                <li>• Develops pattern recognition</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
