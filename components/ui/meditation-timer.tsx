"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "./button"
import { GlassCard } from "./glass-card"
import { Slider } from "./slider"
import { Play, Pause, RotateCcw, VolumeX, Music, Waves, Wind, TreePine, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface MeditationTimerProps {
  duration: number // in minutes
  onComplete: () => void
  onProgress?: (elapsed: number, total: number) => void
  className?: string
}

const ambientSounds = [
  { id: "none", name: "Silence", icon: VolumeX, color: "text-gray-500" },
  { id: "rain", name: "Rain", icon: Waves, color: "text-blue-500" },
  { id: "ocean", name: "Ocean Waves", icon: Waves, color: "text-cyan-500" },
  { id: "forest", name: "Forest", icon: TreePine, color: "text-green-500" },
  { id: "wind", name: "Wind", icon: Wind, color: "text-slate-500" },
  { id: "meditation", name: "Meditation Bell", icon: Music, color: "text-purple-500" },
]

export function MeditationTimer({ duration, onComplete, onProgress, className }: MeditationTimerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [timeLeft, setTimeLeft] = useState(duration * 60) // convert to seconds
  const [volume, setVolume] = useState(30)
  const [selectedSound, setSelectedSound] = useState("rain")
  const [showSettings, setShowSettings] = useState(false)
  const [breathingGuide, setBreathingGuide] = useState(false)
  const [breathingPhase, setBreathingPhase] = useState<"inhale" | "hold" | "exhale">("inhale")
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const breathingRef = useRef<NodeJS.Timeout | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const oscillatorRef = useRef<OscillatorNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const { toast } = useToast()

  const totalSeconds = duration * 60
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      } catch (error) {
        console.log("Web Audio API not supported")
      }
    }

    return () => {
      stopAudio()
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (breathingRef.current) clearInterval(breathingRef.current)
    }
  }, [])

  useEffect(() => {
    if (breathingGuide && isPlaying) {
      startBreathingGuide()
    } else {
      stopBreathingGuide()
    }
  }, [breathingGuide, isPlaying])

  useEffect(() => {
    if (onProgress) {
      onProgress(totalSeconds - timeLeft, totalSeconds)
    }

    if (timeLeft === 0) {
      setIsPlaying(false)
      stopAudio()
      stopBreathingGuide()
      onComplete()
      playCompletionSound()
      toast({
        title: "Meditation Complete! 🧘",
        description: `Great job! You meditated for ${duration} minutes.`,
        duration: 5000,
      })
    }
  }, [timeLeft, totalSeconds, onComplete, onProgress, duration, toast])

  const generateAmbientSound = (soundType: string) => {
    if (!audioContextRef.current || soundType === "none") return

    stopAudio()

    const audioContext = audioContextRef.current
    gainNodeRef.current = audioContext.createGain()
    gainNodeRef.current.gain.setValueAtTime((volume / 100) * 0.3, audioContext.currentTime)
    gainNodeRef.current.connect(audioContext.destination)

    switch (soundType) {
      case "rain":
        // Create rain sound using white noise
        const rainBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate)
        const rainData = rainBuffer.getChannelData(0)
        for (let i = 0; i < rainData.length; i++) {
          rainData[i] = (Math.random() * 2 - 1) * 0.1
        }
        const rainSource = audioContext.createBufferSource()
        rainSource.buffer = rainBuffer
        rainSource.loop = true

        const rainFilter = audioContext.createBiquadFilter()
        rainFilter.type = "lowpass"
        rainFilter.frequency.setValueAtTime(800, audioContext.currentTime)

        rainSource.connect(rainFilter)
        rainFilter.connect(gainNodeRef.current)
        rainSource.start()
        break

      case "ocean":
        // Create ocean waves using low frequency oscillation
        oscillatorRef.current = audioContext.createOscillator()
        oscillatorRef.current.type = "sine"
        oscillatorRef.current.frequency.setValueAtTime(0.1, audioContext.currentTime)

        const oceanGain = audioContext.createGain()
        oceanGain.gain.setValueAtTime(0.05, audioContext.currentTime)

        oscillatorRef.current.connect(oceanGain)
        oceanGain.connect(gainNodeRef.current)
        oscillatorRef.current.start()
        break

      case "forest":
        // Create forest ambience with multiple frequencies
        const frequencies = [200, 400, 800, 1600]
        frequencies.forEach((freq, index) => {
          const osc = audioContext.createOscillator()
          osc.type = "sine"
          osc.frequency.setValueAtTime(freq + Math.random() * 50, audioContext.currentTime)

          const gain = audioContext.createGain()
          gain.gain.setValueAtTime(0.02 / (index + 1), audioContext.currentTime)

          osc.connect(gain)
          gain.connect(gainNodeRef.current)
          osc.start()
        })
        break

      case "wind":
        // Create wind sound using filtered noise
        const windBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate)
        const windData = windBuffer.getChannelData(0)
        for (let i = 0; i < windData.length; i++) {
          windData[i] = (Math.random() * 2 - 1) * 0.08
        }
        const windSource = audioContext.createBufferSource()
        windSource.buffer = windBuffer
        windSource.loop = true

        const windFilter = audioContext.createBiquadFilter()
        windFilter.type = "bandpass"
        windFilter.frequency.setValueAtTime(300, audioContext.currentTime)
        windFilter.Q.setValueAtTime(0.5, audioContext.currentTime)

        windSource.connect(windFilter)
        windFilter.connect(gainNodeRef.current)
        windSource.start()
        break

      case "meditation":
        // Create meditation bell sound
        oscillatorRef.current = audioContext.createOscillator()
        oscillatorRef.current.type = "sine"
        oscillatorRef.current.frequency.setValueAtTime(528, audioContext.currentTime) // 528 Hz healing frequency

        const bellGain = audioContext.createGain()
        bellGain.gain.setValueAtTime(0.1, audioContext.currentTime)

        oscillatorRef.current.connect(bellGain)
        bellGain.connect(gainNodeRef.current)
        oscillatorRef.current.start()
        break
    }
  }

  const stopAudio = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop()
      oscillatorRef.current = null
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.disconnect()
      gainNodeRef.current = null
    }
  }

  const startBreathingGuide = () => {
    let phase: "inhale" | "hold" | "exhale" = "inhale"
    let phaseTime = 0
    const phaseDurations = { inhale: 4, hold: 4, exhale: 6 }

    breathingRef.current = setInterval(() => {
      phaseTime++

      if (phaseTime >= phaseDurations[phase]) {
        phaseTime = 0
        if (phase === "inhale") phase = "hold"
        else if (phase === "hold") phase = "exhale"
        else phase = "inhale"

        setBreathingPhase(phase)

        // Play subtle breathing cue sound
        if (audioContextRef.current) {
          const osc = audioContextRef.current.createOscillator()
          const gain = audioContextRef.current.createGain()

          osc.frequency.setValueAtTime(
            phase === "inhale" ? 440 : phase === "hold" ? 523 : 330,
            audioContextRef.current.currentTime,
          )
          osc.type = "sine"
          gain.gain.setValueAtTime(0.05, audioContextRef.current.currentTime)
          gain.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + 0.5)

          osc.connect(gain)
          gain.connect(audioContextRef.current.destination)
          osc.start()
          osc.stop(audioContextRef.current.currentTime + 0.5)
        }
      }
    }, 1000)
  }

  const stopBreathingGuide = () => {
    if (breathingRef.current) {
      clearInterval(breathingRef.current)
      breathingRef.current = null
    }
  }

  const playCompletionSound = () => {
    if (!audioContextRef.current) return

    const audioContext = audioContextRef.current
    const frequencies = [523, 659, 784] // C, E, G chord

    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        const osc = audioContext.createOscillator()
        const gain = audioContext.createGain()

        osc.frequency.setValueAtTime(freq, audioContext.currentTime)
        osc.type = "sine"
        gain.gain.setValueAtTime(0.1, audioContext.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2)

        osc.connect(gain)
        gain.connect(audioContext.destination)
        osc.start()
        osc.stop(audioContext.currentTime + 2)
      }, index * 200)
    })
  }

  const togglePlay = () => {
    if (isPlaying) {
      // Pause
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      stopAudio()
    } else {
      // Play
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0
          }
          return prev - 1
        })
      }, 1000)

      if (selectedSound !== "none") {
        generateAmbientSound(selectedSound)
      }
    }
    setIsPlaying(!isPlaying)
  }

  const reset = () => {
    setIsPlaying(false)
    setTimeLeft(duration * 60)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    stopAudio()
    stopBreathingGuide()
  }

  const handleVolumeChange = (newVolume: number[]) => {
    setVolume(newVolume[0])
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setValueAtTime((newVolume[0] / 100) * 0.3, audioContextRef.current!.currentTime)
    }
  }

  return (
    <GlassCard className={cn("p-8 text-center relative", className)}>
      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute top-4 right-4 w-80 backdrop-blur-lg bg-card/90 border border-border/30 transition-all duration-300 rounded-lg p-4 z-10">
          <h3 className="font-semibold mb-4">Meditation Settings</h3>

          {/* Ambient Sound Selection */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">Ambient Sound</label>
            <div className="grid grid-cols-2 gap-2">
              {ambientSounds.map((sound) => {
                const IconComponent = sound.icon
                return (
                  <Button
                    key={sound.id}
                    variant={selectedSound === sound.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedSound(sound.id)}
                    className={`justify-start ${selectedSound !== sound.id ? "bg-transparent" : ""}`}
                  >
                    <IconComponent className={`w-4 h-4 mr-2 ${sound.color}`} />
                    {sound.name}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Volume Control */}
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">Volume: {volume}%</label>
            <Slider value={[volume]} onValueChange={handleVolumeChange} max={100} step={5} className="w-full" />
          </div>

          {/* Breathing Guide Toggle */}
          <div className="mb-4">
            <Button
              variant={breathingGuide ? "default" : "outline"}
              size="sm"
              onClick={() => setBreathingGuide(!breathingGuide)}
              className={`w-full ${!breathingGuide ? "bg-transparent" : ""}`}
            >
              {breathingGuide ? "Disable" : "Enable"} Breathing Guide
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={() => setShowSettings(false)} className="w-full bg-transparent">
            Close Settings
          </Button>
        </div>
      )}

      {/* Circular Progress with Breathing Guide */}
      <div className="relative w-48 h-48 mx-auto mb-8">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="hsl(var(--muted))"
            strokeWidth="2"
            fill="none"
            className="opacity-20"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="hsl(var(--primary))"
            strokeWidth="3"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
            className="transition-all duration-1000 ease-linear"
            strokeLinecap="round"
          />
          {breathingGuide && isPlaying && (
            <circle
              cx="50"
              cy="50"
              r="35"
              stroke="hsl(var(--secondary))"
              strokeWidth="2"
              fill="none"
              className={`transition-all duration-1000 ${
                breathingPhase === "inhale"
                  ? "scale-110 opacity-80"
                  : breathingPhase === "hold"
                    ? "scale-105 opacity-60"
                    : "scale-95 opacity-40"
              }`}
              strokeDasharray="4 4"
            />
          )}
        </svg>

        {/* Time display with breathing guide */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground">
              {minutes.toString().padStart(2, "0")}:{seconds.toString().padStart(2, "0")}
            </div>
            <div className="text-sm text-muted-foreground mt-1">
              {breathingGuide && isPlaying ? (
                <span className="capitalize font-medium text-secondary">{breathingPhase}...</span>
              ) : isPlaying ? (
                "Meditating..."
              ) : timeLeft === 0 ? (
                "Complete!"
              ) : (
                "Ready to start"
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Controls */}
      <div className="flex items-center justify-center space-x-4 mb-6">
        <Button variant="outline" size="sm" onClick={reset} className="bg-transparent">
          <RotateCcw className="w-4 h-4" />
        </Button>

        <Button size="lg" onClick={togglePlay} className="w-16 h-16 rounded-full p-0">
          {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
        </Button>

        <Button variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)} className="bg-transparent">
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Current Sound Indicator */}
      {selectedSound !== "none" && (
        <div className="mb-4">
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            {(() => {
              const sound = ambientSounds.find((s) => s.id === selectedSound)
              const IconComponent = sound?.icon || Music
              return (
                <>
                  <IconComponent className={`w-4 h-4 ${sound?.color || "text-gray-500"}`} />
                  <span>Playing: {sound?.name}</span>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div className="mt-6">
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-primary h-2 rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>0:00</span>
          <span>{duration}:00</span>
        </div>
      </div>
    </GlassCard>
  )
}
