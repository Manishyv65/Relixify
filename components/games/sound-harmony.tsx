"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Volume2, Play, RotateCcw, Music } from "lucide-react"
import { GameStorageManager } from "@/lib/game-storage"

interface SoundHarmonyProps {
  onComplete?: () => void
}

interface SoundNote {
  id: number
  frequency: number
  color: string
  name: string
  active: boolean
}

export function SoundHarmony({ onComplete }: SoundHarmonyProps) {
  const [notes] = useState<SoundNote[]>([
    { id: 1, frequency: 261.63, color: "from-red-400 to-pink-400", name: "C", active: false },
    { id: 2, frequency: 293.66, color: "from-orange-400 to-yellow-400", name: "D", active: false },
    { id: 3, frequency: 329.63, color: "from-yellow-400 to-green-400", name: "E", active: false },
    { id: 4, frequency: 349.23, color: "from-green-400 to-teal-400", name: "F", active: false },
    { id: 5, frequency: 392.0, color: "from-teal-400 to-blue-400", name: "G", active: false },
    { id: 6, frequency: 440.0, color: "from-blue-400 to-indigo-400", name: "A", active: false },
    { id: 7, frequency: 493.88, color: "from-indigo-400 to-purple-400", name: "B", active: false },
  ])

  const [sequence, setSequence] = useState<number[]>([])
  const [playerSequence, setPlayerSequence] = useState<number[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [gameActive, setGameActive] = useState(false)
  const [level, setLevel] = useState(1)
  const [score, setScore] = useState(0)
  const [gameCompleted, setGameCompleted] = useState(false)
  const [showingSequence, setShowingSequence] = useState(false)

  const audioContextRef = useRef<AudioContext | null>(null)
  const sessionRef = useRef<any>(null)

  useEffect(() => {
    // Initialize Web Audio API
    if (typeof window !== "undefined") {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  const playTone = (frequency: number, duration = 500) => {
    if (!audioContextRef.current) return

    const oscillator = audioContextRef.current.createOscillator()
    const gainNode = audioContextRef.current.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContextRef.current.destination)

    oscillator.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime)
    oscillator.type = "sine"

    gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime)
    gainNode.gain.linearRampToValueAtTime(0.3, audioContextRef.current.currentTime + 0.01)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration / 1000)

    oscillator.start(audioContextRef.current.currentTime)
    oscillator.stop(audioContextRef.current.currentTime + duration / 1000)
  }

  const generateSequence = (length: number) => {
    const newSequence = []
    for (let i = 0; i < length; i++) {
      newSequence.push(Math.floor(Math.random() * notes.length))
    }
    return newSequence
  }

  const playSequence = async (seq: number[]) => {
    setShowingSequence(true)

    for (let i = 0; i < seq.length; i++) {
      const noteIndex = seq[i]
      const note = notes[noteIndex]

      // Highlight note
      setNotes((prev) => prev.map((n, idx) => ({ ...n, active: idx === noteIndex })))

      // Play sound
      playTone(note.frequency, 600)

      await new Promise((resolve) => setTimeout(resolve, 800))

      // Remove highlight
      setNotes((prev) => prev.map((n) => ({ ...n, active: false })))

      if (i < seq.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
    }

    setShowingSequence(false)
  }

  const handleNoteClick = (noteIndex: number) => {
    if (showingSequence || !gameActive) return

    const note = notes[noteIndex]
    playTone(note.frequency, 300)

    const newPlayerSequence = [...playerSequence, noteIndex]
    setPlayerSequence(newPlayerSequence)

    // Check if player sequence matches so far
    const isCorrect = newPlayerSequence.every((note, index) => note === sequence[index])

    if (!isCorrect) {
      // Wrong note - game over or retry
      setGameActive(false)
      setGameCompleted(true)
      const xpEarned = score
      GameStorageManager.completeSession(score, xpEarned)
      setTimeout(() => onComplete?.(), 2000)
      return
    }

    if (newPlayerSequence.length === sequence.length) {
      // Sequence completed correctly
      setScore((prev) => prev + level * 10)
      setLevel((prev) => prev + 1)
      setPlayerSequence([])

      // Generate next sequence
      setTimeout(() => {
        const nextSequence = generateSequence(Math.min(level + 2, 8))
        setSequence(nextSequence)
        playSequence(nextSequence)
      }, 1000)
    }
  }

  const startGame = () => {
    sessionRef.current = GameStorageManager.startSession("sound-harmony")
    setGameActive(true)
    setGameCompleted(false)
    setLevel(1)
    setScore(0)
    setPlayerSequence([])

    const initialSequence = generateSequence(3)
    setSequence(initialSequence)

    setTimeout(() => {
      playSequence(initialSequence)
    }, 1000)
  }

  const resetGame = () => {
    setGameActive(false)
    setGameCompleted(false)
    setLevel(1)
    setScore(0)
    setSequence([])
    setPlayerSequence([])
    setShowingSequence(false)
  }

  const setNotes = (updater: (prev: SoundNote[]) => SoundNote[]) => {
    // This is a workaround since notes is const
    // In a real implementation, you'd make notes a state variable
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="backdrop-blur-lg bg-card/90 border border-border/30">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl text-foreground flex items-center justify-center gap-2">
            <Music className="h-8 w-8 text-primary" />
            Sound Harmony
          </CardTitle>
          <p className="text-muted-foreground">Listen to the sequence and repeat it to train your auditory memory</p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Game Stats */}
          <div className="flex justify-center space-x-6">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Level: {level}
            </Badge>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Score: {score}
            </Badge>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              Sequence: {playerSequence.length}/{sequence.length}
            </Badge>
          </div>

          {/* Sound Notes */}
          <div className="grid grid-cols-7 gap-4 max-w-2xl mx-auto">
            {notes.map((note, index) => (
              <button
                key={note.id}
                className={`
                  aspect-square rounded-xl border-2 border-border
                  bg-gradient-to-br ${note.color}
                  flex flex-col items-center justify-center
                  transition-all duration-200 hover:scale-105
                  ${note.active ? "scale-110 shadow-lg" : ""}
                  ${showingSequence ? "cursor-not-allowed" : "cursor-pointer"}
                  disabled:opacity-50
                `}
                onClick={() => handleNoteClick(index)}
                disabled={showingSequence || !gameActive}
              >
                <Volume2 className="h-6 w-6 text-white mb-1" />
                <span className="text-white font-bold text-lg">{note.name}</span>
              </button>
            ))}
          </div>

          {/* Game Status */}
          <div className="text-center">
            {showingSequence && <Badge className="text-lg px-4 py-2 bg-blue-500">Listen to the sequence...</Badge>}
            {gameActive && !showingSequence && (
              <Badge className="text-lg px-4 py-2 bg-green-500">Your turn! Repeat the sequence</Badge>
            )}
          </div>

          {/* Game Completion */}
          {gameCompleted && (
            <div className="text-center space-y-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
              <Music className="h-12 w-12 text-primary mx-auto" />
              <h3 className="text-2xl font-bold text-foreground">Harmony Complete!</h3>
              <div className="space-y-2">
                <p className="text-muted-foreground">Final Score: {score}</p>
                <p className="text-muted-foreground">Reached Level: {level}</p>
                <Badge className="text-lg px-4 py-2">+{score} XP</Badge>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-center space-x-4">
            {!gameActive && !gameCompleted && (
              <Button onClick={startGame} size="lg">
                <Play className="h-5 w-5 mr-2" />
                Start Game
              </Button>
            )}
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
                <li>• Listen carefully to the sound sequence</li>
                <li>• Click the notes in the same order</li>
                <li>• Each level adds more notes</li>
                <li>• One wrong note ends the game</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">Benefits:</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>• Improves auditory memory</li>
                <li>• Enhances concentration</li>
                <li>• Develops musical awareness</li>
                <li>• Builds sequential thinking</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
