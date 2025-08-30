interface ChatMessage {
  role: "user" | "assistant" | "system"
  content: string
  timestamp: Date
}

interface FAQItem {
  id: string
  question: string
  answer: string
  category: string
  popularity: number
}

export class GeminiAI {
  async generateResponse(messages: ChatMessage[], context?: any): Promise<string> {
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages,
          context,
        }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      return data.response || "I apologize, but I couldn't generate a response."
    } catch (error) {
      console.error("[Gemini AI] Error:", error)
      return this.getMockResponse(messages[messages.length - 1]?.content || "")
    }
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

  async generateFAQs(storeContext: any): Promise<FAQItem[]> {
    try {
      const response = await fetch("/api/ai/faq")

      if (!response.ok) {
        throw new Error(`FAQ API error: ${response.status}`)
      }

      const data = await response.json()
      return data.faqs || []
    } catch (error) {
      console.error("[FAQ Generation] Error:", error)
      // Return mock FAQs as fallback
      return [
        {
          id: "1",
          question: "What is your return policy?",
          answer: "We offer a 30-day return policy for all items in original condition.",
          category: "Returns",
          popularity: 95,
        },
        {
          id: "2",
          question: "How long does shipping take?",
          answer: "Standard shipping takes 3-5 business days, express shipping 1-2 days.",
          category: "Shipping",
          popularity: 88,
        },
      ]
    }
  }
}

export const geminiAI = new GeminiAI()
