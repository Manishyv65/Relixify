"use client"

// ✅ Fix TypeScript error: declare SpeechRecognition/WebkitSpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
type SpeechRecognition = any;

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

import { Badge } from "@/components/ui/badge"
import { 
  Send, Mic, MicOff, Volume2, VolumeX, ArrowLeft, MoreVertical,
  Heart, Brain, Sparkles, Moon, Sun, Settings, Shield, Menu,
  MessageSquare, Activity, X
} from "lucide-react"


// Optimized floating orb background
const FloatingOrb = React.memo(({ size, color, x, y, delay }: any) => (
  <div
    className="absolute rounded-full opacity-10 blur-xl pointer-events-none animate-pulse"
    style={{
      width: size,
      height: size,
      left: `${x}%`,
      top: `${y}%`,
      background: `radial-gradient(circle, ${color}, transparent)`,
      animationDelay: `${delay}s`,
      animationDuration: `${4 + Math.random() * 2}s`
    }}
  />
))

// Mood-aware avatar
const MoodAvatar = React.memo(({ mood, isTyping }: any) => {
  const moodConfig = useMemo(() => ({
    happy: { glow: 'ring-yellow-300/50', bg: 'from-yellow-400 to-orange-500', emoji: '😊' },
    sad: { glow: 'ring-blue-300/50', bg: 'from-blue-400 to-indigo-500', emoji: '😢' },
    anxious: { glow: 'ring-purple-300/50', bg: 'from-purple-400 to-pink-500', emoji: '😰' },
    angry: { glow: 'ring-red-300/50', bg: 'from-red-400 to-orange-500', emoji: '😠' },
    tired: { glow: 'ring-gray-300/50', bg: 'from-gray-400 to-slate-500', emoji: '😴' },
    calm: { glow: 'ring-green-300/50', bg: 'from-green-400 to-teal-500', emoji: '😌' },
    default: { glow: 'ring-blue-300/50', bg: 'from-blue-500 to-purple-600', emoji: '🤖' }
  }), [])

  const config = moodConfig[mood as keyof typeof moodConfig] || moodConfig.default

  return (
    <Avatar className={`w-10 h-10 md:w-12 md:h-12 ring-2 ${config.glow} shadow-lg transition-all duration-300 ${isTyping ? 'animate-pulse' : ''}`}>
      <AvatarFallback className={`bg-gradient-to-br ${config.bg} text-white text-sm md:text-lg`}>
        {config.emoji}
      </AvatarFallback>
    </Avatar>
  )
})

// Enhanced message component
const ChatMessage = React.memo(({ message, isUser, mood, onQuickReply }: any) => {
  const [showQuickReplies, setShowQuickReplies] = useState(false)

  const quickReplies = useMemo(() => {
    if (isUser || !message.content.includes('?')) return []
    return ['Tell me more', 'I need support', 'That helps', 'Not right now']
  }, [message.content, isUser])

  useEffect(() => {
    if (quickReplies.length > 0) {
      const timer = setTimeout(() => setShowQuickReplies(true), 1000)
      return () => clearTimeout(timer)
    }
  }, [quickReplies.length])

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4 md:mb-6 group animate-fadeIn`}>
      <div className={`flex items-end space-x-2 md:space-x-3 max-w-[85%] md:max-w-[80%] ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
        {!isUser && <MoodAvatar mood={mood} isTyping={false} />}
        
        <div className="relative">
          <Card className={`
            p-3 md:p-4 backdrop-blur-xl border shadow-lg transition-all duration-300 hover:scale-[1.02]
            ${isUser 
              ? 'bg-gradient-to-br from-blue-600/90 to-purple-700/90 text-white border-blue-400/20' 
              : 'bg-white/90 backdrop-blur-xl border-gray-200/30 text-gray-800'}
            ${isUser ? 'rounded-3xl rounded-br-lg' : 'rounded-3xl rounded-bl-lg'}
          `}>
            <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
            
            <div className="flex items-center justify-between mt-2">
              <span className={`text-xs ${isUser ? 'text-white/70' : 'text-gray-500'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {!isUser && (
                <div className="flex items-center space-x-1 text-blue-600">
                  <Sparkles className="w-3 h-3" />
                  <span className="text-xs font-medium">Dr. Sage</span>
                </div>
              )}
            </div>
          </Card>
          
          {/* Quick Reply Buttons */}
          {showQuickReplies && quickReplies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 animate-slideUp">
              {quickReplies.map((reply, idx) => (
                <Button
                  key={idx}
                  variant="ghost"
                  size="sm"
                  onClick={() => onQuickReply?.(reply)}
                  className="bg-blue-50/80 hover:bg-blue-100/80 text-blue-700 border border-blue-200/50 rounded-full text-xs md:text-sm transition-all duration-200 hover:scale-105"
                >
                  {reply}
                </Button>
              ))}
            </div>
          )}
        </div>
        
        {isUser && (
          <Avatar className="w-10 h-10 md:w-12 md:h-12 ring-2 ring-purple-300/50 shadow-lg">
            <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-600 text-white text-sm md:text-lg">
              U
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  )
})

// Simplified sidebar
const Sidebar = React.memo(({ isOpen, onClose, onThemeChange, isDarkMode, stats }: any) => (
  <div className={`
    fixed inset-y-0 left-0 z-50 w-80 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-r border-gray-200/30 dark:border-gray-700/30
    transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0
    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
  `}>
    <div className="flex flex-col h-full p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-gray-800 dark:text-white text-lg">Dr. Sage</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">AI Companion</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="lg:hidden"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Stats */}
      <div className="bg-gradient-to-r from-blue-50/80 to-purple-50/80 dark:from-blue-900/20 dark:to-purple-900/20 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-blue-200/30 dark:border-blue-700/30">
        <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
          <Activity className="w-4 h-4 mr-2" />
          Session Stats
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Messages</span>
            <span className="font-medium text-blue-600 dark:text-blue-400">{stats.messages}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Duration</span>
            <span className="font-medium text-purple-600 dark:text-purple-400">{stats.duration}m</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2 flex-1">
        <Button className="w-full justify-start bg-white/50 dark:bg-gray-800/50 hover:bg-white/70 dark:hover:bg-gray-700/50 border-gray-200/50 dark:border-gray-600/50 text-gray-700 dark:text-gray-300">
          <MessageSquare className="w-4 h-4 mr-2" />
          New Session
        </Button>
        <Button className="w-full justify-start bg-white/50 dark:bg-gray-800/50 hover:bg-white/70 dark:hover:bg-gray-700/50 border-gray-200/50 dark:border-gray-600/50 text-gray-700 dark:text-gray-300">
          <Settings className="w-4 h-4 mr-2" />
          Preferences
        </Button>
      </div>

      {/* Theme Toggle */}
      <Button
        onClick={onThemeChange}
        className="w-full justify-start bg-white/50 dark:bg-gray-800/50 hover:bg-white/70 dark:hover:bg-gray-700/50 border-gray-200/50 dark:border-gray-600/50 text-gray-700 dark:text-gray-300"
      >
        {isDarkMode ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
        {isDarkMode ? 'Light Mode' : 'Dark Mode'}
      </Button>
    </div>
  </div>
))

// Main component
export default function StreamlinedAITherapy() {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      content: 'Hello! I\'m Dr. Sage, your caring AI companion. I\'m here to listen and support you. How are you feeling today? 💙',
      sender: 'ai',
      timestamp: new Date(),
      mood: 'calm'
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(true)
  const [currentMood, setCurrentMood] = useState('calm')
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [error, setError] = useState('')
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const sessionStartRef = useRef(Date.now())
  
  const [stats, setStats] = useState({
    messages: 1,
    duration: 0
  })

  // Background orbs configuration
  const backgroundOrbs = useMemo(() => [
    { size: 400, color: '#3B82F6', x: 10, y: 20, delay: 0 },
    { size: 300, color: '#8B5CF6', x: 70, y: 60, delay: 1 },
    { size: 350, color: '#EC4899', x: 40, y: 10, delay: 2 },
    { size: 250, color: '#10B981', x: 80, y: 80, delay: 1.5 }
  ], [])

  // Auto-scroll and session timer
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const timer = setInterval(() => {
      setStats(prev => ({
        ...prev,
        duration: Math.floor((Date.now() - sessionStartRef.current) / 60000)
      }))
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  // Speech recognition setup
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInputMessage(transcript)
        setIsListening(false)
      }
      
      recognition.onerror = () => {
        setIsListening(false)
        setError('Voice recognition failed. Please try typing.')
        setTimeout(() => setError(''), 3000)
      }
      
      recognitionRef.current = recognition
    }
  }, [])

  // Mood detection
  const detectMood = useCallback((text: string) => {
    const lower = text.toLowerCase()
    if (lower.match(/happy|good|great|wonderful|amazing|excited|joy/)) return 'happy'
    if (lower.match(/sad|depressed|down|awful|terrible|miserable/)) return 'sad'
    if (lower.match(/anxious|worried|nervous|scared|stress|panic/)) return 'anxious'
    if (lower.match(/angry|frustrated|mad|furious|annoyed/)) return 'angry'
    if (lower.match(/tired|exhausted|drained|weary|burnt/)) return 'tired'
    return 'calm'
  }, [])

  // AI response generation
  const generateAIResponse = useCallback(async (userMessage: string, userMood: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500))
    
    const responses = {
      happy: [
        "I can hear the joy in your words! 😊 That's wonderful. What brought you this happiness today?",
        "Your positive energy is beautiful! ✨ I love hearing when you're doing well. Tell me more about what's going right.",
        "This is so lovely to hear! 🌟 How can we build on these positive feelings you're experiencing?"
      ],
      sad: [
        "I hear the pain in your words, and I want you to know that what you're feeling is completely valid. 💙 You're not alone in this. Can you tell me what's weighing on your heart?",
        "Thank you for trusting me with your feelings. 🤗 It takes courage to share when you're struggling. What's been most difficult for you lately?",
        "I'm here with you in this difficult moment. 💝 Your feelings matter, and so do you. Would it help to talk about what's underneath these emotions?"
      ],
      anxious: [
        "I can sense your worry, and I want you to know you're safe here with me. 💙 Let's take this one step at a time. What's making you feel anxious right now?",
        "Anxiety can feel overwhelming, but you're being so brave by reaching out. 🌟 Let's breathe together. Can you tell me what thoughts are racing through your mind?",
        "I understand how frightening anxiety can feel. 🤗 You're not alone in this. What would help you feel more grounded right now?"
      ],
      angry: [
        "I can hear your frustration, and those feelings make complete sense. 💪 Anger often tells us something important. What's causing these intense feelings?",
        "Your anger is valid, and I'm glad you're expressing it here safely. 🔥 Sometimes there's hurt underneath anger. What do you think might be going on deeper?",
        "It sounds like you're dealing with something really challenging. 💙 I'm here to listen. What's been making you feel this way?"
      ],
      tired: [
        "I can hear how exhausted you are. 💙 That takes real strength to acknowledge. What's been draining your energy lately?",
        "Being this tired can feel overwhelming. 🌙 Sometimes rest is exactly what we need. What kind of support would help you right now?",
        "Your exhaustion is completely valid. 🤗 You've been carrying a lot. What would help you feel more restored?"
      ],
      calm: [
        "Thank you for being here and sharing with me. 💙 I'm curious about what's on your mind today.",
        "I appreciate your openness. 🌟 What would be most helpful for us to explore together right now?",
        "I'm here to listen and support you. 💝 What's been most present in your thoughts lately?"
      ]
    }
    
    const moodResponses = responses[userMood as keyof typeof responses] || responses.calm
    return moodResponses[Math.floor(Math.random() * moodResponses.length)]
  }, [])

  // Type AI message
  const typeAIMessage = useCallback(async (content: string, mood: string) => {
    const id = Date.now().toString()
    setMessages(prev => [...prev, { id, content: '', sender: 'ai', timestamp: new Date(), mood }])
    
    let currentContent = ''
    const words = content.split(' ')
    
    for (let i = 0; i < words.length; i++) {
      currentContent += (i > 0 ? ' ' : '') + words[i]
      setMessages(prev => prev.map(m => m.id === id ? { ...m, content: currentContent } : m))
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    // Text-to-speech
    if (isSpeaking && 'speechSynthesis' in window) {
      const cleanContent = content.replace(/[😊✨🌟💙🤗💝💪🔥🌙]/g, '')
      const utterance = new SpeechSynthesisUtterance(cleanContent)
      utterance.rate = 0.9
      utterance.pitch = 1.1
      window.speechSynthesis.speak(utterance)
    }
  }, [isSpeaking])

  // Send message
  const handleSendMessage = useCallback(async () => {
    if (!inputMessage.trim()) return
    
    const userMood = detectMood(inputMessage)
    const userMessage = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date(),
      mood: userMood
    }
    
    setMessages(prev => [...prev, userMessage])
    setCurrentMood(userMood)
    setInputMessage('')
    setIsTyping(true)
    setError('')
    
    setStats(prev => ({ ...prev, messages: prev.messages + 1 }))
    
    try {
      const aiResponse = await generateAIResponse(inputMessage.trim(), userMood)
      const aiMood = detectMood(aiResponse)
      await typeAIMessage(aiResponse, aiMood)
    } catch (error) {
      await typeAIMessage("I'm having trouble responding right now, but I'm still here with you. Please try again. 💙", 'calm')
      setError('Connection issue - please try again')
      setTimeout(() => setError(''), 3000)
    } finally {
      setIsTyping(false)
    }
  }, [inputMessage, detectMood, generateAIResponse, typeAIMessage])

  // Quick reply handler
  const handleQuickReply = useCallback((reply: string) => {
    setInputMessage(reply)
    setTimeout(handleSendMessage, 100)
  }, [handleSendMessage])

  // Voice toggle
  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError('Voice recognition not supported')
      setTimeout(() => setError(''), 3000)
      return
    }
    
    if (isListening) {
      recognitionRef.current.stop()
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }, [isListening])

  // Keyboard handling
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }, [handleSendMessage])

  return (
    <div className={`min-h-screen transition-colors duration-500 ${
      isDarkMode 
        ? 'dark bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    } relative overflow-hidden`}>
      
      {/* Optimized Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {backgroundOrbs.map((orb, idx) => (
          <FloatingOrb key={idx} {...orb} />
        ))}
        
        {/* Subtle overlay for better text contrast */}
        <div className="absolute inset-0 bg-white/5 dark:bg-black/10" />
      </div>

      {/* Error Toast */}
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2">
          <span className="text-sm">{error}</span>
          <Button variant="ghost" size="sm" onClick={() => setError('')}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      <div className="relative z-10 flex h-screen">
        {/* Responsive Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onThemeChange={() => setIsDarkMode(!isDarkMode)}
          isDarkMode={isDarkMode}
          stats={stats}
        />

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/30 dark:border-gray-700/30 p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden text-gray-700 dark:text-gray-300"
                >
                  <Menu className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="hidden sm:flex text-gray-700 dark:text-gray-300">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
                
                <div className="flex items-center space-x-3">
                  <MoodAvatar mood={currentMood} isTyping={isTyping} />
                  <div className="hidden sm:block">
                    <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      Dr. Sage AI
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                      <Shield className="w-3 h-3 mr-1" />
                      Your Safe Space 💙
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsSpeaking(!isSpeaking)}
                  className={`${isSpeaking ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}
                >
                  {isSpeaking ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
                <Button variant="ghost" size="sm" className="hidden sm:flex text-gray-700 dark:text-gray-300">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-1">
            {messages.map((message: any) => (
              <ChatMessage
                key={message.id}
                message={message}
                isUser={message.sender === 'user'}
                mood={message.mood}
                onQuickReply={handleQuickReply}
              />
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start mb-4 md:mb-6 animate-fadeIn">
                <div className="flex items-center space-x-2 md:space-x-3">
                  <MoodAvatar mood={currentMood} isTyping={true} />
                  <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-3xl rounded-bl-lg px-4 md:px-6 py-3 md:py-4 shadow-lg border border-gray-200/30 dark:border-gray-700/30">
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-1">
                        {[...Array(3)].map((_, i) => (
                          <div
                            key={i}
                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                            style={{ animationDelay: `${i * 150}ms` }}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">Dr. Sage is thinking...</span>
                      <Heart className="w-4 h-4 text-pink-400 animate-pulse" />
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-t border-gray-200/30 dark:border-gray-700/30 p-4 md:p-6">
            {/* Input Controls */}
            <div className="flex items-end space-x-3">
              {/* Voice Input */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleListening}
                className={`p-2 md:p-3 rounded-xl transition-all duration-300 ${
                  isListening 
                    ? 'bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 animate-pulse' 
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {isListening ? <Mic className="w-4 h-4 md:w-5 md:h-5" /> : <MicOff className="w-4 h-4 md:w-5 md:h-5" />}
              </Button>

              {/* Text Input */}
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Share what's on your mind... I'm here to listen 💙"
                  className="w-full py-3 md:py-4 px-4 md:px-6 pr-12 md:pr-16 rounded-2xl bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-gray-300/50 dark:border-gray-600/50 placeholder-gray-500 dark:placeholder-gray-400 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400/50 transition-all duration-300 text-sm md:text-base"
                  disabled={isTyping}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isTyping}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <Send className="w-3 h-3 md:w-4 md:h-4 text-white" />
                </Button>
              </div>
            </div>

            {/* Input Footer */}
            <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-4">
                <span className="flex items-center">
                  <Shield className="w-3 h-3 mr-1" />
                  Private & Secure
                </span>
                <span className="hidden sm:flex items-center">
                  <Heart className="w-3 h-3 mr-1 text-pink-400" />
                  Empathetic AI
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {isListening && (
                  <span className="flex items-center text-red-500 animate-pulse">
                    <div className="w-2 h-2 bg-red-500 rounded-full mr-1" />
                    Listening...
                  </span>
                )}
                <span className="hidden sm:inline">{inputMessage.length}/500</span>
              </div>
            </div>

            {/* Quick Help */}
            <div className="mt-2 text-center">
              <div className="text-xs text-gray-400 dark:text-gray-500">
                Press Enter to send • {recognitionRef.current ? 'Voice supported 🎤' : 'Type your thoughts'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-slideUp {
          animation: slideUp 0.4s ease-out;
        }
        
        /* Smooth scrolling */
        .overflow-y-auto {
          scroll-behavior: smooth;
        }
        
        /* Focus styles for accessibility */
        button:focus-visible {
          outline: 2px solid #3B82F6;
          outline-offset: 2px;
        }
        
        input:focus-visible {
          outline: 2px solid #3B82F6;
          outline-offset: 2px;
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
          
          .animate-bounce {
            animation: none !important;
          }
          
          .animate-pulse {
            animation: none !important;
          }
        }
        
        /* Mobile optimizations */
        @media (max-width: 640px) {
          .backdrop-blur-xl {
            backdrop-filter: blur(8px);
          }
        }
        
        /* Dark mode refinements */
        .dark .bg-white\/90 {
          background-color: rgba(31, 41, 55, 0.9);
        }
        
        .dark .bg-white\/80 {
          background-color: rgba(31, 41, 55, 0.8);
        }
        
        .dark .border-gray-200\/30 {
          border-color: rgba(107, 114, 128, 0.3);
        }
        
        /* Improved text contrast */
        .bg-gradient-to-br.from-blue-50 {
          background: linear-gradient(135deg, 
            rgba(239, 246, 255, 0.8) 0%, 
            rgba(238, 242, 255, 0.8) 50%, 
            rgba(243, 232, 255, 0.8) 100%
          );
        }
        
        .dark .bg-gradient-to-br.from-gray-900 {
          background: linear-gradient(135deg, 
            rgba(17, 24, 39, 0.95) 0%, 
            rgba(30, 58, 138, 0.9) 50%, 
            rgba(88, 28, 135, 0.9) 100%
          );
        }
      `}</style>
    </div>
  )
}
