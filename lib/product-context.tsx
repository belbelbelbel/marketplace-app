"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  images: string[]
  inventory: number
  isActive: boolean
  storeId: string
  storeName: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

interface ProductContextType {
  products: Product[]
  isLoading: boolean
  createProduct: (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => Promise<void>
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>
  deleteProduct: (id: string) => Promise<void>
  getProductsByStore: (storeId: string) => Product[]
  searchProducts: (query: string, category?: string) => Product[]
  uploadProductImage: (file: File) => Promise<string>
}

const ProductContext = createContext<ProductContextType | undefined>(undefined)

// Mock product data
const MOCK_PRODUCTS: Product[] = [
  {
    id: "product-1",
    name: "Wireless Bluetooth Headphones",
    description: "Premium quality wireless headphones with noise cancellation and 30-hour battery life.",
    price: 199.99,
    category: "Electronics",
    images: ["/wireless-bluetooth-headphones.png"],
    inventory: 25,
    isActive: true,
    storeId: "store-demo-1",
    storeName: "TechHub Electronics",
    tags: ["wireless", "bluetooth", "headphones", "audio"],
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "product-2",
    name: "Organic Cotton T-Shirt",
    description: "Comfortable and sustainable organic cotton t-shirt available in multiple colors.",
    price: 29.99,
    category: "Fashion & Clothing",
    images: ["/organic-cotton-t-shirt.png"],
    inventory: 50,
    isActive: true,
    storeId: "store-demo-2",
    storeName: "EcoWear Fashion",
    tags: ["organic", "cotton", "t-shirt", "sustainable"],
    createdAt: "2024-01-14T15:30:00Z",
    updatedAt: "2024-01-14T15:30:00Z",
  },
  {
    id: "product-3",
    name: "Smart Home Security Camera",
    description: "HD security camera with night vision, motion detection, and smartphone app integration.",
    price: 149.99,
    category: "Electronics",
    images: ["/smart-security-camera.png"],
    inventory: 15,
    isActive: true,
    storeId: "store-demo-1",
    storeName: "TechHub Electronics",
    tags: ["security", "camera", "smart", "home"],
    createdAt: "2024-01-13T09:15:00Z",
    updatedAt: "2024-01-13T09:15:00Z",
  },
]

export function ProductProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Load products from localStorage or use mock data
    const savedProducts = localStorage.getItem("marketplace-products")
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts))
    } else {
      setProducts(MOCK_PRODUCTS)
      localStorage.setItem("marketplace-products", JSON.stringify(MOCK_PRODUCTS))
    }
    setIsLoading(false)
  }, [])

  const saveProducts = (newProducts: Product[]) => {
    setProducts(newProducts)
    localStorage.setItem("marketplace-products", JSON.stringify(newProducts))
  }

  const createProduct = async (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newProduct: Product = {
      ...productData,
      id: `product-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const updatedProducts = [...products, newProduct]
    saveProducts(updatedProducts)
    setIsLoading(false)
  }

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    const updatedProducts = products.map((product) =>
      product.id === id ? { ...product, ...updates, updatedAt: new Date().toISOString() } : product,
    )

    saveProducts(updatedProducts)
    setIsLoading(false)
  }

  const deleteProduct = async (id: string) => {
    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    const updatedProducts = products.filter((product) => product.id !== id)
    saveProducts(updatedProducts)
    setIsLoading(false)
  }

  const getProductsByStore = (storeId: string) => {
    return products.filter((product) => product.storeId === storeId)
  }

  const searchProducts = (query: string, category?: string) => {
    return products.filter((product) => {
      const matchesQuery =
        query === "" ||
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase()) ||
        product.tags.some((tag) => tag.toLowerCase().includes(query.toLowerCase()))

      const matchesCategory = !category || product.category === category

      return matchesQuery && matchesCategory && product.isActive
    })
  }

  const uploadProductImage = async (file: File): Promise<string> => {
    // Simulate file upload
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // In a real app, this would upload to a cloud storage service
    const mockUrl = `/placeholder.svg?height=400&width=400&query=${encodeURIComponent("product image")}`
    return mockUrl
  }

  return (
    <ProductContext.Provider
      value={{
        products,
        isLoading,
        createProduct,
        updateProduct,
        deleteProduct,
        getProductsByStore,
        searchProducts,
        uploadProductImage,
      }}
    >
      {children}
    </ProductContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductContext)
  if (context === undefined) {
    throw new Error("useProducts must be used within a ProductProvider")
  }
  return context
}
