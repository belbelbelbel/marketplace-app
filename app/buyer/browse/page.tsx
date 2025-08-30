"use client"

import { useState } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { useProducts } from "@/lib/product-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ShoppingBag, Search, Filter, Heart, Star, Eye, Sparkles } from "lucide-react"
import Link from "next/link"

const CATEGORIES = [
  "All Categories",
  "Electronics",
  "Fashion & Clothing",
  "Home & Garden",
  "Sports & Outdoors",
  "Books & Media",
  "Beauty & Personal Care",
  "Toys & Games",
  "Food & Beverages",
  "Art & Crafts",
  "Automotive",
  "Health & Wellness",
  "Other",
]

export default function BrowseProductsPage() {
  const { searchProducts } = useProducts()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All Categories")
  const [sortBy, setSortBy] = useState("newest")
  const [viewMode, setViewMode] = useState<"grid" | "showcase">("showcase")

  const filteredProducts = searchProducts(
    searchQuery,
    selectedCategory === "All Categories" ? undefined : selectedCategory,
  )

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price
      case "price-high":
        return b.price - a.price
      case "name":
        return a.name.localeCompare(b.name)
      case "newest":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
  })

  const featuredProducts = sortedProducts.slice(0, 3)

  return (
    <AuthGuard requiredRole="buyer">
      <div className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="container mx-auto px-4 py-16">
            <div className="text-center space-y-6 mb-12">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Sparkles className="h-8 w-8 text-secondary" />
                <h1 className="text-5xl font-heading font-black bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                  Discover Excellence
                </h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Explore curated products from premium sellers worldwide. Every item tells a story of quality and
                innovation.
              </p>
            </div>

            {featuredProducts.length > 0 && (
              <div className="grid md:grid-cols-3 gap-8 mb-16">
                {featuredProducts.map((product, index) => (
                  <Link key={product.id} href={`/product/${product.id}`}>
                    <Card className="group relative overflow-hidden border-0 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:-translate-y-2 bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img
                          src={product.images[0] || "/placeholder.svg"}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                        <div className="absolute top-4 right-4">
                          <Badge className="bg-secondary/90 text-secondary-foreground backdrop-blur-sm">Featured</Badge>
                        </div>
                        <div className="absolute bottom-4 left-4 right-4 text-white">
                          <h3 className="font-heading font-bold text-xl mb-2 line-clamp-2">{product.name}</h3>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl font-black">${product.price.toFixed(2)}</span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-current text-yellow-400" />
                              <span className="text-sm">4.8</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="container mx-auto px-4 py-6">
            <div className="space-y-4">
              <div className="relative max-w-3xl mx-auto">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search for products, brands, or categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-14 text-lg border-2 border-border/50 focus:border-secondary transition-colors bg-background/80 backdrop-blur-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-52 h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-52 h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="name">Name: A to Z</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{sortedProducts.length}</span> products found
                  </div>
                  <div className="flex items-center gap-1 border rounded-lg p-1">
                    <Button
                      variant={viewMode === "showcase" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("showcase")}
                      className="h-8 px-3"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "grid" ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setViewMode("grid")}
                      className="h-8 px-3"
                    >
                      <ShoppingBag className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-12">
          {sortedProducts.length === 0 ? (
            <Card className="max-w-2xl mx-auto">
              <CardContent className="flex flex-col items-center justify-center py-20">
                <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground" />
                </div>
                <h3 className="text-2xl font-heading font-bold mb-4">No products found</h3>
                <p className="text-muted-foreground text-center text-lg">
                  {searchQuery || selectedCategory !== "All Categories"
                    ? "Try adjusting your search or filters to discover more products."
                    : "Check back later for new products from our amazing sellers."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div
              className={
                viewMode === "showcase"
                  ? "grid gap-8 md:grid-cols-2 lg:grid-cols-3"
                  : "grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
              }
            >
              {sortedProducts.map((product, index) => (
                <Link key={product.id} href={`/product/${product.id}`}>
                  <Card
                    className={`group hover:shadow-xl transition-all duration-300 cursor-pointer border-0 shadow-lg hover:-translate-y-1 animate-fade-in-up ${
                      viewMode === "showcase" ? "h-full" : ""
                    }`}
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="relative overflow-hidden rounded-t-lg">
                      <div
                        className={`relative overflow-hidden ${
                          viewMode === "showcase" ? "aspect-[4/3]" : "aspect-square"
                        }`}
                      >
                        <img
                          src={product.images[0] || "/placeholder.svg"}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 backdrop-blur-sm bg-background/80"
                        onClick={(e) => {
                          e.preventDefault()
                        }}
                      >
                        <Heart className="h-4 w-4" />
                      </Button>
                      {product.inventory < 5 && product.inventory > 0 && (
                        <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">
                          Only {product.inventory} left
                        </Badge>
                      )}
                    </div>
                    <CardHeader className={viewMode === "showcase" ? "pb-3" : "pb-2"}>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle
                          className={`group-hover:text-secondary transition-colors line-clamp-2 ${
                            viewMode === "showcase" ? "text-lg" : "text-base"
                          }`}
                        >
                          {product.name}
                        </CardTitle>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground flex-shrink-0">
                          <Star className="h-3 w-3 fill-current text-yellow-400" />
                          4.5
                        </div>
                      </div>
                      {viewMode === "showcase" && (
                        <CardDescription className="line-clamp-2 text-sm">{product.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className={`font-bold text-primary ${viewMode === "showcase" ? "text-2xl" : "text-xl"}`}>
                            ${product.price.toFixed(2)}
                          </p>
                          <p className="text-sm text-muted-foreground">{product.storeName}</p>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {product.category}
                        </Badge>
                      </div>
                      {viewMode === "showcase" && (
                        <div className="flex flex-wrap gap-1">
                          {product.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {product.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{product.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </AuthGuard>
  )
}
