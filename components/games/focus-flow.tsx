"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Target, Play, Pause, RotateCcw, Zap, Clock } from "lucide-react"

interface FocusFlowProps {
  onComplete?: () => void
}

interface FlowPattern {
  x: number
  y: number
  size: number
  color: string
  speed: number
  direction: number
  id: number
}

const colors = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
  "#FFEAA7",
  "#DDA0DD",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E9",
]

export function FocusFlow({ onComplete }: FocusFlowProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [timeLeft, setTimeLeft] = useState(60)
  const [patterns, setPatterns] = useState<FlowPattern[]>([])
  const [targetPattern, setTargetPattern] = useState<FlowPattern | null>(null)
  const [streak, setStreak] = useState(0)
  const [gameCompleted, setGameCompleted] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>()
  const gameLoopRef = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (isPlaying) {
      startGame()
    } else {
      stopGame()
    }

    return () => {
      stopGame()
    }
  }, [isPlaying])

  useEffect(() => {
    if (timeLeft <= 0 && isPlaying) {
      endGame()
    }
  }, [timeLeft, isPlaying])

  const startGame = () => {
    setGameCompleted(false)
    generatePatterns()
    generateTarget()

    // Game timer
    gameLoopRef.current = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1))
    }, 1000)

    // Animation loop
    animate()
  }

  const stopGame = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current)
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
  }

  const endGame = () => {
    setIsPlaying(false)
    setGameCompleted(true)

    // Calculate final score and trigger completion
    const finalScore = score + streak * 10
    setTimeout(() => {
      onComplete?.()
    }, 2000)
  }

  const resetGame = () => {
    setIsPlaying(false)
    setScore(0)
    setLevel(1)
    setTimeLeft(60)
    setStreak(0)
    setGameCompleted(false)
    setPatterns([])
    setTargetPattern(null)
  }

  const generatePatterns = () => {
    const newPatterns: FlowPattern[] = []
    const patternCount = 8 + level * 2

    for (let i = 0; i < patternCount; i++) {
      newPatterns.push({
        id: i,
        x: Math.random() * 400,
        y: Math.random() * 400,
        size: 20 + Math.random() * 30,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: 0.5 + Math.random() * 2,
        direction: Math.random() * Math.PI * 2,
      })
    }

    setPatterns(newPatterns)
  }

  const generateTarget = () => {
    if (patterns.length > 0) {
      const randomPattern = patterns[Math.floor(Math.random() * patterns.length)]
      setTargetPattern({ ...randomPattern })
    }
  }

  const animate = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Update and draw patterns
    setPatterns((prevPatterns) => {
      const updatedPatterns = prevPatterns.map((pattern) => {
        // Update position
        const newX = pattern.x + Math.cos(pattern.direction) * pattern.speed
        const newY = pattern.y + Math.sin(pattern.direction) * pattern.speed

        // Bounce off walls
        let newDirection = pattern.direction
        if (newX <= 0 || newX >= canvas.width) {
          newDirection = Math.PI - pattern.direction
        }
        if (newY <= 0 || newY >= canvas.height) {
          newDirection = -pattern.direction
        }

        return {
          ...pattern,
          x: Math.max(0, Math.min(canvas.width, newX)),
          y: Math.max(0, Math.min(canvas.height, newY)),
          direction: newDirection,
        }
      })

      // Draw patterns
      updatedPatterns.forEach((pattern) => {
        ctx.beginPath()
        ctx.arc(pattern.x, pattern.y, pattern.size, 0, Math.PI * 2)
        ctx.fillStyle = pattern.color + "80" // Add transparency
        ctx.fill()

        // Add glow effect
        ctx.shadowColor = pattern.color
        ctx.shadowBlur = 20
        ctx.beginPath()
        ctx.arc(pattern.x, pattern.y, pattern.size * 0.6, 0, Math.PI * 2)
        ctx.fillStyle = pattern.color
        ctx.fill()
        ctx.shadowBlur = 0
      })

      return updatedPatterns
    })

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(animate)
    }
  }

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!targetPattern || !isPlaying) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const clickX = event.clientX - rect.left
    const clickY = event.clientY - rect.top

    // Check if click is near target pattern
    const targetInPatterns = patterns.find(
      (p) =>
        Math.abs(p.x - targetPattern.x) < 10 && Math.abs(p.y - targetPattern.y) < 10 && p.color === targetPattern.color,
    )

    if (targetInPatterns) {
      const distance = Math.sqrt(Math.pow(clickX - targetInPatterns.x, 2) + Math.pow(clickY - targetInPatterns.y, 2))

      if (distance <= targetInPatterns.size) {
        // Successful click
        setScore((prev) => prev + 10 + streak)
        setStreak((prev) => prev + 1)

        // Level up every 10 successful clicks
        if ((score + 10 + streak) % 100 === 0) {
          setLevel((prev) => prev + 1)
          generatePatterns() // More patterns at higher levels
        }

        generateTarget()
      } else {
        // Missed click
        setStreak(0)
      }
    } else {
      // Wrong target
      setStreak(0)
    }
  }

  const getScoreRating = () => {
    if (score >= 300) return { rating: "Flow Master", color: "text-purple-600", description: "Exceptional focus!" }
    if (score >= 200) return { rating: "Focused Mind", color: "text-blue-600", description: "Great concentration!" }
    if (score >= 100) return { rating: "Getting Focused", color: "text-green-600", description: "Good progress!" }
    return { rating: "Keep Practicing", color: "text-orange-600", description: "Focus takes time to develop" }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Target className="h-8 w-8 text-primary" />
            Focus Flow
          </CardTitle>
          <p className="text-muted-foreground">
            Track the flowing patterns to enhance your concentration and mental clarity
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Game Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Target className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Score</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {score}
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Level</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {level}
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Time</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {timeLeft}s
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Streak</span>
              </div>
              <Badge variant="secondary" className="text-lg px-3 py-1">
                {streak}
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Target className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Target</span>
              </div>
              {targetPattern && (
                <div
                  className="w-8 h-8 rounded-full mx-auto border-2 border-foreground"
                  style={{ backgroundColor: targetPattern.color }}
                />
              )}
            </div>
          </div>

          {/* Game Canvas */}
          <div className="flex justify-center">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={500}
                height={400}
                className="border-2 border-border rounded-xl bg-card cursor-crosshair"
                onClick={handleCanvasClick}
              />

              {!isPlaying && !gameCompleted && (
                <div className="absolute inset-0 flex items-center justify-center bg-card/80 backdrop-blur-sm rounded-xl">
                  <div className="text-center space-y-4">
                    <Target className="h-16 w-16 text-primary mx-auto" />
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">Ready to Focus?</h3>
                      <p className="text-muted-foreground">Click the patterns that match the target</p>
                    </div>
                  </div>
                </div>
              )}

              {gameCompleted && (
                <div className="absolute inset-0 flex items-center justify-center bg-card/90 backdrop-blur-sm rounded-xl">
                  <div className="text-center space-y-4 p-6">
                    <Target className="h-16 w-16 text-primary mx-auto" />
                    <div>
                      <h3 className="text-2xl font-bold text-foreground">Game Complete!</h3>
                      <p className="text-lg text-muted-foreground">Final Score: {score}</p>
                      <Badge className={`text-lg px-4 py-2 mt-2 ${getScoreRating().color}`}>
                        {getScoreRating().rating}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-2">{getScoreRating().description}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          {targetPattern && isPlaying && (
            <div className="text-center space-y-2">
              <p className="text-muted-foreground">Click on patterns matching this target:</p>
              <div
                className="w-12 h-12 rounded-full mx-auto border-4 border-foreground shadow-lg"
                style={{ backgroundColor: targetPattern.color }}
              />
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            {!isPlaying ? (
              <Button onClick={() => setIsPlaying(true)} size="lg">
                <Play className="h-5 w-5 mr-2" />
                Start Game
              </Button>
            ) : (
              <Button onClick={() => setIsPlaying(false)} size="lg" variant="secondary">
                <Pause className="h-5 w-5 mr-2" />
                Pause
              </Button>
            )}

            <Button onClick={resetGame} size="lg" variant="outline">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="game-card-3d">
        <CardHeader>
          <CardTitle className="text-foreground">Focus Training Benefits</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <Target className="h-8 w-8 text-primary mx-auto" />
              <h3 className="font-semibold text-foreground">Enhanced Focus</h3>
              <p className="text-sm text-muted-foreground">Improves sustained attention and concentration abilities</p>
            </div>

            <div className="text-center space-y-2">
              <Zap className="h-8 w-8 text-secondary mx-auto" />
              <h3 className="font-semibold text-foreground">Mental Agility</h3>
              <p className="text-sm text-muted-foreground">Develops quick decision-making and cognitive flexibility</p>
            </div>

            <div className="text-center space-y-2">
              <Clock className="h-8 w-8 text-accent mx-auto" />
              <h3 className="font-semibold text-foreground">Mindful Awareness</h3>
              <p className="text-sm text-muted-foreground">Cultivates present-moment awareness and mental clarity</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
