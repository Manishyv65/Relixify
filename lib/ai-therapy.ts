export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  mood?: string
  sessionId: string
}

export interface TherapySession {
  id: string
  title: string
  startTime: Date
  endTime?: Date
  messages: ChatMessage[]
  mood: string
  topics: string[]
  summary?: string
}

export const therapyPrompts = {
  greeting:
    "Hello! I'm here to provide a safe, supportive space for you to explore your thoughts and feelings. How are you feeling today?",
  moodCheck:
    "I notice you've been tracking your mood. Would you like to talk about what's been affecting how you feel lately?",
  coping:
    "It sounds like you're going through a challenging time. What coping strategies have you tried before, and how did they work for you?",
  reflection:
    "That's a lot to process. Take a moment to breathe. What stands out to you most about what you just shared?",
  validation: "Your feelings are completely valid. It takes courage to open up about these experiences.",
  closure: "As we wrap up, what's one thing you'd like to remember from our conversation today?",
  breathingExercise:
    "Let's try a simple breathing exercise together. Breathe in slowly for 4 counts, hold for 4, then exhale for 6. Focus on the rhythm and let your body relax with each breath.",
  gratitudePractice:
    "Gratitude can help shift our perspective. Can you think of three things, no matter how small, that you're grateful for today?",
  thoughtChallenge:
    "When we're struggling, our thoughts can become distorted. Let's examine this thought together. What evidence supports it? What evidence challenges it?",
  goalSetting:
    "Setting achievable goals can give us direction and hope. What's one small, specific goal you'd like to work toward this week?",
}

export const generateTherapyResponse = async (
  messages: ChatMessage[],
  userMood: string,
  moodContext?: string,
): Promise<string> => {
  const lastMessage = messages[messages.length - 1]
  const messageCount = messages.length
  const userMessages = messages.filter((m) => m.role === "user")
  const lastUserMessage = lastMessage.content.toLowerCase()

  // Analyze conversation patterns
  const hasEmotionalWords =
    /anxious|worried|sad|depressed|angry|frustrated|scared|overwhelmed|hopeless|lonely|stressed/.test(lastUserMessage)
  const hasPositiveWords = /happy|good|better|grateful|thankful|excited|proud|accomplished|peaceful/.test(
    lastUserMessage,
  )

  // Breathing exercise responses
  if (lastUserMessage.includes("breathing") || lastUserMessage.includes("breathe")) {
    return (
      therapyPrompts.breathingExercise +
      " How does that feel? Sometimes focusing on our breath can help ground us in the present moment."
    )
  }

  // Gratitude practice responses
  if (
    lastUserMessage.includes("gratitude") ||
    lastUserMessage.includes("grateful") ||
    lastUserMessage.includes("thankful")
  ) {
    return (
      therapyPrompts.gratitudePractice +
      " Practicing gratitude regularly can help rewire our brains to notice positive aspects of our lives, even during difficult times."
    )
  }

  // Thought challenging responses
  if (
    lastUserMessage.includes("negative thoughts") ||
    lastUserMessage.includes("thinking") ||
    lastUserMessage.includes("thoughts")
  ) {
    return (
      therapyPrompts.thoughtChallenge + " Remember, thoughts are not facts. They're mental events that come and go."
    )
  }

  // Goal setting responses
  if (lastUserMessage.includes("goal") || lastUserMessage.includes("want to") || lastUserMessage.includes("hope to")) {
    return (
      therapyPrompts.goalSetting +
      " Breaking larger goals into smaller steps makes them more manageable and increases our chances of success."
    )
  }

  // Mood-specific responses
  if (userMood === "struggling" || userMood === "low") {
    if (
      lastUserMessage.includes("suicide") ||
      lastUserMessage.includes("hurt myself") ||
      lastUserMessage.includes("end it all")
    ) {
      return "I'm really concerned about you right now. These feelings are serious, and you don't have to face them alone. Please reach out to a crisis helpline immediately: National Suicide Prevention Lifeline: 988. You matter, and there are people who want to help you through this."
    }

    if (hasEmotionalWords) {
      return "I can hear how much pain you're in right now. These feelings are overwhelming, but they are temporary. You've survived difficult times before, and you have the strength to get through this too. What has helped you cope in the past?"
    }
  }

  // Anxiety-specific responses
  if (lastUserMessage.includes("anxious") || lastUserMessage.includes("worried") || lastUserMessage.includes("panic")) {
    const anxietyResponses = [
      "Anxiety can feel overwhelming, but remember that it's your mind trying to protect you, even if it's not always helpful. Can you tell me what specifically is making you feel anxious right now?",
      "I hear that you're feeling anxious. Let's try to ground ourselves. Can you name 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste?",
      "Anxiety often comes with 'what if' thoughts. What are some of the worst-case scenarios your mind is creating? Let's examine how likely these really are.",
    ]
    return anxietyResponses[Math.floor(Math.random() * anxietyResponses.length)]
  }

  // Depression-specific responses
  if (
    lastUserMessage.includes("sad") ||
    lastUserMessage.includes("depressed") ||
    lastUserMessage.includes("empty") ||
    lastUserMessage.includes("hopeless")
  ) {
    const depressionResponses = [
      "Depression can make everything feel heavy and meaningless. Thank you for sharing this with me - that takes courage. What does a typical day look like for you right now?",
      "I hear the sadness in your words. Depression often tells us lies about ourselves and our worth. You are valuable, and your life has meaning, even when it doesn't feel that way.",
      "When we're depressed, even small tasks can feel impossible. What's one tiny thing you could do today to take care of yourself? It could be as simple as drinking a glass of water or stepping outside for a moment.",
    ]
    return depressionResponses[Math.floor(Math.random() * depressionResponses.length)]
  }

  // Anger-specific responses
  if (
    lastUserMessage.includes("angry") ||
    lastUserMessage.includes("frustrated") ||
    lastUserMessage.includes("mad") ||
    lastUserMessage.includes("furious")
  ) {
    const angerResponses = [
      "I can sense your frustration. Anger is often a secondary emotion - it can be protecting us from feeling hurt, disappointed, or powerless. What do you think might be underneath this anger?",
      "It sounds like you're really angry about this situation. Anger can be a signal that our boundaries have been crossed or our values challenged. What feels most important to you in this situation?",
      "Your anger is valid. Sometimes we need to feel it fully before we can move through it. What would it look like to express this anger in a healthy way?",
    ]
    return angerResponses[Math.floor(Math.random() * angerResponses.length)]
  }

  // Positive mood responses
  if (hasPositiveWords || userMood === "great" || userMood === "good") {
    const positiveResponses = [
      "I'm so glad to hear you're feeling good! It's wonderful when we can recognize and appreciate positive moments. What do you think is contributing to this positive mood?",
      "That's beautiful to hear. When we're feeling good, it can be helpful to notice what's working well in our lives. What would you like to explore or build on today?",
      "I love hearing the positivity in your words. These good feelings are just as important to acknowledge as the difficult ones. How can you carry this energy forward?",
    ]
    return positiveResponses[Math.floor(Math.random() * positiveResponses.length)]
  }

  // Relationship-focused responses
  if (
    lastUserMessage.includes("relationship") ||
    lastUserMessage.includes("partner") ||
    lastUserMessage.includes("friend") ||
    lastUserMessage.includes("family")
  ) {
    const relationshipResponses = [
      "Relationships can be both our greatest source of joy and our biggest challenge. What's been most difficult about this relationship lately?",
      "It sounds like this relationship is important to you. What do you value most about this connection, and what would you like to see change?",
      "Communication in relationships can be tricky. How do you typically express your needs and feelings with this person?",
    ]
    return relationshipResponses[Math.floor(Math.random() * relationshipResponses.length)]
  }

  // Work/stress responses
  if (
    lastUserMessage.includes("work") ||
    lastUserMessage.includes("job") ||
    lastUserMessage.includes("stress") ||
    lastUserMessage.includes("overwhelmed")
  ) {
    const workStressResponses = [
      "Work stress can really impact our overall well-being. What aspects of work are feeling most overwhelming right now?",
      "It sounds like you're carrying a heavy load. When we're overwhelmed, it can help to break things down. What feels most urgent versus what can wait?",
      "Stress at work can follow us home and affect other areas of our lives. How are you currently managing the boundary between work and personal time?",
    ]
    return workStressResponses[Math.floor(Math.random() * workStressResponses.length)]
  }

  // Sleep-related responses
  if (
    lastUserMessage.includes("sleep") ||
    lastUserMessage.includes("tired") ||
    lastUserMessage.includes("exhausted") ||
    lastUserMessage.includes("insomnia")
  ) {
    return "Sleep issues can really affect our mental health and daily functioning. Poor sleep often creates a cycle - we feel worse, which makes it harder to sleep, which makes us feel worse. What's your current sleep routine like? Are there specific thoughts or worries that keep you awake?"
  }

  // Self-care responses
  if (
    lastUserMessage.includes("self-care") ||
    lastUserMessage.includes("taking care") ||
    lastUserMessage.includes("myself")
  ) {
    return "Self-care is so important, and I'm glad you're thinking about it. True self-care isn't just bubble baths and face masks - it's about consistently doing things that support your physical, emotional, and mental well-being. What does self-care look like for you, and what barriers do you face in practicing it?"
  }

  // Progress and growth responses
  if (messageCount > 5 && userMessages.length > 3) {
    const progressResponses = [
      "I've noticed how thoughtfully you're engaging in our conversation. That kind of self-reflection is a real strength. What insights are you gaining about yourself?",
      "You're doing important work by being here and sharing so openly. What changes, even small ones, have you noticed in yourself lately?",
      "It takes courage to look at our inner world honestly. What would you say to someone else who was going through what you're experiencing?",
    ]
    return progressResponses[Math.floor(Math.random() * progressResponses.length)]
  }

  // Default supportive responses with more variety
  const defaultResponses = [
    "I appreciate you sharing that with me. Your experiences and feelings matter. Would you like to explore this further, or is there something else on your mind?",
    "Thank you for trusting me with this. I can hear how important this is to you. What feels most significant about what you just shared?",
    "I'm here with you in this. Sometimes just being heard and understood can be healing. What would be most helpful for you right now?",
    "Your willingness to be vulnerable and honest is really meaningful. What do you need most in this moment?",
    "I can sense there's a lot going on for you. Take your time - there's no rush. What feels most pressing to talk about?",
  ]

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
}

export const createNewSession = (): TherapySession => ({
  id: crypto.randomUUID(),
  title: `Session ${new Date().toLocaleDateString()}`,
  startTime: new Date(),
  messages: [],
  mood: "neutral",
  topics: [],
})

export const saveChatMessage = (
  sessionId: string,
  message: Omit<ChatMessage, "id" | "timestamp" | "sessionId">,
): ChatMessage => {
  const chatMessage: ChatMessage = {
    ...message,
    id: crypto.randomUUID(),
    timestamp: new Date(),
    sessionId,
  }

  // In a real app, this would save to a database
  const sessions = JSON.parse(localStorage.getItem("therapy-sessions") || "[]")
  const sessionIndex = sessions.findIndex((s: TherapySession) => s.id === sessionId)

  if (sessionIndex >= 0) {
    sessions[sessionIndex].messages.push(chatMessage)
    localStorage.setItem("therapy-sessions", JSON.stringify(sessions))
  }

  return chatMessage
}

export const detectCrisisKeywords = (message: string): boolean => {
  const crisisKeywords = [
    "suicide",
    "kill myself",
    "end it all",
    "don't want to live",
    "hurt myself",
    "self-harm",
    "cutting",
    "overdose",
    "jump off",
    "can't go on",
    "no point",
    "better off dead",
    "want to die",
  ]

  return crisisKeywords.some((keyword) => message.toLowerCase().includes(keyword))
}

export const getCrisisResources = () => ({
  immediate: {
    title: "Immediate Help",
    resources: [
      { name: "National Suicide Prevention Lifeline", contact: "988", available: "24/7" },
      { name: "Crisis Text Line", contact: "Text HOME to 741741", available: "24/7" },
      { name: "Emergency Services", contact: "911", available: "24/7" },
    ],
  },
  support: {
    title: "Additional Support",
    resources: [
      { name: "SAMHSA National Helpline", contact: "1-800-662-4357", available: "24/7" },
      { name: "National Alliance on Mental Illness", contact: "1-800-950-6264", available: "M-F 10am-10pm ET" },
      { name: "The Trevor Project (LGBTQ+)", contact: "1-866-488-7386", available: "24/7" },
    ],
  },
})

export const analyzeSessionPatterns = (sessions: TherapySession[]) => {
  const totalSessions = sessions.length
  const totalMessages = sessions.reduce((sum, session) => sum + session.messages.length, 0)
  const averageMessagesPerSession = totalMessages / totalSessions || 0

  const moodDistribution = sessions.reduce(
    (acc, session) => {
      acc[session.mood] = (acc[session.mood] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const commonTopics = sessions.reduce(
    (acc, session) => {
      session.topics.forEach((topic) => {
        acc[topic] = (acc[topic] || 0) + 1
      })
      return acc
    },
    {} as Record<string, number>,
  )

  return {
    totalSessions,
    totalMessages,
    averageMessagesPerSession: Math.round(averageMessagesPerSession),
    moodDistribution,
    commonTopics,
    lastSessionDate: sessions[sessions.length - 1]?.startTime,
  }
}
