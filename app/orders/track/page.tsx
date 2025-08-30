"use client"

import { useState } from "react"
import { Search, Package, Truck, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useOrders, type Order, type OrderStatus } from "@/lib/order-context"
import { cn } from "@/lib/utils"

const statusConfig = {
  pending: { icon: Clock, color: "text-yellow-500", bg: "bg-yellow-50", label: "Pending" },
  confirmed: { icon: CheckCircle, color: "text-blue-500", bg: "bg-blue-50", label: "Confirmed" },
  processing: { icon: Package, color: "text-purple-500", bg: "bg-purple-50", label: "Processing" },
  shipped: { icon: Truck, color: "text-green-500", bg: "bg-green-50", label: "Shipped" },
  delivered: { icon: CheckCircle, color: "text-emerald-500", bg: "bg-emerald-50", label: "Delivered" },
  cancelled: { icon: AlertCircle, color: "text-red-500", bg: "bg-red-50", label: "Cancelled" },
}

export default function OrderTrackingPage() {
  const [trackingInput, setTrackingInput] = useState("")
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const { trackOrder } = useOrders()

  const handleTrackOrder = async () => {
    if (!trackingInput.trim()) return

    setIsSearching(true)
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const order = trackOrder(trackingInput.trim())
    setTrackedOrder(order)
    setIsSearching(false)
  }

  const getStatusProgress = (currentStatus: OrderStatus): number => {
    const statusOrder: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"]
    const currentIndex = statusOrder.indexOf(currentStatus)
    return currentIndex >= 0 ? ((currentIndex + 1) / statusOrder.length) * 100 : 0
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-heading font-bold">Track Your Order</h1>
          <p className="text-muted-foreground text-lg">
            Enter your order ID or tracking number to get real-time updates
          </p>
        </div>

        {/* Search */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter order ID (e.g., order-1) or tracking number"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  className="pl-10 h-12 text-base"
                  onKeyPress={(e) => e.key === "Enter" && handleTrackOrder()}
                />
              </div>
              <Button onClick={handleTrackOrder} disabled={isSearching || !trackingInput.trim()} className="h-12 px-8">
                {isSearching ? "Searching..." : "Track Order"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Order Details */}
        {trackedOrder ? (
          <div className="space-y-6 animate-fade-in-up">
            {/* Order Summary */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-heading">Order #{trackedOrder.id}</CardTitle>
                  <Badge
                    variant="secondary"
                    className={cn("text-sm px-3 py-1", statusConfig[trackedOrder.status].color)}
                  >
                    {statusConfig[trackedOrder.status].label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Order Progress</span>
                    <span>{Math.round(getStatusProgress(trackedOrder.status))}% Complete</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-secondary h-2 rounded-full transition-all duration-500"
                      style={{ width: `${getStatusProgress(trackedOrder.status)}%` }}
                    />
                  </div>
                </div>

                {/* Order Info */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h3 className="font-heading font-semibold">Order Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Order Date:</span>
                        <span>{trackedOrder.createdAt.toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Store:</span>
                        <span>{trackedOrder.storeName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="font-semibold">${trackedOrder.total.toFixed(2)}</span>
                      </div>
                      {trackedOrder.trackingNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tracking #:</span>
                          <span className="font-mono">{trackedOrder.trackingNumber}</span>
                        </div>
                      )}
                      {trackedOrder.estimatedDelivery && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Est. Delivery:</span>
                          <span>{trackedOrder.estimatedDelivery.toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-heading font-semibold">Shipping Address</h3>
                    <div className="text-sm space-y-1">
                      <div>{trackedOrder.shippingAddress.name}</div>
                      <div>{trackedOrder.shippingAddress.street}</div>
                      <div>
                        {trackedOrder.shippingAddress.city}, {trackedOrder.shippingAddress.state}{" "}
                        {trackedOrder.shippingAddress.zipCode}
                      </div>
                      <div>{trackedOrder.shippingAddress.country}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Order Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trackedOrder.statusHistory.map((status, index) => {
                    const config = statusConfig[status.status]
                    const Icon = config.icon
                    const isLast = index === trackedOrder.statusHistory.length - 1

                    return (
                      <div key={index} className="flex items-start gap-4">
                        <div
                          className={cn(
                            "flex items-center justify-center w-10 h-10 rounded-full",
                            config.bg,
                            config.color,
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{config.label}</h4>
                            <span className="text-sm text-muted-foreground">
                              {status.timestamp.toLocaleDateString()} at {status.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          {status.note && <p className="text-sm text-muted-foreground">{status.note}</p>}
                        </div>
                        {!isLast && <div className="absolute left-[20px] mt-10 w-0.5 h-8 bg-border" />}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="font-heading">Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trackedOrder.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 border border-border rounded-lg">
                      <img
                        src={item.productImage || "/placeholder.svg"}
                        alt={item.productName}
                        className="w-16 h-16 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <h4 className="font-semibold">{item.productName}</h4>
                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                        <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} each</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : trackingInput && !isSearching ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                  <AlertCircle className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-lg">Order Not Found</h3>
                  <p className="text-muted-foreground">
                    We couldn't find an order with that ID or tracking number. Please check and try again.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  )
}
