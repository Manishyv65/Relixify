"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, RotateCcw, Heart } from "lucide-react"

interface BreathingBubbleProps {
  onComplete?: () => void
}

export function BreathingBubble({ onComplete }: BreathingBubbleProps) {
  const [isActive, setIsActive] = useState(false)
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale" | "rest">("inhale")
  const [timeLeft, setTimeLeft] = useState(4)
  const [cycle, setCycle] = useState(0)
  const [totalCycles, setTotalCycles] = useState(5)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const phaseConfig = {
    inhale: { duration: 4, next: "hold", instruction: "Breathe In", color: "from-blue-400 to-cyan-400" },
    hold: { duration: 4, next: "exhale", instruction: "Hold", color: "from-cyan-400 to-teal-400" },
    exhale: { duration: 6, next: "rest", instruction: "Breathe Out", color: "from-teal-400 to-green-400" },
    rest: { duration: 2, next: "inhale", instruction: "Rest", color: "from-green-400 to-blue-400" },
  }

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            const currentPhase = phaseConfig[phase]
            const nextPhase = currentPhase.next as keyof typeof phaseConfig

            if (phase === "rest") {
              setCycle((prevCycle) => {
                const newCycle = prevCycle + 1
                if (newCycle >= totalCycles) {
                  setIsActive(false)
                  onComplete?.()
                  return 0
                }
                return newCycle
              })
            }

            setPhase(nextPhase)
            return phaseConfig[nextPhase].duration
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isActive, phase, cycle, totalCycles, onComplete])

  const handleStart = () => {
    setIsActive(true)
    setPhase("inhale")
    setTimeLeft(4)
    setCycle(0)
  }

  const handlePause = () => {
    setIsActive(false)
  }

  const handleReset = () => {
    setIsActive(false)
    setPhase("inhale")
    setTimeLeft(4)
    setCycle(0)
  }

  const getBubbleScale = () => {
    switch (phase) {
      case "inhale":
        return "scale-150"
      case "hold":
        return "scale-150"
      case "exhale":
        return "scale-100"
      case "rest":
        return "scale-100"
      default:
        return "scale-100"
    }
  }

  const currentPhaseConfig = phaseConfig[phase]

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Main Breathing Visualization */}
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            Breathing Bubble
          </CardTitle>
          <p className="text-muted-foreground">Follow the bubble's rhythm to practice mindful breathing</p>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Breathing Bubble */}
          <div className="flex justify-center items-center h-96">
            <div className="relative">
              <div
                className={`
                  w-48 h-48 breathing-bubble transition-all duration-1000 ease-in-out
                  ${getBubbleScale()}
                  bg-gradient-to-r ${currentPhaseConfig.color}
                `}
              />

              {/* Center Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                <p className="text-2xl font-bold mb-2">{currentPhaseConfig.instruction}</p>
                <p className="text-4xl font-mono">{timeLeft}</p>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="text-center space-y-4">
            <div className="flex justify-center items-center space-x-4">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Cycle {cycle + 1} of {totalCycles}
              </Badge>
              <Badge className={`text-lg px-4 py-2 bg-gradient-to-r ${currentPhaseConfig.color} text-white border-0`}>
                {currentPhaseConfig.instruction}
              </Badge>
            </div>

            {/* Controls */}
            <div className="flex justify-center space-x-4">
              {!isActive ? (
                <Button onClick={handleStart} size="lg" className="px-8">
                  <Play className="h-5 w-5 mr-2" />
                  Start Session
                </Button>
              ) : (
                <Button onClick={handlePause} size="lg" variant="secondary" className="px-8">
                  <Pause className="h-5 w-5 mr-2" />
                  Pause
                </Button>
              )}

              <Button onClick={handleReset} size="lg" variant="outline" className="px-8 bg-transparent">
                <RotateCcw className="h-5 w-5 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="game-card-3d">
        <CardHeader>
          <CardTitle className="text-foreground">How to Practice</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Breathing Pattern:</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                  <span>Inhale for 4 seconds</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
                  <span>Hold for 4 seconds</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-teal-400"></div>
                  <span>Exhale for 6 seconds</span>
                </li>
                <li className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  <span>Rest for 2 seconds</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Benefits:</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Reduces stress and anxiety</li>
                <li>• Improves focus and concentration</li>
                <li>• Lowers heart rate and blood pressure</li>
                <li>• Promotes relaxation and calm</li>
                <li>• Enhances mindfulness practice</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
