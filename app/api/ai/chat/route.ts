import { type NextRequest, NextResponse } from "next/server"

interface ChatMessage {
  role: "user" | "assistant" | "system"
  content: string
  timestamp: Date
}

interface GeminiConfig {
  apiKey: string
  model: string
}

class ServerGeminiAI {
  private config: GeminiConfig
  private baseUrl = "https://generativelanguage.googleapis.com/v1beta"

  constructor() {
    this.config = {
      apiKey: process.env.GEMINI_API_KEY || "",
      model: "gemini-pro",
    }
  }

  async generateResponse(messages: ChatMessage[], context?: any): Promise<string> {
    if (!this.config.apiKey) {
      return this.getMockResponse(messages[messages.length - 1]?.content || "")
    }

    try {
      const response = await fetch(
        `${this.baseUrl}/models/${this.config.model}:generateContent?key=${this.config.apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: this.buildPrompt(messages, context),
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 1024,
            },
          }),
        },
      )

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`)
      }

      const data = await response.json()
      return data.candidates[0]?.content?.parts[0]?.text || "I apologize, but I couldn't generate a response."
    } catch (error) {
      console.error("[Gemini AI] Error:", error)
      return this.getMockResponse(messages[messages.length - 1]?.content || "")
    }
  }

  private buildPrompt(messages: ChatMessage[], context?: any): string {
    const systemPrompt = `You are a helpful AI assistant for a sophisticated marketplace platform. You help customers with:
    - Product recommendations and information
    - Order tracking and support
    - Store policies and procedures
    - General shopping assistance
    
    Be friendly, professional, and concise. If you need to escalate to a human agent, suggest that option.
    
    ${context ? `Store Context: ${JSON.stringify(context)}` : ""}`

    const conversation = messages
      .map((msg) => `${msg.role === "user" ? "Customer" : "Assistant"}: ${msg.content}`)
      .join("\n")

    return `${systemPrompt}\n\nConversation:\n${conversation}\n\nAssistant:`
  }

  private getMockResponse(userMessage: string): string {
    const message = userMessage.toLowerCase()

    if (message.includes("order") || message.includes("track")) {
      return "I can help you track your order! Please provide your order number, and I'll get the latest status for you. You can also check your order history in your account dashboard."
    }

    if (message.includes("return") || message.includes("refund")) {
      return "Our return policy allows returns within 30 days of purchase. Items must be in original condition. Would you like me to start a return request for you, or would you prefer to speak with a human agent?"
    }

    if (message.includes("product") || message.includes("recommend")) {
      return "I'd be happy to help you find the perfect product! Could you tell me more about what you're looking for? I can provide personalized recommendations based on your preferences."
    }

    if (message.includes("shipping") || message.includes("delivery")) {
      return "We offer several shipping options including standard (3-5 days), express (1-2 days), and same-day delivery in select areas. Shipping costs are calculated at checkout based on your location."
    }

    return "Thank you for your question! I'm here to help with any inquiries about products, orders, shipping, or returns. How can I assist you today?"
  }
}

const serverGeminiAI = new ServerGeminiAI()

export async function POST(request: NextRequest) {
  try {
    const { messages, context } = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 })
    }

    const response = await serverGeminiAI.generateResponse(messages, context)

    return NextResponse.json({ response })
  } catch (error) {
    console.error("[AI Chat API] Error:", error)
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 })
  }
}
