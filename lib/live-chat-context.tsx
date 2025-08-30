"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { useFirebaseServices } from "./firebase-context"
import { useAuth } from "./auth-context"

export type ChatStatus = "ai" | "escalated" | "agent-assigned" | "resolved"
export type AgentStatus = "online" | "busy" | "offline"

export interface Agent {
  id: string
  name: string
  email: string
  avatar?: string
  status: AgentStatus
  specialties: string[]
  currentChats: number
  maxChats: number
  rating: number
  responseTime: number // in seconds
}

export interface LiveChatMessage {
  id: string
  content: string
  sender: "customer" | "ai" | "agent" | "system"
  senderName: string
  timestamp: Date
  attachments?: string[]
}

export interface LiveChatSession {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  storeId: string
  storeName: string
  status: ChatStatus
  assignedAgent?: Agent
  messages: LiveChatMessage[]
  escalationReason?: string
  priority: "low" | "medium" | "high"
  tags: string[]
  satisfaction?: number
  createdAt: Date
  updatedAt: Date
  resolvedAt?: Date
}

interface LiveChatContextType {
  sessions: LiveChatSession[]
  agents: Agent[]
  activeSession: LiveChatSession | null
  isLoading: boolean
  startChat: (storeId: string, storeName: string) => LiveChatSession
  sendMessage: (sessionId: string, content: string, sender: "customer" | "agent") => Promise<void>
  escalateToHuman: (sessionId: string, reason: string) => Promise<void>
  assignAgent: (sessionId: string, agentId: string) => Promise<void>
  resolveChat: (sessionId: string, satisfaction?: number) => Promise<void>
  setActiveSession: (session: LiveChatSession | null) => void
  getAvailableAgents: () => Agent[]
  updateAgentStatus: (agentId: string, status: AgentStatus) => Promise<void>
}

const LiveChatContext = createContext<LiveChatContextType | undefined>(undefined)

export function LiveChatProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<LiveChatSession[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [activeSession, setActiveSession] = useState<LiveChatSession | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { firestore, isReady } = useFirebaseServices()
  const { user } = useAuth()

  // Initialize with mock agents
  useEffect(() => {
    const mockAgents: Agent[] = [
      {
        id: "agent-1",
        name: "Sarah Johnson",
        email: "sarah@support.com",
        avatar: "/placeholder.svg?height=40&width=40",
        status: "online",
        specialties: ["General Support", "Orders", "Returns"],
        currentChats: 2,
        maxChats: 5,
        rating: 4.9,
        responseTime: 45,
      },
      {
        id: "agent-2",
        name: "Mike Chen",
        email: "mike@support.com",
        avatar: "/placeholder.svg?height=40&width=40",
        status: "online",
        specialties: ["Technical Support", "Products", "Billing"],
        currentChats: 1,
        maxChats: 4,
        rating: 4.8,
        responseTime: 60,
      },
      {
        id: "agent-3",
        name: "Emma Davis",
        email: "emma@support.com",
        avatar: "/placeholder.svg?height=40&width=40",
        status: "busy",
        specialties: ["VIP Support", "Complex Issues"],
        currentChats: 3,
        maxChats: 3,
        rating: 4.95,
        responseTime: 30,
      },
    ]
    setAgents(mockAgents)
  }, [])

  const startChat = useCallback(
    (storeId: string, storeName: string): LiveChatSession => {
      const newSession: LiveChatSession = {
        id: `chat-${Date.now()}`,
        customerId: user?.id || "anonymous",
        customerName: user?.name || "Guest",
        customerEmail: user?.email || "",
        storeId,
        storeName,
        status: "ai",
        messages: [
          {
            id: `msg-${Date.now()}`,
            content: `Hello! I'm the AI assistant for ${storeName}. How can I help you today? If you need more personalized assistance, I can connect you with one of our human agents.`,
            sender: "ai",
            senderName: "AI Assistant",
            timestamp: new Date(),
          },
        ],
        priority: "medium",
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setSessions((prev) => [...prev, newSession])
      setActiveSession(newSession)
      return newSession
    },
    [user],
  )

  const sendMessage = useCallback(
    async (sessionId: string, content: string, sender: "customer" | "agent"): Promise<void> => {
      setIsLoading(true)

      const message: LiveChatMessage = {
        id: `msg-${Date.now()}`,
        content,
        sender,
        senderName: sender === "customer" ? "You" : "Agent",
        timestamp: new Date(),
      }

      setSessions((prev) =>
        prev.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                messages: [...session.messages, message],
                updatedAt: new Date(),
              }
            : session,
        ),
      )

      // If it's a customer message and chat is still AI-handled, generate AI response
      if (sender === "customer") {
        const session = sessions.find((s) => s.id === sessionId)
        if (session?.status === "ai") {
          // Simulate AI response delay
          await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

          const aiResponse = generateAIResponse(content, session)
          const aiMessage: LiveChatMessage = {
            id: `msg-${Date.now() + 1}`,
            content: aiResponse,
            sender: "ai",
            senderName: "AI Assistant",
            timestamp: new Date(),
          }

          setSessions((prev) =>
            prev.map((s) =>
              s.id === sessionId
                ? {
                    ...s,
                    messages: [...s.messages, aiMessage],
                    updatedAt: new Date(),
                  }
                : s,
            ),
          )
        }
      }

      setIsLoading(false)
    },
    [sessions],
  )

  const escalateToHuman = useCallback(async (sessionId: string, reason: string): Promise<void> => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              status: "escalated",
              escalationReason: reason,
              priority: reason.toLowerCase().includes("urgent") ? "high" : "medium",
              messages: [
                ...session.messages,
                {
                  id: `msg-${Date.now()}`,
                  content: `Your chat has been escalated to a human agent. ${reason}. Please wait while we connect you with the next available agent.`,
                  sender: "system",
                  senderName: "System",
                  timestamp: new Date(),
                },
              ],
              updatedAt: new Date(),
            }
          : session,
      ),
    )

    // Auto-assign available agent
    const availableAgents = getAvailableAgents()
    if (availableAgents.length > 0) {
      const bestAgent = availableAgents.sort((a, b) => a.currentChats - b.currentChats)[0]
      setTimeout(() => assignAgent(sessionId, bestAgent.id), 2000)
    }
  }, [])

  const assignAgent = useCallback(
    async (sessionId: string, agentId: string): Promise<void> => {
      const agent = agents.find((a) => a.id === agentId)
      if (!agent) return

      setSessions((prev) =>
        prev.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                status: "agent-assigned",
                assignedAgent: agent,
                messages: [
                  ...session.messages,
                  {
                    id: `msg-${Date.now()}`,
                    content: `Hi! I'm ${agent.name}, and I'll be assisting you today. I've reviewed your conversation and I'm here to help resolve your issue. How can I assist you further?`,
                    sender: "agent",
                    senderName: agent.name,
                    timestamp: new Date(),
                  },
                ],
                updatedAt: new Date(),
              }
            : session,
        ),
      )

      // Update agent's current chat count
      setAgents((prev) => prev.map((a) => (a.id === agentId ? { ...a, currentChats: a.currentChats + 1 } : a)))
    },
    [agents],
  )

  const resolveChat = useCallback(async (sessionId: string, satisfaction?: number): Promise<void> => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === sessionId) {
          // Update agent's current chat count
          if (session.assignedAgent) {
            setAgents((prevAgents) =>
              prevAgents.map((a) =>
                a.id === session.assignedAgent?.id ? { ...a, currentChats: Math.max(0, a.currentChats - 1) } : a,
              ),
            )
          }

          return {
            ...session,
            status: "resolved",
            satisfaction,
            resolvedAt: new Date(),
            updatedAt: new Date(),
            messages: [
              ...session.messages,
              {
                id: `msg-${Date.now()}`,
                content: satisfaction
                  ? `Thank you for your feedback! This chat has been resolved. Rating: ${satisfaction}/5 stars.`
                  : "This chat has been resolved. Thank you for contacting us!",
                sender: "system",
                senderName: "System",
                timestamp: new Date(),
              },
            ],
          }
        }
        return session
      }),
    )
  }, [])

  const getAvailableAgents = useCallback((): Agent[] => {
    return agents.filter((agent) => agent.status === "online" && agent.currentChats < agent.maxChats)
  }, [agents])

  const updateAgentStatus = useCallback(async (agentId: string, status: AgentStatus): Promise<void> => {
    setAgents((prev) => prev.map((agent) => (agent.id === agentId ? { ...agent, status } : agent)))
  }, [])

  return (
    <LiveChatContext.Provider
      value={{
        sessions,
        agents,
        activeSession,
        isLoading,
        startChat,
        sendMessage,
        escalateToHuman,
        assignAgent,
        resolveChat,
        setActiveSession,
        getAvailableAgents,
        updateAgentStatus,
      }}
    >
      {children}
    </LiveChatContext.Provider>
  )
}

export function useLiveChat() {
  const context = useContext(LiveChatContext)
  if (context === undefined) {
    throw new Error("useLiveChat must be used within a LiveChatProvider")
  }
  return context
}

function generateAIResponse(userMessage: string, session: LiveChatSession): string {
  const message = userMessage.toLowerCase()

  // Check for escalation triggers
  if (
    message.includes("speak to human") ||
    message.includes("talk to agent") ||
    message.includes("human agent") ||
    message.includes("representative") ||
    message.includes("manager") ||
    message.includes("escalate")
  ) {
    return "I understand you'd like to speak with a human agent. Let me connect you with one of our support specialists who can provide more personalized assistance. Would you like me to escalate this conversation?"
  }

  if (message.includes("complex") || message.includes("complicated") || message.includes("difficult")) {
    return "This seems like a complex issue that might benefit from human expertise. I can connect you with one of our experienced agents who can provide detailed assistance. Would you like me to escalate this to a human agent?"
  }

  // Standard AI responses
  if (message.includes("order") || message.includes("track")) {
    return "I can help you track your order! Please provide your order number, and I'll get the latest status for you. If you need more detailed assistance, I can connect you with a human agent."
  }

  if (message.includes("return") || message.includes("refund")) {
    return "Our return policy allows returns within 30 days of purchase. Items must be in original condition. I can help you start a return request, or if you prefer more personalized assistance, I can connect you with a human agent."
  }

  if (message.includes("product") || message.includes("recommend")) {
    return "I'd be happy to help you find the perfect product! Could you tell me more about what you're looking for? For detailed product consultations, our human agents are also available."
  }

  return "Thank you for your message! I'm here to help with any questions about products, orders, shipping, or returns. If you need more personalized assistance, I can connect you with one of our human agents. How can I assist you today?"
}
