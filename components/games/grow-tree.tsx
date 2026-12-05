"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TreePine, Droplets, Sun, Sparkles, Award } from "lucide-react"

interface GrowTreeProps {
  onComplete?: () => void
}

interface TreeState {
  level: number
  health: number
  happiness: number
  growth: number
  waterLevel: number
  sunlight: number
  achievements: string[]
}

const treeStages = [
  { name: "Seed", emoji: "🌱", description: "A tiny seed full of potential" },
  { name: "Sprout", emoji: "🌿", description: "First leaves are emerging" },
  { name: "Sapling", emoji: "🌳", description: "Growing stronger each day" },
  { name: "Young Tree", emoji: "🌲", description: "Branches reaching skyward" },
  { name: "Mature Tree", emoji: "🌴", description: "Full of life and wisdom" },
  { name: "Ancient Tree", emoji: "🌳", description: "A beacon of tranquility" },
]

const achievements = [
  { id: "first-water", name: "First Drop", description: "Watered your tree for the first time", icon: "💧" },
  { id: "sunny-day", name: "Sunshine", description: "Gave your tree sunlight", icon: "☀️" },
  { id: "level-up", name: "Growing Strong", description: "Reached level 2", icon: "🌱" },
  { id: "happy-tree", name: "Joyful Growth", description: "Achieved 100% happiness", icon: "😊" },
  { id: "healthy-tree", name: "Perfect Health", description: "Maintained 100% health", icon: "💚" },
  { id: "mature", name: "Wisdom Tree", description: "Reached maturity", icon: "🌳" },
]

export function GrowTree({ onComplete }: GrowTreeProps) {
  const [tree, setTree] = useState<TreeState>({
    level: 0,
    health: 80,
    happiness: 60,
    growth: 0,
    waterLevel: 50,
    sunlight: 70,
    achievements: [],
  })

  const [dailyActions, setDailyActions] = useState({
    watered: false,
    sunned: false,
    meditated: false,
  })

  const currentStage = treeStages[Math.min(tree.level, treeStages.length - 1)]
  const nextStage = treeStages[Math.min(tree.level + 1, treeStages.length - 1)]

  useEffect(() => {
    // Simulate tree growth over time
    const interval = setInterval(() => {
      setTree((prev) => {
        const newTree = { ...prev }

        // Natural decay
        newTree.waterLevel = Math.max(0, newTree.waterLevel - 1)
        newTree.sunlight = Math.max(0, newTree.sunlight - 0.5)

        // Health calculation
        const waterHealth = newTree.waterLevel > 30 ? 1 : -1
        const sunHealth = newTree.sunlight > 40 ? 1 : -1
        newTree.health = Math.max(0, Math.min(100, newTree.health + waterHealth + sunHealth))

        // Happiness calculation
        const healthHappiness = newTree.health > 70 ? 1 : -1
        const careHappiness = newTree.waterLevel > 50 && newTree.sunlight > 60 ? 1 : 0
        newTree.happiness = Math.max(0, Math.min(100, newTree.happiness + healthHappiness + careHappiness))

        // Growth calculation
        if (newTree.health > 50 && newTree.happiness > 40) {
          newTree.growth = Math.min(100, newTree.growth + 0.5)
        }

        // Level up
        if (newTree.growth >= 100 && newTree.level < treeStages.length - 1) {
          newTree.level += 1
          newTree.growth = 0

          // Achievement for leveling up
          if (!newTree.achievements.includes("level-up")) {
            newTree.achievements = [...newTree.achievements, "level-up"]
          }
        }

        // Check for achievements
        if (newTree.happiness >= 100 && !newTree.achievements.includes("happy-tree")) {
          newTree.achievements = [...newTree.achievements, "happy-tree"]
        }

        if (newTree.health >= 100 && !newTree.achievements.includes("healthy-tree")) {
          newTree.achievements = [...newTree.achievements, "healthy-tree"]
        }

        if (newTree.level >= 4 && !newTree.achievements.includes("mature")) {
          newTree.achievements = [...newTree.achievements, "mature"]
          setTimeout(() => onComplete?.(), 2000)
        }

        return newTree
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [onComplete])

  const waterTree = () => {
    if (!dailyActions.watered) {
      setTree((prev) => ({
        ...prev,
        waterLevel: Math.min(100, prev.waterLevel + 30),
        happiness: Math.min(100, prev.happiness + 10),
        achievements: prev.achievements.includes("first-water")
          ? prev.achievements
          : [...prev.achievements, "first-water"],
      }))
      setDailyActions((prev) => ({ ...prev, watered: true }))
    }
  }

  const givesSunlight = () => {
    if (!dailyActions.sunned) {
      setTree((prev) => ({
        ...prev,
        sunlight: Math.min(100, prev.sunlight + 25),
        health: Math.min(100, prev.health + 10),
        achievements: prev.achievements.includes("sunny-day") ? prev.achievements : [...prev.achievements, "sunny-day"],
      }))
      setDailyActions((prev) => ({ ...prev, sunned: true }))
    }
  }

  const meditate = () => {
    if (!dailyActions.meditated) {
      setTree((prev) => ({
        ...prev,
        happiness: Math.min(100, prev.happiness + 15),
        health: Math.min(100, prev.health + 5),
      }))
      setDailyActions((prev) => ({ ...prev, meditated: true }))
    }
  }

  const resetDaily = () => {
    setDailyActions({
      watered: false,
      sunned: false,
      meditated: false,
    })
  }

  const getHealthColor = (value: number) => {
    if (value >= 80) return "text-green-600"
    if (value >= 50) return "text-yellow-600"
    return "text-red-600"
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="game-card-3d">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <TreePine className="h-8 w-8 text-primary" />
            Grow-a-Tree
          </CardTitle>
          <p className="text-muted-foreground">Nurture your virtual tree as a reflection of your wellness journey</p>
        </CardHeader>

        <CardContent className="space-y-8">
          {/* Tree Display */}
          <div className="text-center space-y-6">
            <div className="relative">
              <div className="text-8xl tree-3d mb-4" style={{ animation: "float 3s ease-in-out infinite" }}>
                {currentStage.emoji}
              </div>

              {tree.level >= 4 && (
                <div className="absolute -top-4 -right-4">
                  <Sparkles className="h-8 w-8 text-yellow-400 animate-pulse" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {currentStage.name} - Level {tree.level + 1}
              </Badge>
              <p className="text-muted-foreground">{currentStage.description}</p>
            </div>

            {/* Growth Progress */}
            {tree.level < treeStages.length - 1 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Growth to {nextStage.name}</span>
                  <span className="text-foreground">{Math.round(tree.growth)}%</span>
                </div>
                <Progress value={tree.growth} className="h-3" />
              </div>
            )}
          </div>

          {/* Tree Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-1">
                <Droplets className="h-4 w-4 text-blue-500" />
                <span className="text-sm text-muted-foreground">Water</span>
              </div>
              <div className="space-y-1">
                <Progress value={tree.waterLevel} className="h-2" />
                <span className="text-xs text-muted-foreground">{Math.round(tree.waterLevel)}%</span>
              </div>
            </div>

            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-1">
                <Sun className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-muted-foreground">Sunlight</span>
              </div>
              <div className="space-y-1">
                <Progress value={tree.sunlight} className="h-2" />
                <span className="text-xs text-muted-foreground">{Math.round(tree.sunlight)}%</span>
              </div>
            </div>

            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-1">
                <TreePine className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">Health</span>
              </div>
              <div className="space-y-1">
                <Progress value={tree.health} className="h-2" />
                <span className={`text-xs ${getHealthColor(tree.health)}`}>{Math.round(tree.health)}%</span>
              </div>
            </div>

            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-1">
                <Sparkles className="h-4 w-4 text-purple-500" />
                <span className="text-sm text-muted-foreground">Happiness</span>
              </div>
              <div className="space-y-1">
                <Progress value={tree.happiness} className="h-2" />
                <span className="text-xs text-muted-foreground">{Math.round(tree.happiness)}%</span>
              </div>
            </div>
          </div>

          {/* Daily Actions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground text-center">Daily Care</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                onClick={waterTree}
                disabled={dailyActions.watered}
                className="h-16 flex flex-col items-center justify-center space-y-1"
                variant={dailyActions.watered ? "secondary" : "default"}
              >
                <Droplets className="h-5 w-5" />
                <span>{dailyActions.watered ? "Watered ✓" : "Water Tree"}</span>
              </Button>

              <Button
                onClick={givesSunlight}
                disabled={dailyActions.sunned}
                className="h-16 flex flex-col items-center justify-center space-y-1"
                variant={dailyActions.sunned ? "secondary" : "default"}
              >
                <Sun className="h-5 w-5" />
                <span>{dailyActions.sunned ? "Sunned ✓" : "Give Sunlight"}</span>
              </Button>

              <Button
                onClick={meditate}
                disabled={dailyActions.meditated}
                className="h-16 flex flex-col items-center justify-center space-y-1"
                variant={dailyActions.meditated ? "secondary" : "default"}
              >
                <Sparkles className="h-5 w-5" />
                <span>{dailyActions.meditated ? "Meditated ✓" : "Meditate Together"}</span>
              </Button>
            </div>

            <div className="text-center">
              <Button onClick={resetDaily} variant="outline" size="sm">
                Reset Daily Actions
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card className="game-card-3d">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => {
              const isUnlocked = tree.achievements.includes(achievement.id)
              return (
                <div
                  key={achievement.id}
                  className={`
                    p-4 rounded-xl border transition-all duration-300
                    ${
                      isUnlocked
                        ? "bg-primary/10 border-primary/30 text-foreground"
                        : "bg-muted/50 border-border text-muted-foreground"
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{achievement.name}</h4>
                      <p className="text-sm opacity-80">{achievement.description}</p>
                    </div>
                    {isUnlocked && (
                      <Badge variant="secondary" className="text-xs">
                        ✓
                      </Badge>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
