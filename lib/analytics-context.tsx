"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback } from "react"

export interface SalesData {
  date: string
  revenue: number
  orders: number
  visitors: number
  conversionRate: number
}

export interface ProductAnalytics {
  id: string
  name: string
  views: number
  sales: number
  revenue: number
  conversionRate: number
  category: string
}

export interface CustomerInsights {
  totalCustomers: number
  newCustomers: number
  returningCustomers: number
  averageOrderValue: number
  customerLifetimeValue: number
}

export interface TrafficData {
  source: string
  visitors: number
  percentage: number
}

export interface AnalyticsData {
  salesData: SalesData[]
  productAnalytics: ProductAnalytics[]
  customerInsights: CustomerInsights
  trafficData: TrafficData[]
  totalRevenue: number
  totalOrders: number
  totalVisitors: number
  averageOrderValue: number
}

interface AnalyticsContextType {
  analyticsData: AnalyticsData
  dateRange: string
  setDateRange: (range: string) => void
  getAnalytics: (storeId: string, dateRange: string) => AnalyticsData
  isLoading: boolean
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined)

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const [dateRange, setDateRange] = useState("30d")
  const [isLoading, setIsLoading] = useState(false)

  // Mock analytics data generator
  const generateMockAnalytics = useCallback((storeId: string, range: string): AnalyticsData => {
    const days = range === "7d" ? 7 : range === "30d" ? 30 : 90

    // Generate sales data
    const salesData: SalesData[] = Array.from({ length: days }, (_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (days - 1 - i))

      const baseRevenue = 200 + Math.random() * 800
      const orders = Math.floor(5 + Math.random() * 20)
      const visitors = Math.floor(50 + Math.random() * 200)

      return {
        date: date.toISOString().split("T")[0],
        revenue: Math.round(baseRevenue * 100) / 100,
        orders,
        visitors,
        conversionRate: Math.round((orders / visitors) * 100 * 100) / 100,
      }
    })

    // Generate product analytics
    const productAnalytics: ProductAnalytics[] = [
      {
        id: "1",
        name: "Premium Wireless Headphones",
        views: 1250,
        sales: 45,
        revenue: 4500,
        conversionRate: 3.6,
        category: "Electronics",
      },
      {
        id: "2",
        name: "Organic Cotton T-Shirt",
        views: 890,
        sales: 67,
        revenue: 2010,
        conversionRate: 7.5,
        category: "Fashion",
      },
      {
        id: "3",
        name: "Smart Home Security Camera",
        views: 650,
        sales: 23,
        revenue: 2300,
        conversionRate: 3.5,
        category: "Electronics",
      },
      {
        id: "4",
        name: "Handcrafted Wooden Desk",
        views: 420,
        sales: 8,
        revenue: 2400,
        conversionRate: 1.9,
        category: "Furniture",
      },
      {
        id: "5",
        name: "Yoga Mat Premium",
        views: 780,
        sales: 34,
        revenue: 1020,
        conversionRate: 4.4,
        category: "Sports",
      },
    ]

    // Generate customer insights
    const customerInsights: CustomerInsights = {
      totalCustomers: 1247,
      newCustomers: 89,
      returningCustomers: 156,
      averageOrderValue: 85.5,
      customerLifetimeValue: 245.8,
    }

    // Generate traffic data
    const trafficData: TrafficData[] = [
      { source: "Direct", visitors: 2450, percentage: 35 },
      { source: "Search Engines", visitors: 1890, percentage: 27 },
      { source: "Social Media", visitors: 1260, percentage: 18 },
      { source: "Email", visitors: 840, percentage: 12 },
      { source: "Referrals", visitors: 560, percentage: 8 },
    ]

    const totalRevenue = salesData.reduce((sum, day) => sum + day.revenue, 0)
    const totalOrders = salesData.reduce((sum, day) => sum + day.orders, 0)
    const totalVisitors = salesData.reduce((sum, day) => sum + day.visitors, 0)

    return {
      salesData,
      productAnalytics,
      customerInsights,
      trafficData,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      totalVisitors,
      averageOrderValue: Math.round((totalRevenue / totalOrders) * 100) / 100,
    }
  }, [])

  const getAnalytics = useCallback(
    (storeId: string, range: string) => {
      return generateMockAnalytics(storeId, range)
    },
    [generateMockAnalytics],
  )

  const analyticsData = generateMockAnalytics("store-1", dateRange)

  return (
    <AnalyticsContext.Provider
      value={{
        analyticsData,
        dateRange,
        setDateRange,
        getAnalytics,
        isLoading,
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  )
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext)
  if (context === undefined) {
    throw new Error("useAnalytics must be used within an AnalyticsProvider")
  }
  return context
}
