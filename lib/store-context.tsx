"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface Store {
  id: string
  name: string
  description: string
  logo?: string
  banner?: string
  category: string
  website?: string
  phone?: string
  email?: string
  address?: string
  isActive: boolean
  createdAt: string
  ownerId: string
}

interface StoreContextType {
  store: Store | null
  stores: Store[]
  isLoading: boolean
  createStore: (storeData: Omit<Store, "id" | "createdAt" | "ownerId">) => Promise<void>
  updateStore: (updates: Partial<Store>) => Promise<void>
  uploadImage: (file: File, type: "logo" | "banner") => Promise<string>
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store | null>(null)
  const [stores, setStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing store on mount
    const savedStore = localStorage.getItem("marketplace-store")
    const savedStores = localStorage.getItem("marketplace-stores")

    if (savedStore) {
      const parsedStore = JSON.parse(savedStore)
      setStore(parsedStore)
    }

    if (savedStores) {
      setStores(JSON.parse(savedStores))
    } else {
      const mockStores: Store[] = [
        {
          id: "store-1",
          name: "Tech Haven",
          description: "Your one-stop shop for the latest technology and gadgets",
          category: "Electronics",
          isActive: true,
          createdAt: new Date().toISOString(),
          ownerId: "user-123",
        },
        {
          id: "store-2",
          name: "Fashion Forward",
          description: "Trendy clothing and accessories for the modern lifestyle",
          category: "Fashion & Clothing",
          isActive: true,
          createdAt: new Date().toISOString(),
          ownerId: "user-456",
        },
      ]
      setStores(mockStores)
      localStorage.setItem("marketplace-stores", JSON.stringify(mockStores))
    }

    setIsLoading(false)
  }, [])

  const createStore = async (storeData: Omit<Store, "id" | "createdAt" | "ownerId">) => {
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newStore: Store = {
      ...storeData,
      id: `store-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ownerId: "user-123", // This would come from auth context
    }

    setStore(newStore)
    setStores((prev) => [...prev, newStore])
    localStorage.setItem("marketplace-store", JSON.stringify(newStore))
    localStorage.setItem("marketplace-stores", JSON.stringify([...stores, newStore]))
    setIsLoading(false)
  }

  const updateStore = async (updates: Partial<Store>) => {
    if (!store) return

    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    const updatedStore = { ...store, ...updates }
    setStore(updatedStore)
    setStores((prev) => prev.map((s) => (s.id === updatedStore.id ? updatedStore : s)))
    localStorage.setItem("marketplace-store", JSON.stringify(updatedStore))
    localStorage.setItem(
      "marketplace-stores",
      JSON.stringify(stores.map((s) => (s.id === updatedStore.id ? updatedStore : s))),
    )
    setIsLoading(false)
  }

  const uploadImage = async (file: File, type: "logo" | "banner"): Promise<string> => {
    // Simulate file upload
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // In a real app, this would upload to a cloud storage service
    const mockUrl = `/placeholder.svg?height=${type === "banner" ? "200" : "100"}&width=${
      type === "banner" ? "800" : "100"
    }&query=${encodeURIComponent(`${type} for store`)}`

    return mockUrl
  }

  return (
    <StoreContext.Provider value={{ store, stores, isLoading, createStore, updateStore, uploadImage }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (context === undefined) {
    throw new Error("useStore must be used within a StoreProvider")
  }
  return context
}

export function useStores() {
  const context = useContext(StoreContext)
  if (context === undefined) {
    throw new Error("useStores must be used within a StoreProvider")
  }
  return context
}
