"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Zap, Target, Trophy, Clock, Brain, RotateCcw } from "lucide-react"
import { GameStorageManager } from "@/lib/game-storage"

interface NeuralNexusProps {
  onComplete?: () => void
}

interface Node {
  id: number
  x: number
  y: number
  active: boolean
  connected: boolean
  color: string
  pulseDelay: number
}

export function NeuralNexus({ onComplete }: NeuralNexusProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [nodes, setNodes] = useState<Node[]>([])
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [timeLeft, setTimeLeft] = useState(60)
  const [gameActive, setGameActive] = useState(false)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [targetSequence, setTargetSequence] = useState<number[]>([])
  const [playerSequence, setPlayerSequence] = useState<number[]>([])
  const [showingSequence, setShowingSequence] = useState(false)
  const animationRef = useRef<number>()

  const colors = ["#3B82F6", "#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#06B6D4", "#84CC16", "#F97316"]

  const initializeGame = useCallback(() => {
    const nodeCount = Math.min(8 + level, 16)
    const newNodes: Node[] = []

    for (let i = 0; i < nodeCount; i++) {
      newNodes.push({
        id: i,
        x: Math.random() * 600 + 50,
        y: Math.random() * 400 + 50,
        active: false,
        connected: false,
        color: colors[i % colors.length],
        pulseDelay: Math.random() * 2000,
      })
    }

    setNodes(newNodes)
    setScore(0)
    setCombo(0)
    setTimeLeft(60)
    setTargetSequence([])
    setPlayerSequence([])
    setShowingSequence(false)
  }, [level])

  const generateSequence = useCallback(() => {
    const sequenceLength = Math.min(3 + Math.floor(level / 2), 8)
    const sequence = []
    for (let i = 0; i < sequenceLength; i++) {
      sequence.push(Math.floor(Math.random() * nodes.length))
    }
    setTargetSequence(sequence)
    setPlayerSequence([])
    showSequence(sequence)
  }, [level, nodes.length])

  const showSequence = (sequence: number[]) => {
    setShowingSequence(true)
    sequence.forEach((nodeId, index) => {
      setTimeout(() => {
        setNodes((prev) =>
          prev.map((node) => (node.id === nodeId ? { ...node, active: true } : { ...node, active: false })),
        )

        setTimeout(() => {
          setNodes((prev) => prev.map((node) => ({ ...node, active: false })))
          if (index === sequence.length - 1) {
            setShowingSequence(false)
          }
        }, 400)
      }, index * 600)
    })
  }

  const handleNodeClick = (nodeId: number) => {
    if (showingSequence || !gameActive) return

    const newPlayerSequence = [...playerSequence, nodeId]
    setPlayerSequence(newPlayerSequence)

    // Check if click is correct
    const isCorrect = targetSequence[newPlayerSequence.length - 1] === nodeId

    if (isCorrect) {
      setCombo((prev) => prev + 1)
      setScore((prev) => prev + 10 * level * (1 + combo * 0.1))

      // Flash node green for correct
      setNodes((prev) => prev.map((node) => (node.id === nodeId ? { ...node, connected: true } : node)))

      setTimeout(() => {
        setNodes((prev) => prev.map((node) => ({ ...node, connected: false })))
      }, 200)

      // Check if sequence complete
      if (newPlayerSequence.length === targetSequence.length) {
        setLevel((prev) => prev + 1)
        setMaxCombo((prev) => Math.max(prev, combo))
        setTimeout(() => generateSequence(), 1000)
      }
    } else {
      // Wrong click - reset combo and show red flash
      setCombo(0)
      setNodes((prev) => prev.map((node) => (node.id === nodeId ? { ...node, active: true } : node)))

      setTimeout(() => {
        setNodes((prev) => prev.map((node) => ({ ...node, active: false })))
        generateSequence() // Restart sequence
      }, 500)
    }
  }

  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw connections between nodes
    nodes.forEach((node, i) => {
      nodes.forEach((otherNode, j) => {
        if (i < j) {
          const distance = Math.sqrt(Math.pow(node.x - otherNode.x, 2) + Math.pow(node.y - otherNode.y, 2))

          if (distance < 150) {
            ctx.beginPath()
            ctx.moveTo(node.x, node.y)
            ctx.lineTo(otherNode.x, otherNode.y)
            ctx.strokeStyle = `rgba(59, 130, 246, ${0.3 - distance / 500})`
            ctx.lineWidth = 2
            ctx.stroke()
          }
        }
      })
    })

    // Draw nodes
    nodes.forEach((node) => {
      ctx.beginPath()
      ctx.arc(node.x, node.y, node.active ? 25 : 15, 0, 2 * Math.PI)
      ctx.fillStyle = node.active ? node.color : node.connected ? "#10B981" : `${node.color}80`
      ctx.fill()

      if (node.active || node.connected) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, 30, 0, 2 * Math.PI)
        ctx.strokeStyle = node.color
        ctx.lineWidth = 3
        ctx.stroke()
      }
    })

    animationRef.current = requestAnimationFrame(animate)
  }, [nodes])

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
    initializeGame()
  }, [initializeGame])

  const startGame = () => {
    setGameActive(true)
    generateSequence()
  }

  const endGame = () => {
    setGameActive(false)
    GameStorageManager.updateGameStats("neural-nexus", score, Math.floor(score / 100))
    onComplete?.()
  }

  const resetGame = () => {
    setGameActive(false)
    setLevel(1)
    initializeGame()
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            Neural Nexus
          </CardTitle>
          <p className="text-muted-foreground">
            Follow the neural pathways and repeat the sequences to enhance cognitive processing
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Game Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <Trophy className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{score}</p>
              <p className="text-xs text-muted-foreground">Score</p>
            </div>
            <div className="text-center">
              <Target className="h-5 w-5 text-secondary mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{level}</p>
              <p className="text-xs text-muted-foreground">Level</p>
            </div>
            <div className="text-center">
              <Clock className="h-5 w-5 text-accent mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{timeLeft}</p>
              <p className="text-xs text-muted-foreground">Time</p>
            </div>
            <div className="text-center">
              <Zap className="h-5 w-5 text-chart-4 mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{combo}</p>
              <p className="text-xs text-muted-foreground">Combo</p>
            </div>
            <div className="text-center">
              <Brain className="h-5 w-5 text-chart-5 mx-auto mb-1" />
              <p className="text-2xl font-bold text-foreground">{maxCombo}</p>
              <p className="text-xs text-muted-foreground">Best</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Level Progress</span>
              <span className="text-muted-foreground">
                {playerSequence.length}/{targetSequence.length}
              </span>
            </div>
            <Progress
              value={targetSequence.length > 0 ? (playerSequence.length / targetSequence.length) * 100 : 0}
              className="h-2"
            />
          </div>

          {/* Game Canvas */}
          <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-4">
            <canvas
              ref={canvasRef}
              width={700}
              height={500}
              className="w-full h-auto cursor-pointer rounded-lg"
              onClick={(e) => {
                const canvas = canvasRef.current
                if (!canvas) return

                const rect = canvas.getBoundingClientRect()
                const scaleX = canvas.width / rect.width
                const scaleY = canvas.height / rect.height
                const x = (e.clientX - rect.left) * scaleX
                const y = (e.clientY - rect.top) * scaleY

                nodes.forEach((node) => {
                  const distance = Math.sqrt(Math.pow(x - node.x, 2) + Math.pow(y - node.y, 2))
                  if (distance < 30) {
                    handleNodeClick(node.id)
                  }
                })
              }}
            />

            {showingSequence && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                <Badge className="text-lg px-4 py-2 bg-primary">Watch the sequence...</Badge>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            {!gameActive ? (
              <Button onClick={startGame} size="lg" className="px-8">
                <Brain className="h-5 w-5 mr-2" />
                Start Neural Training
              </Button>
            ) : (
              <Badge className="text-lg px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white">
                Training Active - Follow the Pattern!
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
              <Trophy className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-2xl font-bold text-foreground">Neural Training Complete!</h3>
              <div className="space-y-2">
                <p className="text-muted-foreground">Final Score: {score}</p>
                <p className="text-muted-foreground">Max Level: {level}</p>
                <p className="text-muted-foreground">Best Combo: {maxCombo}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
