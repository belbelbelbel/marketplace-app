"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"
import { geminiAI } from "./gemini-ai"
import { useFirebaseServices } from "./firebase-context"

export interface ChatMessage {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
  storeId?: string
}

export interface ChatSession {
  id: string
  storeId: string
  storeName: string
  messages: ChatMessage[]
  isActive: boolean
  lastActivity: Date
}

export interface FAQItem {
  id: string
  question: string
  answer: string
  category: string
  popularity: number
  storeId?: string
  tags: string[]
  lastUpdated: Date
}

interface ChatContextType {
  sessions: ChatSession[]
  activeSession: ChatSession | null
  isLoading: boolean
  startChat: (storeId: string, storeName: string) => ChatSession
  sendMessage: (sessionId: string, content: string) => Promise<void>
  setActiveSession: (session: ChatSession | null) => void
  getChatHistory: (storeId: string) => ChatSession[]
  generateFAQs: (storeId: string) => Promise<FAQItem[]>
  searchFAQs: (query: string, storeId?: string) => FAQItem[]
  getFAQsByCategory: (category: string, storeId?: string) => FAQItem[]
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [faqs, setFaqs] = useState<FAQItem[]>([])
  const { firestore, isReady } = useFirebaseServices()

  const startChat = useCallback((storeId: string, storeName: string): ChatSession => {
    const newSession: ChatSession = {
      id: `chat-${Date.now()}`,
      storeId,
      storeName,
      messages: [
        {
          id: `msg-${Date.now()}`,
          content: `Hello! I'm the AI assistant for ${storeName}. How can I help you today?`,
          role: "assistant",
          timestamp: new Date(),
          storeId,
        },
      ],
      isActive: true,
      lastActivity: new Date(),
    }

    setSessions((prev) => [...prev, newSession])
    setActiveSession(newSession)
    return newSession
  }, [])

  const sendMessage = useCallback(
    async (sessionId: string, content: string) => {
      setIsLoading(true)

      const userMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        content,
        role: "user",
        timestamp: new Date(),
      }

      setSessions((prev) =>
        prev.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: [...session.messages, userMessage],
                lastActivity: new Date(),
              }
            : session,
        ),
      )

      try {
        const session = sessions.find((s) => s.id === sessionId)
        const storeContext = session ? { storeId: session.storeId, storeName: session.storeName } : undefined

        const messages = session?.messages || []
        const aiResponse = await geminiAI.generateResponse([...messages, userMessage], storeContext)

        const assistantMessage: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          content: aiResponse,
          role: "assistant",
          timestamp: new Date(),
        }

        setSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  messages: [...session.messages, assistantMessage],
                  lastActivity: new Date(),
                }
              : session,
          ),
        )
      } catch (error) {
        console.error("[Chat] Error generating AI response:", error)
        const fallbackResponse = generateSimulatedResponse(content)
        const assistantMessage: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          content: fallbackResponse,
          role: "assistant",
          timestamp: new Date(),
        }

        setSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  messages: [...session.messages, assistantMessage],
                  lastActivity: new Date(),
                }
              : session,
          ),
        )
      }

      setIsLoading(false)
    },
    [sessions],
  )

  const generateFAQs = useCallback(async (storeId: string): Promise<FAQItem[]> => {
    try {
      const storeContext = { storeId }
      const generatedFAQs = await geminiAI.generateFAQs(storeContext)

      setFaqs((prev) => {
        const filtered = prev.filter((faq) => faq.storeId !== storeId)
        return [...filtered, ...generatedFAQs.map((faq) => ({ ...faq, storeId }))]
      })

      return generatedFAQs
    } catch (error) {
      console.error("[Chat] Error generating FAQs:", error)
      return []
    }
  }, [])

  const searchFAQs = useCallback(
    (query: string, storeId?: string): FAQItem[] => {
      const searchTerms = query.toLowerCase().split(" ")

      return faqs
        .filter((faq) => !storeId || faq.storeId === storeId)
        .filter((faq) =>
          searchTerms.some(
            (term) =>
              faq.question.toLowerCase().includes(term) ||
              faq.answer.toLowerCase().includes(term) ||
              faq.tags.some((tag) => tag.toLowerCase().includes(term)),
          ),
        )
        .sort((a, b) => b.popularity - a.popularity)
    },
    [faqs],
  )

  const getFAQsByCategory = useCallback(
    (category: string, storeId?: string): FAQItem[] => {
      return faqs
        .filter((faq) => !storeId || faq.storeId === storeId)
        .filter((faq) => faq.category.toLowerCase() === category.toLowerCase())
        .sort((a, b) => b.popularity - a.popularity)
    },
    [faqs],
  )

  const getChatHistory = useCallback(
    (storeId: string) => {
      return sessions.filter((session) => session.storeId === storeId)
    },
    [sessions],
  )

  return (
    <ChatContext.Provider
      value={{
        sessions,
        activeSession,
        isLoading,
        startChat,
        sendMessage,
        setActiveSession,
        getChatHistory,
        generateFAQs,
        searchFAQs,
        getFAQsByCategory,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider")
  }
  return context
}

function generateSimulatedResponse(userMessage: string): string {
  const message = userMessage.toLowerCase()

  if (message.includes("price") || message.includes("cost") || message.includes("expensive")) {
    return "I'd be happy to help you with pricing information! Our products are competitively priced and we often have special offers. Would you like me to check for any current discounts on specific items?"
  }

  if (message.includes("shipping") || message.includes("delivery")) {
    return "We offer several shipping options including standard (3-5 business days) and express (1-2 business days) delivery. Shipping is free on orders over $50. Would you like me to calculate shipping costs for your location?"
  }

  if (message.includes("return") || message.includes("refund")) {
    return "We have a 30-day return policy for most items. Items must be in original condition with tags attached. I can help you start a return process or answer any specific questions about our return policy."
  }

  if (message.includes("product") || message.includes("item")) {
    return "I can help you find the perfect product! Could you tell me more about what you're looking for? I can provide details about features, availability, and help you compare different options."
  }

  if (message.includes("hello") || message.includes("hi") || message.includes("hey")) {
    return "Hello! Welcome to our store. I'm here to help you with any questions about our products, shipping, returns, or anything else you need assistance with. What can I help you find today?"
  }

  if (message.includes("thank") || message.includes("thanks")) {
    return "You're very welcome! I'm glad I could help. Is there anything else you'd like to know about our products or services?"
  }

  const defaultResponses = [
    "That's a great question! Let me help you with that. Could you provide a bit more detail so I can give you the most accurate information?",
    "I understand what you're asking about. Based on our store's offerings, I'd recommend checking out our featured products section. Would you like me to guide you there?",
    "Thanks for reaching out! I'm here to make your shopping experience as smooth as possible. What specific information can I help you find?",
    "I'd be happy to assist you with that! Our store has a wide range of options. Could you tell me more about your preferences or requirements?",
  ]

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
}
