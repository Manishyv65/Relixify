import type { ChatMessage } from "@/lib/ai-therapy"
import { cn } from "@/lib/utils"

interface ChatMessageProps {
  message: ChatMessage
  className?: string
}

export function ChatMessageComponent({ message, className }: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex w-full mb-4", isUser ? "justify-end" : "justify-start", className)}>
      <div
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 backdrop-blur-md border",
          isUser
            ? "bg-primary/20 border-primary/30 text-primary-foreground ml-4"
            : "bg-card/40 border-border/50 text-card-foreground mr-4",
        )}
      >
        <div className="flex items-start gap-3">
          {!isUser && (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0 mt-1">
              AI
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            <span className="text-xs opacity-60 mt-2 block">
              {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
          {isUser && (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0 mt-1">
              You
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
