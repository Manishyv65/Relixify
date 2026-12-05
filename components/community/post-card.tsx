"use client"

import { useState } from "react"
import { Heart, PartyPopper, Lightbulb, MessageCircle, Share2, Bookmark } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import type { CommunityPost, ReactionType } from "@/lib/community-service"
import { useAuth } from "@/hooks/use-auth"

type Props = {
  post: CommunityPost
  onReact: (type: ReactionType) => void
  onComment: (text: string) => void
  onSave: () => void
}

export function PostCard({ post, onReact, onComment, onSave }: Props) {
  const [comment, setComment] = useState("")
  const { user } = useAuth()

  const initials =
    post.authorName
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2) || "U"

  const submitComment = () => {
    if (!comment.trim()) return
    onComment(comment.trim())
    setComment("")
  }

  return (
    <Card className="bg-card">
      <CardHeader className="flex flex-row items-center gap-3">
        <Avatar>
          <AvatarImage src={post.authorAvatar || "/placeholder.svg"} alt={`${post.authorName} avatar`} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="font-medium">{post.authorName}</div>
          <div className="text-xs text-muted-foreground">{new Date(post.createdAt).toLocaleString()}</div>
        </div>
        <div className="flex gap-2">
          {post.tags.slice(0, 3).map((t) => (
            <Badge key={t} variant="secondary" className="text-xs">
              #{t}
            </Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-pretty">{post.content}</p>

        {post.media && (
          <div className="rounded-md overflow-hidden border">
            {post.media.type === "image" && (
              // Images
              <img
                src={post.media.src || "/placeholder.svg"}
                alt={post.media.alt || "post media"}
                className="w-full h-auto"
              />
            )}
            {post.media.type === "video" && (
              <video controls className="w-full">
                <source src={post.media.src} />
              </video>
            )}
            {post.media.type === "audio" && (
              <audio controls className="w-full">
                <source src={post.media.src} />
              </audio>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={() => onReact("like")} aria-label="Like">
            <Heart className="w-4 h-4 mr-1" />
            {post.reactions.like}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onReact("celebrate")} aria-label="Celebrate">
            <PartyPopper className="w-4 h-4 mr-1" />
            {post.reactions.celebrate}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onReact("insightful")} aria-label="Insightful">
            <Lightbulb className="w-4 h-4 mr-1" />
            {post.reactions.insightful}
          </Button>
          <Separator orientation="vertical" className="mx-1 h-6" />
          <Button variant="ghost" size="sm" aria-label="Comment">
            <MessageCircle className="w-4 h-4 mr-1" />
            {post.comments.length}
          </Button>
          <Button variant="ghost" size="sm" aria-label="Share">
            <Share2 className="w-4 h-4 mr-1" />
            Share
          </Button>
          <Button variant="ghost" size="sm" onClick={onSave} aria-label="Save">
            <Bookmark className="w-4 h-4 mr-1" />
            Save
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Input
            placeholder={user ? "Add a comment..." : "Sign in to comment"}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={!user}
          />
          <Button onClick={submitComment} disabled={!user || !comment.trim()}>
            Post
          </Button>
        </div>

        {post.comments.length > 0 && (
          <div className="space-y-2 pt-2">
            {post.comments.slice(-3).map((c) => {
              const ci =
                c.userName
                  .split(" ")
                  .map((s) => s[0])
                  .join("")
                  .slice(0, 2) || "U"
              return (
                <div key={c.id} className="flex items-start gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={c.userAvatar || "/placeholder.svg"} alt={`${c.userName} avatar`} />
                    <AvatarFallback className="text-[10px]">{ci}</AvatarFallback>
                  </Avatar>
                  <div className="text-sm">
                    <div className="font-medium">{c.userName}</div>
                    <div className="text-muted-foreground">{c.text}</div>
                  </div>
                  <div className="ml-auto text-xs text-muted-foreground">
                    {new Date(c.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              )
            })}
            {post.comments.length > 3 && <div className="text-xs text-muted-foreground">Showing latest 3 comments</div>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
