"use client"

import { AuthGuard } from "@/components/auth-guard"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/lib/auth-context"
import { useStores } from "@/lib/store-context"
import { useProducts } from "@/lib/product-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Store, Package, Users, Edit, MessageCircle, Plus, TrendingUp, ShoppingCart, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function SellerDashboard() {
  const { user, logout } = useAuth()
  const { stores } = useStores()
  const { getProductsByStore } = useProducts()

  // Get user's store
  const userStore = stores.find((store) => store.ownerId === user?.id)
  const storeProducts = userStore ? getProductsByStore(userStore.id) : []
  const activeProducts = storeProducts.filter((p) => p.isActive)

  return (
    <AuthGuard requiredRole="seller">
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <Navigation />

        <div className="container mx-auto px-4 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent mb-2">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-muted-foreground">
              {userStore ? "Here's what's happening with your store today." : "Let's get your store set up."}
            </p>
          </div>

          {/* Store Status */}
          {userStore && (
            <Card className="mb-8 border-emerald-200 dark:border-emerald-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {userStore.logo ? (
                      <img
                        src={userStore.logo || "/placeholder.svg"}
                        alt="Store logo"
                        className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-200 dark:border-emerald-800"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900 dark:to-emerald-800 flex items-center justify-center">
                        <Store className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                      </div>
                    )}
                    <div>
                      <CardTitle className="text-xl">{userStore.name}</CardTitle>
                      <CardDescription className="text-base">{userStore.category}</CardDescription>
                      <p className="text-sm text-muted-foreground mt-1">{userStore.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={userStore.isActive ? "default" : "secondary"} className="text-sm px-3 py-1">
                      {userStore.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Link href="/seller/store/manage">
                      <Button variant="outline" className="gap-2 bg-transparent">
                        <Edit className="h-4 w-4" />
                        Manage Store
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardHeader>
            </Card>
          )}

          {/* Quick Stats */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{storeProducts.length}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-emerald-600">{activeProducts.length} active</span> •{" "}
                  {storeProducts.length - activeProducts.length} inactive
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Store Visitors</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-emerald-600">+12% from last month</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$12,345</div>
                <p className="text-xs text-emerald-600">+8% from last month</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3.2%</div>
                <p className="text-xs text-emerald-600">+0.5% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {!userStore ? (
              <Link href="/seller/store/create" className="lg:col-span-3">
                <Card className="hover:shadow-lg transition-all cursor-pointer border-dashed border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/20">
                  <CardHeader className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Store className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">Create Your Store</CardTitle>
                    <CardDescription className="text-base">
                      Set up your store to start selling products and reach customers worldwide
                    </CardDescription>
                    <Button className="mt-4 gap-2">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                </Card>
              </Link>
            ) : (
              <>
                <Link href="/seller/products/create">
                  <Card className="hover:shadow-lg transition-all cursor-pointer group">
                    <CardHeader>
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Plus className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <CardTitle className="flex items-center gap-2">
                        Add New Product
                        <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </CardTitle>
                      <CardDescription>List a new product in your store and start selling</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/seller/products">
                  <Card className="hover:shadow-lg transition-all cursor-pointer group">
                    <CardHeader>
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <Package className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <CardTitle className="flex items-center gap-2">
                        Manage Products
                        <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </CardTitle>
                      <CardDescription>View and edit your product listings and inventory</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>

                <Link href="/seller/chat">
                  <Card className="hover:shadow-lg transition-all cursor-pointer group">
                    <CardHeader>
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900 dark:to-emerald-800 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <MessageCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <CardTitle className="flex items-center gap-2">
                        Chat Management
                        <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </CardTitle>
                      <CardDescription>Monitor AI customer service interactions</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              </>
            )}
          </div>

          {/* Recent Products */}
          {storeProducts.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Products</CardTitle>
                    <CardDescription>Your latest product listings</CardDescription>
                  </div>
                  <Link href="/seller/products">
                    <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                      View All
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {storeProducts.slice(0, 3).map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <img
                        src={product.images[0] || "/placeholder.svg"}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.category}</p>
                        <p className="text-xs text-muted-foreground mt-1">{product.inventory} in stock</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-lg">${product.price.toFixed(2)}</p>
                        <Badge variant={product.isActive ? "default" : "secondary"} className="text-xs">
                          {product.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AuthGuard>
  )
}
