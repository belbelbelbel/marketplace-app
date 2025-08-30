"use client"

export interface FirebaseUser {
  id: string
  name: string
  email: string
  role: "seller" | "buyer"
  avatar?: string
  isOnboarded: boolean
  createdAt: Date
  lastLoginAt: Date
}

export interface FirebaseStore {
  id: string
  ownerId: string
  name: string
  description: string
  logo?: string
  banner?: string
  category: string
  isActive: boolean
  settings: {
    allowReviews: boolean
    autoRespond: boolean
    businessHours: {
      start: string
      end: string
      timezone: string
    }
  }
  createdAt: Date
  updatedAt: Date
}

export interface FirebaseProduct {
  id: string
  storeId: string
  name: string
  description: string
  price: number
  images: string[]
  category: string
  tags: string[]
  inventory: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface FirebaseOrder {
  id: string
  customerId: string
  storeId: string
  items: {
    productId: string
    quantity: number
    price: number
  }[]
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  total: number
  shippingAddress: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  trackingNumber?: string
  createdAt: Date
  updatedAt: Date
}

export interface FirebaseChatSession {
  id: string
  storeId: string
  customerId: string
  messages: {
    id: string
    sender: "customer" | "ai" | "agent"
    content: string
    timestamp: Date
  }[]
  status: "active" | "resolved" | "escalated"
  escalatedToAgent?: string
  createdAt: Date
  updatedAt: Date
}

export interface FirebaseSupportTicket {
  id: string
  customerId: string
  storeId: string
  subject: string
  description: string
  status: "open" | "in-progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  assignedAgent?: string
  messages: {
    id: string
    sender: string
    content: string
    timestamp: Date
  }[]
  createdAt: Date
  updatedAt: Date
}

// Collection names
export const COLLECTIONS = {
  USERS: "users",
  STORES: "stores",
  PRODUCTS: "products",
  ORDERS: "orders",
  CHAT_SESSIONS: "chatSessions",
  SUPPORT_TICKETS: "supportTickets",
  ANALYTICS: "analytics",
} as const
