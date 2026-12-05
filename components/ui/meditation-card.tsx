"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "./button"
import { Badge } from "./badge"
import { GlassCard } from "./glass-card"
import { MeditationService, type MeditationSession } from "@/lib/meditation-data"
import { Play, Clock, User, Heart, HeartHandshake } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"

interface MeditationCardProps {
  session: MeditationSession
  onPlay: (session: MeditationSession) => void
  className?: string
}

export function MeditationCard({ session, onPlay, className }: MeditationCardProps) {
  const [isFavorite, setIsFavorite] = useState(() => MeditationService.getFavorites().includes(session.id))

  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newFavoriteState = MeditationService.toggleFavorite(session.id)
    setIsFavorite(newFavoriteState)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800"
      case "intermediate":
        return "bg-yellow-100 text-yellow-800"
      case "advanced":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <GlassCard
      className={cn("overflow-hidden hover:scale-105 transition-all duration-300 cursor-pointer", className)}
      onClick={() => onPlay(session)}
    >
      {/* Image */}
      <div className="relative h-48 bg-muted">
        <Image
          src={session.imageUrl || "/placeholder.svg?height=200&width=300&query=meditation"}
          alt={session.title}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Favorite button */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 text-white hover:bg-white/20"
          onClick={toggleFavorite}
        >
          {isFavorite ? <HeartHandshake className="w-4 h-4 text-red-500" /> : <Heart className="w-4 h-4" />}
        </Button>

        {/* Play button overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-300">
          <Button size="lg" className="rounded-full w-16 h-16 p-0 bg-white/20 backdrop-blur-sm hover:bg-white/30">
            <Play className="w-6 h-6 ml-1" />
          </Button>
        </div>

        {/* Duration badge */}
        <Badge className="absolute bottom-2 left-2 bg-black/50 text-white border-none">
          <Clock className="w-3 h-3 mr-1" />
          {session.duration} min
        </Badge>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg text-card-foreground line-clamp-1">{session.title}</h3>
          <Badge className={getDifficultyColor(session.difficulty)} variant="secondary">
            {session.difficulty}
          </Badge>
        </div>

        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{session.description}</p>

        {/* Instructor */}
        {session.instructor && (
          <div className="flex items-center text-xs text-muted-foreground mb-3">
            <User className="w-3 h-3 mr-1" />
            {session.instructor}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-4">
          {session.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
          {session.tags.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{session.tags.length - 3}
            </Badge>
          )}
        </div>

        {/* Action button */}
        <Button className="w-full" onClick={() => onPlay(session)}>
          <Play className="w-4 h-4 mr-2" />
          Start Session
        </Button>
      </div>
    </GlassCard>
  )
}
