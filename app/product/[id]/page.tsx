"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { useProducts } from "@/lib/product-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ChatWidget } from "@/components/chat-widget"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ShoppingCart,
  Heart,
  Share2,
  Star,
  Truck,
  Shield,
  RotateCcw,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Play,
  Maximize2,
} from "lucide-react"

export default function ProductDetailPage() {
  const params = useParams()
  const { products } = useProducts()
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [isImageZoomed, setIsImageZoomed] = useState(false)
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 })

  const product = products.find((p) => p.id === params.id)

  useEffect(() => {
    if (product && product.images.length > 1) {
      const interval = setInterval(() => {
        setSelectedImage((prev) => (prev + 1) % product.images.length)
      }, 5000)
      return () => clearInterval(interval)
    }
  }, [product])

  const handleImageHover = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isImageZoomed) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setImagePosition({ x, y })
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Product Not Found</CardTitle>
            <CardDescription>The product you're looking for doesn't exist or has been removed.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                Products
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                {product.category}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <span className="text-foreground font-medium">{product.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="hover:bg-secondary/20">
                <Share2 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="hover:bg-secondary/20">
                <Heart className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="relative group">
              <div
                className="aspect-square overflow-hidden rounded-2xl bg-muted shadow-2xl relative cursor-zoom-in"
                onMouseMove={handleImageHover}
                onMouseEnter={() => setIsImageZoomed(true)}
                onMouseLeave={() => setIsImageZoomed(false)}
              >
                <img
                  src={product.images[selectedImage] || "/placeholder.svg"}
                  alt={product.name}
                  className={`w-full h-full object-cover transition-transform duration-300 ${
                    isImageZoomed ? "scale-150" : "scale-100"
                  }`}
                  style={
                    isImageZoomed
                      ? {
                          transformOrigin: `${imagePosition.x}% ${imagePosition.y}%`,
                        }
                      : {}
                  }
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm bg-background/80"
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Badge className="backdrop-blur-sm bg-background/80 text-foreground">
                    <ZoomIn className="h-3 w-3 mr-1" />
                    Hover to zoom
                  </Badge>
                </div>
              </div>

              {product.images.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm bg-background/80"
                    onClick={() =>
                      setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length)
                    }
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm bg-background/80"
                    onClick={() => setSelectedImage((prev) => (prev + 1) % product.images.length)}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                      selectedImage === index
                        ? "border-secondary shadow-lg scale-105"
                        : "border-transparent hover:border-border hover:scale-105"
                    }`}
                  >
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
                <div className="flex-shrink-0 w-20 h-20 rounded-xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center cursor-pointer hover:border-secondary transition-colors">
                  <Play className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="secondary" className="text-sm px-3 py-1">
                  {product.category}
                </Badge>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < 4 ? "fill-current text-yellow-400" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium">4.5</span>
                  <span className="text-sm text-muted-foreground">(127 reviews)</span>
                </div>
              </div>

              <h1 className="text-4xl font-heading font-black leading-tight">{product.name}</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">{product.description}</p>

              <div className="flex items-center gap-6">
                <div className="space-y-1">
                  <p className="text-4xl font-heading font-black text-primary">${product.price.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground line-through">$299.99</p>
                </div>
                <Badge
                  variant={product.inventory > 10 ? "default" : product.inventory > 0 ? "secondary" : "destructive"}
                  className="text-sm px-3 py-1"
                >
                  {product.inventory > 10
                    ? "In Stock"
                    : product.inventory > 0
                      ? `Only ${product.inventory} left`
                      : "Out of Stock"}
                </Badge>
              </div>
            </div>

            <Separator />

            <Card className="border-2 border-secondary/20 bg-gradient-to-r from-secondary/5 to-accent/5">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-heading font-bold text-lg">{product.storeName}</p>
                    <p className="text-sm text-muted-foreground">Premium Seller • 4.9★ Rating</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>1.2k+ Products</span>
                      <span>•</span>
                      <span>99% Positive Reviews</span>
                      <span>•</span>
                      <span>Ships Worldwide</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Visit Store
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary/20 shadow-lg">
              <CardContent className="p-8 space-y-6">
                <div className="flex items-center gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="quantity" className="text-base font-semibold">
                      Quantity
                    </Label>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="h-10 w-10"
                      >
                        -
                      </Button>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        max={product.inventory}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Math.min(product.inventory, Number(e.target.value))))}
                        className="w-20 text-center h-10 text-lg font-semibold"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.min(product.inventory, quantity + 1))}
                        disabled={quantity >= product.inventory}
                        className="h-10 w-10"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="text-sm text-muted-foreground">Total Price</p>
                    <p className="text-3xl font-heading font-black text-primary">
                      ${(product.price * quantity).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button size="lg" disabled={product.inventory === 0} className="h-14 text-lg font-semibold">
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                  <Button variant="secondary" size="lg" disabled={product.inventory === 0} className="h-14 text-lg">
                    Buy Now
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Truck, title: "Free Shipping", desc: "On orders over $50", color: "text-green-500" },
                { icon: Shield, title: "Secure Payment", desc: "100% protected", color: "text-blue-500" },
                { icon: RotateCcw, title: "Easy Returns", desc: "30-day policy", color: "text-purple-500" },
              ].map((feature, index) => (
                <Card key={index} className="text-center p-4 hover:shadow-md transition-shadow">
                  <CardContent className="p-0 space-y-2">
                    <feature.icon className={`h-8 w-8 mx-auto ${feature.color}`} />
                    <p className="font-semibold text-sm">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="space-y-3">
              <p className="font-heading font-semibold">Product Tags</p>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="hover:bg-secondary/20 cursor-pointer transition-colors">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-12">
              <TabsTrigger value="description" className="text-base">
                Description
              </TabsTrigger>
              <TabsTrigger value="specifications" className="text-base">
                Specifications
              </TabsTrigger>
              <TabsTrigger value="reviews" className="text-base">
                Reviews (127)
              </TabsTrigger>
              <TabsTrigger value="shipping" className="text-base">
                Shipping
              </TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="mt-8">
              <Card>
                <CardContent className="p-8">
                  <div className="prose prose-lg max-w-none">
                    <p className="text-muted-foreground leading-relaxed">
                      {product.description} This premium product combines cutting-edge technology with elegant design,
                      delivering exceptional performance and reliability. Crafted with attention to detail and built to
                      last, it represents the perfect balance of form and function.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="specifications" className="mt-8">
              <Card>
                <CardContent className="p-8">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-heading font-bold text-lg">Technical Specifications</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between py-2 border-b border-border">
                          <span className="text-muted-foreground">Category</span>
                          <span className="font-medium">{product.category}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-border">
                          <span className="text-muted-foreground">SKU</span>
                          <span className="font-medium">{product.id}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-border">
                          <span className="text-muted-foreground">Availability</span>
                          <span className="font-medium">{product.inventory} units</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="reviews" className="mt-8">
              <Card>
                <CardContent className="p-8">
                  <div className="text-center py-12">
                    <Star className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-heading font-bold text-xl mb-2">Customer Reviews</h3>
                    <p className="text-muted-foreground">Reviews and ratings will be displayed here.</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="shipping" className="mt-8">
              <Card>
                <CardContent className="p-8">
                  <div className="space-y-6">
                    <h3 className="font-heading font-bold text-xl">Shipping Information</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <Truck className="h-5 w-5 text-primary" />
                          <div>
                            <p className="font-semibold">Standard Shipping</p>
                            <p className="text-sm text-muted-foreground">5-7 business days • Free on orders over $50</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Truck className="h-5 w-5 text-secondary" />
                          <div>
                            <p className="font-semibold">Express Shipping</p>
                            <p className="text-sm text-muted-foreground">2-3 business days • $15.99</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <ChatWidget storeId={product.storeId} storeName={product.storeName} />
    </div>
  )
}
