"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Zap, Trophy, Clock, Gauge, RotateCcw } from "lucide-react"
import { GameStorageManager } from "@/lib/game-storage"

interface SpeedSurgeProps {
  onComplete?: () => void
}

interface TargetType {
  color: string
  points: number
  probability: number
}

export function SpeedSurge({ onComplete }: SpeedSurgeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [targets, setTargets] = useState<
    {
      id: number
      x: number
      y: number
      size: number
      speed: number
      direction: number
      color: string
      type: "normal" | "bonus" | "penalty"
      active: boolean
    }[]
  >([])
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [timeLeft, setTimeLeft] = useState(45)
  const [gameActive, setGameActive] = useState(false)
  const [accuracy, setAccuracy] = useState(100)
  const [shots, setShots] = useState(0)
  const [hits, setHits] = useState(0)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const animationRef = useRef<number>()

  const targetTypes: { [key: string]: TargetType } = {
    normal: { color: "#3B82F6", points: 10, probability: 0.7 },
    bonus: { color: "#10B981", points: 25, probability: 0.2 },
    penalty: { color: "#EF4444", points: -15, probability: 0.1 },
  }

  const generateTargets = useCallback(() => {
    const targetCount = Math.min(3 + Math.floor(level / 2), 8)
    const newTargets: {
      id: number
      x: number
      y: number
      size: number
      speed: number
      direction: number
      color: string
      type: "normal" | "bonus" | "penalty"
      active: boolean
    }[] = []

    for (let i = 0; i < targetCount; i++) {
      const rand = Math.random()
      const type = rand < 0.7 ? "normal" : rand < 0.9 ? "bonus" : "penalty"

      newTargets.push({
        id: i,
        x: Math.random() * 500,
        y: Math.random() * 350,
        size: type === "bonus" ? 15 : type === "penalty" ? 25 : 20,
        speed: (Math.random() * 2 + 1) * (1 + level * 0.2),
        direction: Math.random() * Math.PI * 2,
        color: targetTypes[type].color,
        type,
        active: true,
      })
    }

    setTargets(newTargets)
  }, [level])

  const updateTargets = useCallback(() => {
    setTargets((prev) =>
      prev.map((target) => {
        if (!target.active) return target

        let newX = target.x + Math.cos(target.direction) * target.speed
        let newY = target.y + Math.sin(target.direction) * target.speed
        let newDirection = target.direction

        // Bounce off walls
        if (newX < target.size || newX > 500 - target.size) {
          newDirection = Math.PI - target.direction
          newX = Math.max(target.size, Math.min(500 - target.size, newX))
        }
        if (newY < target.size || newY > 350 - target.size) {
          newDirection = -target.direction
          newY = Math.max(target.size, Math.min(350 - target.size, newY))
        }

        return {
          ...target,
          x: newX,
          y: newY,
          direction: newDirection,
        }
      }),
    )
  }, [])

  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear with motion blur effect
    ctx.fillStyle = "rgba(15, 23, 42, 0.2)"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw targets
    targets.forEach((target) => {
      if (!target.active) return

      ctx.save()

      // Target glow
      const gradient = ctx.createRadialGradient(target.x, target.y, 0, target.x, target.y, target.size * 2)
      gradient.addColorStop(0, target.color)
      gradient.addColorStop(1, "transparent")

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(target.x, target.y, target.size * 2, 0, 2 * Math.PI)
      ctx.fill()

      // Target core
      ctx.fillStyle = target.color
      ctx.beginPath()
      ctx.arc(target.x, target.y, target.size, 0, 2 * Math.PI)
      ctx.fill()

      // Target rings for different types
      if (target.type === "bonus") {
        ctx.strokeStyle = target.color
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(target.x, target.y, target.size + 5, 0, 2 * Math.PI)
        ctx.stroke()
      } else if (target.type === "penalty") {
        ctx.strokeStyle = target.color
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(target.x - target.size * 0.7, target.y - target.size * 0.7)
        ctx.lineTo(target.x + target.size * 0.7, target.y + target.size * 0.7)
        ctx.moveTo(target.x + target.size * 0.7, target.y - target.size * 0.7)
        ctx.lineTo(target.x - target.size * 0.7, target.y + target.size * 0.7)
        ctx.stroke()
      }

      ctx.restore()
    })

    // Draw crosshair
    const centerX = canvas.width / 2
    const centerY = canvas.height / 2
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(centerX - 10, centerY)
    ctx.lineTo(centerX + 10, centerY)
    ctx.moveTo(centerX, centerY - 10)
    ctx.lineTo(centerX, centerY + 10)
    ctx.stroke()

    if (gameActive) {
      updateTargets()
      animationRef.current = requestAnimationFrame(animate)
    }
  }, [targets, gameActive, updateTargets])

  const handleShoot = (x: number, y: number) => {
    if (!gameActive) return

    setShots((prev) => prev + 1)
    let hit = false

    setTargets((prev) =>
      prev.map((target) => {
        if (!target.active || hit) return target

        const distance = Math.sqrt(Math.pow(x - target.x, 2) + Math.pow(y - target.y, 2))

        if (distance <= target.size) {
          hit = true
          setHits((prev) => prev + 1)
          setScore((prev) => prev + targetTypes[target.type].points * (1 + streak * 0.1))

          if (target.type !== "penalty") {
            setStreak((prev) => {
              const newStreak = prev + 1
              setMaxStreak((max) => Math.max(max, newStreak))
              return newStreak
            })
          } else {
            setStreak(0)
          }

          return { ...target, active: false }
        }
        return target
      }),
    )

    if (!hit) {
      setStreak(0)
    }

    // Update accuracy
    setAccuracy(Math.round((hits / Math.max(shots, 1)) * 100))

    // Check if all targets destroyed
    const activeTargets = targets.filter((t) => t.active)
    if (activeTargets.length <= 1) {
      setTimeout(() => {
        setLevel((prev) => prev + 1)
        setTimeLeft((prev) => Math.min(45, prev + 5)) // Bonus time
        generateTargets()
      }, 500)
    }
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
      animationRef.current = requestAnimationFrame(animate)
      return () => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current)
        }
      }
    }
  }, [animate, gameActive])

  useEffect(() => {
    generateTargets()
  }, [generateTargets])

  const startGame = () => {
    setGameActive(true)
    setScore(0)
    setLevel(1)
    setTimeLeft(45)
    setAccuracy(100)
    setShots(0)
    setHits(0)
    setStreak(0)
    setMaxStreak(0)
    generateTargets()
  }

  const endGame = () => {
    setGameActive(false)
    GameStorageManager.updateGameStats("speed-surge", score, Math.floor(score / 10) + level * 3)
    onComplete?.()
  }

  const resetGame = () => {
    setGameActive(false)
    generateTargets()
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Gauge className="h-8 w-8 text-primary" />
            Speed Surge
          </CardTitle>
          <p className="text-muted-foreground">
            Test your reflexes and accuracy by shooting moving targets as fast as possible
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
              <div className="h-5 w-5 text-secondary mx-auto mb-1"></div>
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
              <p className="text-xl font-bold text-foreground">{accuracy}%</p>
              <p className="text-xs text-muted-foreground">Accuracy</p>
            </div>
            <div className="text-center">
              <div className="h-5 w-5 text-chart-5 mx-auto mb-1"></div>
              <p className="text-xl font-bold text-foreground">{streak}</p>
              <p className="text-xs text-muted-foreground">Streak</p>
            </div>
            <div className="text-center">
              <Trophy className="h-5 w-5 text-chart-1 mx-auto mb-1" />
              <p className="text-xl font-bold text-foreground">
                {hits}/{shots}
              </p>
              <p className="text-xs text-muted-foreground">Hits</p>
            </div>
          </div>

          {/* Accuracy Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Accuracy</span>
              <span className="text-muted-foreground">{accuracy}%</span>
            </div>
            <Progress value={accuracy} className="h-3" />
          </div>

          {/* Game Canvas */}
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-xl p-4">
            <canvas
              ref={canvasRef}
              width={500}
              height={350}
              className="w-full h-auto cursor-crosshair rounded-lg border border-border"
              onClick={(e) => {
                const canvas = canvasRef.current
                if (!canvas) return

                const rect = canvas.getBoundingClientRect()
                const scaleX = canvas.width / rect.width
                const scaleY = canvas.height / rect.height
                const x = (e.clientX - rect.left) * scaleX
                const y = (e.clientY - rect.top) * scaleY

                handleShoot(x, y)
              }}
            />

            {!gameActive && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                <div className="text-center space-y-4">
                  <div className="h-16 w-16 text-primary mx-auto"></div>
                  <p className="text-white text-lg">Ready to Test Your Reflexes?</p>
                </div>
              </div>
            )}
          </div>

          {/* Target Legend */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-2">
              <div className="w-6 h-6 bg-blue-500 rounded-full mx-auto"></div>
              <p className="text-sm text-muted-foreground">Normal (+10 pts)</p>
            </div>
            <div className="space-y-2">
              <div className="w-6 h-6 bg-green-500 rounded-full mx-auto border-2 border-green-400"></div>
              <p className="text-sm text-muted-foreground">Bonus (+25 pts)</p>
            </div>
            <div className="space-y-2">
              <div className="w-6 h-6 bg-red-500 rounded-full mx-auto relative">
                <div className="absolute inset-0 flex items-center justify-center text-white text-xs">×</div>
              </div>
              <p className="text-sm text-muted-foreground">Penalty (-15 pts)</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            {!gameActive ? (
              <Button onClick={startGame} size="lg" className="px-8">
                <Gauge className="h-5 w-5 mr-2" />
                Start Speed Test
              </Button>
            ) : (
              <Badge className="text-lg px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white">
                Shooting Active - Click the Targets!
              </Badge>
            )}

            <Button onClick={resetGame} size="lg" variant="outline">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset
            </Button>
          </div>

          {/* Game Over */}
          {timeLeft === 0 && (
            <div className="text-center space-y-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <Gauge className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-2xl font-bold text-foreground">Speed Test Complete!</h3>
              <div className="space-y-2">
                <p className="text-muted-foreground">Final Score: {score}</p>
                <p className="text-muted-foreground">Max Level: {level}</p>
                <p className="text-muted-foreground">Best Streak: {maxStreak}</p>
                <p className="text-muted-foreground">Final Accuracy: {accuracy}%</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
