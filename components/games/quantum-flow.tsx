"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Atom, Zap, Trophy, Clock, Target, RotateCcw } from "lucide-react"
import { GameStorageManager } from "@/lib/game-storage"

interface QuantumFlowProps {
  onComplete?: () => void
}

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  energy: number
  type: "positive" | "negative" | "neutral"
  collected: boolean
}

export function QuantumFlow({ onComplete }: QuantumFlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [particles, setParticles] = useState<Particle[]>([])
  const [score, setScore] = useState(0)
  const [energy, setEnergy] = useState(100)
  const [level, setLevel] = useState(1)
  const [timeLeft, setTimeLeft] = useState(90)
  const [gameActive, setGameActive] = useState(false)
  const [multiplier, setMultiplier] = useState(1)
  const [streak, setStreak] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const animationRef = useRef<number>()
  const gameStateRef = useRef({ particles: [], mousePos: { x: 0, y: 0 } })

  const particleTypes = {
    positive: { color: "#10B981", points: 10, energyCost: -5 },
    negative: { color: "#EF4444", points: -20, energyCost: 10 },
    neutral: { color: "#8B5CF6", points: 5, energyCost: 0 },
  }

  useEffect(() => {
    gameStateRef.current.particles = particles
  }, [particles])

  useEffect(() => {
    gameStateRef.current.mousePos = mousePos
  }, [mousePos])

  const generateParticles = useCallback(() => {
    const particleCount = 15 + level * 2
    const newParticles: Particle[] = []

    for (let i = 0; i < particleCount; i++) {
      const type = Math.random() < 0.4 ? "positive" : Math.random() < 0.7 ? "neutral" : "negative"

      newParticles.push({
        id: i,
        x: Math.random() * 600,
        y: Math.random() * 400,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        size: Math.random() * 8 + 4,
        color: particleTypes[type].color,
        energy: Math.random() * 50 + 25,
        type,
        collected: false,
      })
    }

    setParticles(newParticles)
  }, [level])

  const updateParticles = () => {
    const currentParticles = gameStateRef.current.particles
    const currentMousePos = gameStateRef.current.mousePos

    setParticles((prev) =>
      prev.map((particle) => {
        if (particle.collected) return particle

        // Mouse attraction/repulsion
        const dx = currentMousePos.x - particle.x
        const dy = currentMousePos.y - particle.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < 100) {
          const force = particle.type === "positive" ? 0.5 : particle.type === "negative" ? -0.3 : 0.1
          particle.vx += (dx / distance) * force
          particle.vy += (dy / distance) * force
        }

        // Update position
        particle.x += particle.vx
        particle.y += particle.vy

        // Boundary collision
        if (particle.x < 0 || particle.x > 600) particle.vx *= -0.8
        if (particle.y < 0 || particle.y > 400) particle.vy *= -0.8

        particle.x = Math.max(0, Math.min(600, particle.x))
        particle.y = Math.max(0, Math.min(400, particle.y))

        // Velocity damping
        particle.vx *= 0.99
        particle.vy *= 0.99

        return particle
      }),
    )
  }

  const collectParticle = (particleId: number) => {
    const particle = particles.find((p) => p.id === particleId)
    if (!particle || particle.collected) return

    const points = particleTypes[particle.type].points * multiplier
    const energyChange = particleTypes[particle.type].energyCost

    setScore((prev) => Math.max(0, prev + points))
    setEnergy((prev) => Math.max(0, Math.min(100, prev + energyChange)))

    if (particle.type === "positive") {
      setStreak((prev) => prev + 1)
      if (streak > 0 && streak % 5 === 0) {
        setMultiplier((prev) => Math.min(prev + 0.5, 5))
      }
    } else if (particle.type === "negative") {
      setStreak(0)
      setMultiplier(1)
    }

    setParticles((prev) => prev.map((p) => (p.id === particleId ? { ...p, collected: true } : p)))

    // Check level progression
    const remainingPositive = particles.filter(
      (p) => p.type === "positive" && !p.collected && p.id !== particleId,
    ).length

    if (remainingPositive === 0) {
      setLevel((prev) => prev + 1)
      setTimeout(() => generateParticles(), 1000)
    }
  }

  const animate = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const currentParticles = gameStateRef.current.particles
    const currentMousePos = gameStateRef.current.mousePos

    // Clear with fade effect
    ctx.fillStyle = "rgba(15, 23, 42, 0.1)"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw quantum field
    const gradient = ctx.createRadialGradient(
      currentMousePos.x,
      currentMousePos.y,
      0,
      currentMousePos.x,
      currentMousePos.y,
      100,
    )
    gradient.addColorStop(0, "rgba(59, 130, 246, 0.3)")
    gradient.addColorStop(1, "rgba(59, 130, 246, 0)")

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw particles
    currentParticles.forEach((particle) => {
      if (particle.collected) return

      ctx.save()

      // Particle glow
      const glowGradient = ctx.createRadialGradient(
        particle.x,
        particle.y,
        0,
        particle.x,
        particle.y,
        particle.size * 2,
      )
      glowGradient.addColorStop(0, particle.color)
      glowGradient.addColorStop(1, "transparent")

      ctx.fillStyle = glowGradient
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size * 2, 0, 2 * Math.PI)
      ctx.fill()

      // Particle core
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, 2 * Math.PI)
      ctx.fill()

      // Energy indicator
      if (particle.type === "positive") {
        ctx.strokeStyle = particle.color
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size + 5, 0, 2 * Math.PI)
        ctx.stroke()
      }

      ctx.restore()
    })

    // Draw mouse cursor effect
    ctx.save()
    const cursorGradient = ctx.createRadialGradient(
      currentMousePos.x,
      currentMousePos.y,
      0,
      currentMousePos.x,
      currentMousePos.y,
      30,
    )
    cursorGradient.addColorStop(0, "rgba(255, 255, 255, 0.8)")
    cursorGradient.addColorStop(1, "transparent")

    ctx.fillStyle = cursorGradient
    ctx.beginPath()
    ctx.arc(currentMousePos.x, currentMousePos.y, 30, 0, 2 * Math.PI)
    ctx.fill()
    ctx.restore()

    animationRef.current = requestAnimationFrame(animate)
  }

  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0 && gameActive) {
      endGame()
    }
  }, [gameActive, timeLeft])

  useEffect(() => {
    if (gameActive) {
      const gameLoop = () => {
        updateParticles()
        animate()
      }

      const intervalId = setInterval(updateParticles, 16) // ~60fps for physics
      animationRef.current = requestAnimationFrame(animate)

      return () => {
        clearInterval(intervalId)
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current)
        }
      }
    }
  }, [gameActive])

  useEffect(() => {
    generateParticles()
  }, [generateParticles])

  const startGame = () => {
    setGameActive(true)
    setScore(0)
    setEnergy(100)
    setLevel(1)
    setTimeLeft(90)
    setMultiplier(1)
    setStreak(0)
    generateParticles()
  }

  const endGame = () => {
    setGameActive(false)
    GameStorageManager.updateGameStats("quantum-flow", score, level)
    onComplete?.()
  }

  const resetGame = () => {
    setGameActive(false)
    generateParticles()
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Atom className="h-8 w-8 text-primary" />
            Quantum Flow
          </CardTitle>
          <p className="text-muted-foreground">
            Manipulate quantum particles with your mind - collect positive energy while avoiding negative forces
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Game Stats */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="text-center">
              <Trophy className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{score}</p>
              <p className="text-xs text-muted-foreground">Score</p>
            </div>
            <div className="text-center">
              <Target className="h-5 w-5 text-secondary mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{level}</p>
              <p className="text-xs text-muted-foreground">Level</p>
            </div>
            <div className="text-center">
              <Clock className="h-5 w-5 text-accent mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{timeLeft}</p>
              <p className="text-xs text-muted-foreground">Time</p>
            </div>
            <div className="text-center">
              <Zap className="h-5 w-5 text-chart-4 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{energy}</p>
              <p className="text-xs text-muted-foreground">Energy</p>
            </div>
            <div className="text-center">
              <Atom className="h-5 w-5 text-chart-5 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{multiplier.toFixed(1)}x</p>
              <p className="text-xs text-muted-foreground">Multiplier</p>
            </div>
            <div className="text-center">
              <Target className="h-5 w-5 text-chart-1 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">{streak}</p>
              <p className="text-xs text-muted-foreground">Streak</p>
            </div>
          </div>

          {/* Energy Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Quantum Energy</span>
              <span className="text-muted-foreground">{energy}/100</span>
            </div>
            <Progress value={energy} className="h-3" />
          </div>

          {/* Game Canvas */}
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl p-4">
            <canvas
              ref={canvasRef}
              width={600}
              height={400}
              className="w-full h-auto cursor-none rounded-lg"
              onMouseMove={(e) => {
                const canvas = canvasRef.current
                if (!canvas) return

                const rect = canvas.getBoundingClientRect()
                const scaleX = canvas.width / rect.width
                const scaleY = canvas.height / rect.height
                setMousePos({
                  x: (e.clientX - rect.left) * scaleX,
                  y: (e.clientY - rect.top) * scaleY,
                })
              }}
              onClick={(e) => {
                const canvas = canvasRef.current
                if (!canvas || !gameActive) return

                const rect = canvas.getBoundingClientRect()
                const scaleX = canvas.width / rect.width
                const scaleY = canvas.height / rect.height
                const x = (e.clientX - rect.left) * scaleX
                const y = (e.clientY - rect.top) * scaleY

                particles.forEach((particle) => {
                  const distance = Math.sqrt(Math.pow(x - particle.x, 2) + Math.pow(y - particle.y, 2))
                  if (distance < particle.size + 10) {
                    collectParticle(particle.id)
                  }
                })
              }}
            />

            {!gameActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                <div className="text-center space-y-4">
                  <Atom className="h-16 w-16 text-primary mx-auto animate-spin" />
                  <p className="text-white text-lg">Quantum Field Inactive</p>
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-2">
              <div className="w-6 h-6 bg-green-500 rounded-full mx-auto"></div>
              <p className="text-sm text-muted-foreground">Positive (+10 pts)</p>
            </div>
            <div className="space-y-2">
              <div className="w-6 h-6 bg-purple-500 rounded-full mx-auto"></div>
              <p className="text-sm text-muted-foreground">Neutral (+5 pts)</p>
            </div>
            <div className="space-y-2">
              <div className="w-6 h-6 bg-red-500 rounded-full mx-auto"></div>
              <p className="text-sm text-muted-foreground">Negative (-20 pts)</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            {!gameActive ? (
              <Button onClick={startGame} size="lg" className="px-8">
                <Atom className="h-5 w-5 mr-2" />
                Activate Quantum Field
              </Button>
            ) : (
              <Badge className="text-lg px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white">
                Quantum Field Active - Collect Positive Energy!
              </Badge>
            )}

            <Button onClick={resetGame} size="lg" variant="outline">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset Field
            </Button>
          </div>

          {/* Game Over */}
          {timeLeft === 0 && (
            <div className="text-center space-y-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <Atom className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-2xl font-bold text-foreground">Quantum Session Complete!</h3>
              <div className="space-y-2">
                <p className="text-muted-foreground">Final Score: {score}</p>
                <p className="text-muted-foreground">Max Level: {level}</p>
                <p className="text-muted-foreground">Best Streak: {streak}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
