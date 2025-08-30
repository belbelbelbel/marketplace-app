"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useEffect } from "react"

export interface Notification {
  id: string
  type: "order" | "message" | "system" | "product" | "payment" | "review"
  title: string
  message: string
  timestamp: Date
  isRead: boolean
  isImportant: boolean
  actionUrl?: string
  metadata?: Record<string, any>
}

export interface NotificationPreferences {
  email: {
    orders: boolean
    messages: boolean
    system: boolean
    marketing: boolean
  }
  push: {
    orders: boolean
    messages: boolean
    system: boolean
  }
  inApp: {
    orders: boolean
    messages: boolean
    system: boolean
    sounds: boolean
  }
}

interface NotificationsContextType {
  notifications: Notification[]
  unreadCount: number
  preferences: NotificationPreferences
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "isRead">) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  deleteNotification: (id: string) => void
  clearAll: () => void
  updatePreferences: (preferences: Partial<NotificationPreferences>) => void
  showToast: (message: string, type?: "success" | "error" | "info" | "warning") => void
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined)

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email: {
      orders: true,
      messages: true,
      system: true,
      marketing: false,
    },
    push: {
      orders: true,
      messages: true,
      system: false,
    },
    inApp: {
      orders: true,
      messages: true,
      system: true,
      sounds: true,
    },
  })

  // Generate mock notifications on mount
  useEffect(() => {
    const mockNotifications: Notification[] = [
      {
        id: "1",
        type: "order",
        title: "New Order Received",
        message: "You have received a new order for Premium Wireless Headphones",
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        isRead: false,
        isImportant: true,
        actionUrl: "/seller/orders",
        metadata: { orderId: "ORD-001", amount: 299.99 },
      },
      {
        id: "2",
        type: "message",
        title: "New Customer Message",
        message: "A customer has sent you a message about your Organic Cotton T-Shirt",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        isRead: false,
        isImportant: false,
        actionUrl: "/seller/chat",
        metadata: { customerId: "CUST-123" },
      },
      {
        id: "3",
        type: "system",
        title: "Store Analytics Updated",
        message: "Your monthly analytics report is now available",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        isRead: true,
        isImportant: false,
        actionUrl: "/seller/analytics",
      },
      {
        id: "4",
        type: "product",
        title: "Low Stock Alert",
        message: "Smart Home Security Camera is running low on inventory (3 items left)",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
        isRead: false,
        isImportant: true,
        actionUrl: "/seller/products",
        metadata: { productId: "PROD-003", stock: 3 },
      },
      {
        id: "5",
        type: "review",
        title: "New Product Review",
        message: "Your Yoga Mat Premium received a 5-star review",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
        isRead: true,
        isImportant: false,
        actionUrl: "/seller/products",
        metadata: { productId: "PROD-005", rating: 5 },
      },
    ]
    setNotifications(mockNotifications)
  }, [])

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const addNotification = useCallback((notification: Omit<Notification, "id" | "timestamp" | "isRead">) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      isRead: false,
    }

    setNotifications((prev) => [newNotification, ...prev])

    // Show toast for important notifications
    if (notification.isImportant) {
      showToast(notification.title, "info")
    }
  }, [])

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((notification) => (notification.id === id ? { ...notification, isRead: true } : notification)),
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((notification) => ({ ...notification, isRead: true })))
  }, [])

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  const updatePreferences = useCallback((newPreferences: Partial<NotificationPreferences>) => {
    setPreferences((prev) => ({
      email: { ...prev.email, ...newPreferences.email },
      push: { ...prev.push, ...newPreferences.push },
      inApp: { ...prev.inApp, ...newPreferences.inApp },
    }))
  }, [])

  const showToast = useCallback((message: string, type: "success" | "error" | "info" | "warning" = "info") => {
    // This would integrate with a toast library like react-hot-toast
    console.log(`[Toast ${type.toUpperCase()}]: ${message}`)
  }, [])

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        preferences,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAll,
        updatePreferences,
        showToast,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationsContext)
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationsProvider")
  }
  return context
}
