"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { useFirebaseServices } from "./firebase-context"
import { useAuth } from "./auth-context"

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled"
export type SupportTicketStatus = "open" | "in-progress" | "resolved" | "closed"
export type SupportTicketPriority = "low" | "medium" | "high" | "urgent"

export interface OrderItem {
  productId: string
  productName: string
  productImage?: string
  quantity: number
  price: number
}

export interface ShippingAddress {
  street: string
  city: string
  state: string
  zipCode: string
  country: string
  name: string
  phone?: string
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  storeId: string
  storeName: string
  items: OrderItem[]
  status: OrderStatus
  total: number
  subtotal: number
  shipping: number
  tax: number
  shippingAddress: ShippingAddress
  trackingNumber?: string
  estimatedDelivery?: Date
  statusHistory: {
    status: OrderStatus
    timestamp: Date
    note?: string
  }[]
  createdAt: Date
  updatedAt: Date
}

export interface SupportTicket {
  id: string
  customerId: string
  customerName: string
  customerEmail: string
  storeId?: string
  storeName?: string
  orderId?: string
  subject: string
  description: string
  status: SupportTicketStatus
  priority: SupportTicketPriority
  assignedAgent?: string
  messages: {
    id: string
    sender: string
    senderRole: "customer" | "agent" | "system"
    content: string
    timestamp: Date
    attachments?: string[]
  }[]
  createdAt: Date
  updatedAt: Date
}

interface OrderContextType {
  orders: Order[]
  supportTickets: SupportTicket[]
  isLoading: boolean
  createOrder: (orderData: Omit<Order, "id" | "createdAt" | "updatedAt" | "statusHistory">) => Promise<Order>
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => Promise<void>
  getOrdersByCustomer: (customerId: string) => Order[]
  getOrdersByStore: (storeId: string) => Order[]
  trackOrder: (orderId: string) => Order | null
  createSupportTicket: (
    ticketData: Omit<SupportTicket, "id" | "createdAt" | "updatedAt" | "messages">,
  ) => Promise<SupportTicket>
  updateTicketStatus: (ticketId: string, status: SupportTicketStatus) => Promise<void>
  addTicketMessage: (ticketId: string, content: string, senderRole: "customer" | "agent") => Promise<void>
  getTicketsByCustomer: (customerId: string) => SupportTicket[]
  getTicketsByStore: (storeId: string) => SupportTicket[]
}

const OrderContext = createContext<OrderContextType | undefined>(undefined)

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { firestore, isReady } = useFirebaseServices()
  const { user } = useAuth()

  // Initialize with mock data for development
  useEffect(() => {
    if (!isReady) return
    
    // If Firebase is not configured or no firestore, use mock data
    if (!firestore) {
      // Load mock data
      const mockOrders: Order[] = [
        {
          id: "order-1",
          customerId: "user-123",
          customerName: "John Doe",
          customerEmail: "john@example.com",
          storeId: "store-1",
          storeName: "Tech Store",
          items: [
            {
              productId: "prod-1",
              productName: "Wireless Headphones",
              productImage: "/wireless-headphones.png",
              quantity: 1,
              price: 199.99,
            },
          ],
          status: "shipped",
          total: 219.98,
          subtotal: 199.99,
          shipping: 15.99,
          tax: 4.0,
          shippingAddress: {
            name: "John Doe",
            street: "123 Main St",
            city: "New York",
            state: "NY",
            zipCode: "10001",
            country: "USA",
            phone: "+1-555-0123",
          },
          trackingNumber: "TRK123456789",
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          statusHistory: [
            { status: "pending", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
            { status: "confirmed", timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
            { status: "processing", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
            {
              status: "shipped",
              timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
              note: "Package shipped via FedEx",
            },
          ],
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
        {
          id: "order-2",
          customerId: "user-123",
          customerName: "John Doe",
          customerEmail: "john@example.com",
          storeId: "store-2",
          storeName: "Fashion Store",
          items: [
            {
              productId: "prod-2",
              productName: "Smart Watch",
              productImage: "/smart-watch.png",
              quantity: 1,
              price: 299.99,
            },
            {
              productId: "prod-3",
              productName: "Laptop Stand",
              productImage: "/laptop-stand.png",
              quantity: 2,
              price: 49.99,
            },
          ],
          status: "delivered",
          total: 419.97,
          subtotal: 399.97,
          shipping: 15.99,
          tax: 4.01,
          shippingAddress: {
            name: "John Doe",
            street: "123 Main St",
            city: "New York",
            state: "NY",
            zipCode: "10001",
            country: "USA",
            phone: "+1-555-0123",
          },
          trackingNumber: "TRK987654321",
          estimatedDelivery: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          statusHistory: [
            { status: "pending", timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
            { status: "confirmed", timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
            { status: "processing", timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
            { status: "shipped", timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
            { status: "delivered", timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
          ],
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ]

      const mockTickets: SupportTicket[] = [
        {
          id: "ticket-1",
          customerId: "user-123",
          customerName: "John Doe",
          customerEmail: "john@example.com",
          storeId: "store-1",
          storeName: "Tech Store",
          orderId: "order-1",
          subject: "Question about delivery",
          description: "I wanted to check on the delivery status of my recent order.",
          status: "in-progress",
          priority: "medium",
          assignedAgent: "Agent Sarah",
          messages: [
            {
              id: "msg-1",
              sender: "John Doe",
              senderRole: "customer",
              content: "I wanted to check on the delivery status of my recent order.",
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            },
            {
              id: "msg-2",
              sender: "Agent Sarah",
              senderRole: "agent",
              content:
                "Hi John! I can see your order is currently shipped and should arrive within 2 days. Your tracking number is TRK123456789.",
              timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
            },
          ],
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
        },
        {
          id: "ticket-2",
          customerId: "user-456",
          customerName: "Jane Smith",
          customerEmail: "jane@example.com",
          storeId: "store-1",
          storeName: "Tech Store",
          orderId: "order-3",
          subject: "Product defect issue",
          description: "The wireless headphones I received have a defect in the left earpiece.",
          status: "open",
          priority: "high",
          assignedAgent: undefined,
          messages: [
            {
              id: "msg-3",
              sender: "Jane Smith",
              senderRole: "customer",
              content: "The wireless headphones I received have a defect in the left earpiece. There's no sound coming from it.",
              timestamp: new Date(Date.now() - 30 * 60 * 1000),
            },
          ],
          createdAt: new Date(Date.now() - 30 * 60 * 1000),
          updatedAt: new Date(Date.now() - 30 * 60 * 1000),
        },
        {
          id: "ticket-3",
          customerId: "user-789",
          customerName: "Mike Johnson",
          customerEmail: "mike@example.com",
          storeId: "store-2",
          storeName: "Fashion Store",
          orderId: "order-4",
          subject: "Wrong size received",
          description: "I ordered a medium but received a large. Need to exchange.",
          status: "resolved",
          priority: "medium",
          assignedAgent: "Agent Mike",
          messages: [
            {
              id: "msg-4",
              sender: "Mike Johnson",
              senderRole: "customer",
              content: "I ordered a medium but received a large. Need to exchange.",
              timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
            {
              id: "msg-5",
              sender: "Agent Mike",
              senderRole: "agent",
              content: "I apologize for the mix-up. I'll process the exchange right away. Please return the large size and we'll send you the correct medium size.",
              timestamp: new Date(Date.now() - 23 * 60 * 60 * 1000),
            },
            {
              id: "msg-6",
              sender: "Mike Johnson",
              senderRole: "customer",
              content: "Thank you! I've shipped the return package.",
              timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000),
            },
            {
              id: "msg-7",
              sender: "Agent Mike",
              senderRole: "agent",
              content: "Perfect! I've processed the exchange and your medium size will be shipped today. Thank you for your patience!",
              timestamp: new Date(Date.now() - 21 * 60 * 60 * 1000),
            },
          ],
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 21 * 60 * 60 * 1000),
        },
      ]

      setOrders(mockOrders)
      setSupportTickets(mockTickets)
    }
  }, [isReady, firestore])

  const createOrder = useCallback(
    async (orderData: Omit<Order, "id" | "createdAt" | "updatedAt" | "statusHistory">): Promise<Order> => {
      const newOrder: Order = {
        ...orderData,
        id: `order-${Date.now()}`,
        statusHistory: [{ status: orderData.status, timestamp: new Date() }],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setOrders((prev) => [...prev, newOrder])
      return newOrder
    },
    [],
  )

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus, note?: string): Promise<void> => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          return {
            ...order,
            status,
            statusHistory: [...order.statusHistory, { status, timestamp: new Date(), note }],
            updatedAt: new Date(),
          }
        }
        return order
      }),
    )
  }, [])

  const getOrdersByCustomer = useCallback(
    (customerId: string): Order[] => {
      return orders.filter((order) => order.customerId === customerId)
    },
    [orders],
  )

  const getOrdersByStore = useCallback(
    (storeId: string): Order[] => {
      return orders.filter((order) => order.storeId === storeId)
    },
    [orders],
  )

  const trackOrder = useCallback(
    (orderId: string): Order | null => {
      return orders.find((order) => order.id === orderId) || null
    },
    [orders],
  )

  const createSupportTicket = useCallback(
    async (ticketData: Omit<SupportTicket, "id" | "createdAt" | "updatedAt" | "messages">): Promise<SupportTicket> => {
      const newTicket: SupportTicket = {
        ...ticketData,
        id: `ticket-${Date.now()}`,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      setSupportTickets((prev) => [...prev, newTicket])
      return newTicket
    },
    [],
  )

  const updateTicketStatus = useCallback(async (ticketId: string, status: SupportTicketStatus): Promise<void> => {
    setSupportTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id === ticketId) {
          return {
            ...ticket,
            status,
            updatedAt: new Date(),
          }
        }
        return ticket
      }),
    )
  }, [])

  const addTicketMessage = useCallback(
    async (ticketId: string, content: string, senderRole: "customer" | "agent"): Promise<void> => {
      const message = {
        id: `msg-${Date.now()}`,
        sender: senderRole === "customer" ? "Customer" : "Support Agent",
        senderRole,
        content,
        timestamp: new Date(),
      }

      setSupportTickets((prev) =>
        prev.map((ticket) => {
          if (ticket.id === ticketId) {
            return {
              ...ticket,
              messages: [...ticket.messages, message],
              updatedAt: new Date(),
            }
          }
          return ticket
        }),
      )
    },
    [],
  )

  const getTicketsByCustomer = useCallback(
    (customerId: string): SupportTicket[] => {
      return supportTickets.filter((ticket) => ticket.customerId === customerId)
    },
    [supportTickets],
  )

  const getTicketsByStore = useCallback(
    (storeId: string): SupportTicket[] => {
      return supportTickets.filter((ticket) => ticket.storeId === storeId)
    },
    [supportTickets],
  )

  return (
    <OrderContext.Provider
      value={{
        orders,
        supportTickets,
        isLoading,
        createOrder,
        updateOrderStatus,
        getOrdersByCustomer,
        getOrdersByStore,
        trackOrder,
        createSupportTicket,
        updateTicketStatus,
        addTicketMessage,
        getTicketsByCustomer,
        getTicketsByStore,
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

export function useOrders() {
  const context = useContext(OrderContext)
  if (context === undefined) {
    throw new Error("useOrders must be used within an OrderProvider")
  }
  return context
}
