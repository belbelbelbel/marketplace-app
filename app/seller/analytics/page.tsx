"use client"
import { AuthGuard } from "@/components/auth-guard"
import { useAuth } from "@/lib/auth-context"
import { useAnalytics } from "@/lib/analytics-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Eye, Calendar, Download } from "lucide-react"

const COLORS = ["#059669", "#10b981", "#34d399", "#6ee7b7", "#a7f3d0"]

export default function AnalyticsPage() {
  const { user } = useAuth()
  const { analyticsData, dateRange, setDateRange } = useAnalytics()

  if (user?.role !== "seller") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Only sellers can access analytics.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const formatCurrency = (value: number) => `$${value.toLocaleString()}`
  const formatNumber = (value: number) => value.toLocaleString()

  return (
    <AuthGuard requiredRole="seller">
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        {/* Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">
                  Analytics Dashboard
                </h1>
                <p className="text-muted-foreground mt-1">Track your store performance and customer insights</p>
              </div>
              <div className="flex items-center gap-4">
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-40">
                    <Calendar className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {/* Key Metrics */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(analyticsData.totalRevenue)}</div>
                <div className="flex items-center text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12.5% from last period
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(analyticsData.totalOrders)}</div>
                <div className="flex items-center text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +8.2% from last period
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Store Visitors</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(analyticsData.totalVisitors)}</div>
                <div className="flex items-center text-xs text-red-600">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  -2.1% from last period
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(analyticsData.averageOrderValue)}</div>
                <div className="flex items-center text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +5.7% from last period
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-3 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Customer Satisfaction</CardTitle>
                <div className="flex items-center gap-1">
                  <span className="text-2xl">⭐</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">4.8/5.0</div>
                <div className="flex items-center text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +0.2 from last period
                </div>
                <div className="text-xs text-muted-foreground mt-1">Based on 1,247 reviews</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Support Tickets</CardTitle>
                <div className="flex items-center gap-1">
                  <span className="text-lg">🎫</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <div className="flex items-center text-xs text-red-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +5 from last period
                </div>
                <div className="text-xs text-muted-foreground mt-1">Avg resolution: 2.3 hours</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Chat Sessions</CardTitle>
                <div className="flex items-center gap-1">
                  <span className="text-lg">🤖</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,456</div>
                <div className="flex items-center text-xs text-emerald-600">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +18.3% from last period
                </div>
                <div className="text-xs text-muted-foreground mt-1">87% resolved by AI</div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <Tabs defaultValue="sales" className="space-y-6">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="sales">Sales</TabsTrigger>
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
              <TabsTrigger value="traffic">Traffic</TabsTrigger>
              <TabsTrigger value="support">Support</TabsTrigger>
              <TabsTrigger value="satisfaction">Satisfaction</TabsTrigger>
            </TabsList>

            <TabsContent value="sales" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Over Time</CardTitle>
                    <CardDescription>Daily revenue for the selected period</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={analyticsData.salesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis tickFormatter={(value) => `$${value}`} />
                        <Tooltip
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          formatter={(value: number) => [`$${value}`, "Revenue"]}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#059669" fill="#059669" fillOpacity={0.1} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Orders & Conversion Rate</CardTitle>
                    <CardDescription>Daily orders and conversion rate trends</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analyticsData.salesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <Bar yAxisId="left" dataKey="orders" fill="#10b981" />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="conversionRate"
                          stroke="#059669"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="products" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Top Products by Revenue</CardTitle>
                    <CardDescription>Your best performing products</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analyticsData.productAnalytics} layout="horizontal">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" tickFormatter={(value) => `$${value}`} />
                        <YAxis type="category" dataKey="name" width={120} />
                        <Tooltip formatter={(value: number) => [`$${value}`, "Revenue"]} />
                        <Bar dataKey="revenue" fill="#059669" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Product Performance</CardTitle>
                    <CardDescription>Detailed metrics for your products</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analyticsData.productAnalytics.slice(0, 5).map((product) => (
                        <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{product.name}</h4>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {formatNumber(product.views)} views
                              </span>
                              <span className="flex items-center gap-1">
                                <ShoppingCart className="h-3 w-3" />
                                {product.sales} sales
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(product.revenue)}</p>
                            <Badge variant="secondary" className="text-xs">
                              {product.conversionRate}% conversion
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="customers" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle>Customer Overview</CardTitle>
                    <CardDescription>Key customer metrics</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Customers</span>
                      <span className="font-medium">{formatNumber(analyticsData.customerInsights.totalCustomers)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">New Customers</span>
                      <span className="font-medium text-emerald-600">
                        +{formatNumber(analyticsData.customerInsights.newCustomers)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Returning Customers</span>
                      <span className="font-medium">
                        {formatNumber(analyticsData.customerInsights.returningCustomers)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Avg Order Value</span>
                      <span className="font-medium">
                        {formatCurrency(analyticsData.customerInsights.averageOrderValue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Customer LTV</span>
                      <span className="font-medium">
                        {formatCurrency(analyticsData.customerInsights.customerLifetimeValue)}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Customer Acquisition</CardTitle>
                    <CardDescription>New vs returning customers over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={analyticsData.salesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis />
                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <Area
                          type="monotone"
                          dataKey="visitors"
                          stackId="1"
                          stroke="#059669"
                          fill="#059669"
                          fillOpacity={0.6}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="traffic" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Traffic Sources</CardTitle>
                    <CardDescription>Where your visitors come from</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analyticsData.trafficData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percentage }) => `${name} ${percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="visitors"
                        >
                          {analyticsData.trafficData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Traffic Breakdown</CardTitle>
                    <CardDescription>Detailed traffic source analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analyticsData.trafficData.map((source, index) => (
                        <div key={source.source} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="font-medium">{source.source}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{formatNumber(source.visitors)}</p>
                            <p className="text-sm text-muted-foreground">{source.percentage}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="support" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Support Ticket Trends</CardTitle>
                    <CardDescription>Daily support ticket volume and resolution times</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart
                        data={[
                          { date: "2024-01-01", tickets: 12, avgResolution: 2.1 },
                          { date: "2024-01-02", tickets: 8, avgResolution: 1.8 },
                          { date: "2024-01-03", tickets: 15, avgResolution: 2.5 },
                          { date: "2024-01-04", tickets: 6, avgResolution: 1.2 },
                          { date: "2024-01-05", tickets: 23, avgResolution: 3.1 },
                          { date: "2024-01-06", tickets: 11, avgResolution: 2.0 },
                          { date: "2024-01-07", tickets: 9, avgResolution: 1.7 },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <Bar yAxisId="left" dataKey="tickets" fill="#10b981" />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="avgResolution"
                          stroke="#059669"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>AI vs Human Support</CardTitle>
                    <CardDescription>Distribution of support channels</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: "AI Resolved", value: 87, color: "#059669" },
                            { name: "Human Escalated", value: 13, color: "#10b981" },
                          ]}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          <Cell fill="#059669" />
                          <Cell fill="#10b981" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Most Common Issues</CardTitle>
                  <CardDescription>Top support categories and their resolution rates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { category: "Order Status", count: 45, resolved: 98 },
                      { category: "Product Questions", count: 32, resolved: 94 },
                      { category: "Shipping Issues", count: 28, resolved: 89 },
                      { category: "Returns/Refunds", count: 21, resolved: 92 },
                      { category: "Technical Issues", count: 15, resolved: 76 },
                    ].map((issue) => (
                      <div key={issue.category} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{issue.category}</h4>
                          <p className="text-sm text-muted-foreground">{issue.count} tickets this period</p>
                        </div>
                        <div className="text-right">
                          <Badge variant={issue.resolved >= 90 ? "default" : "secondary"}>
                            {issue.resolved}% resolved
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="satisfaction" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Satisfaction Trends</CardTitle>
                    <CardDescription>Customer satisfaction scores over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart
                        data={[
                          { date: "2024-01-01", satisfaction: 4.6, reviews: 45 },
                          { date: "2024-01-02", satisfaction: 4.7, reviews: 52 },
                          { date: "2024-01-03", satisfaction: 4.8, reviews: 38 },
                          { date: "2024-01-04", satisfaction: 4.9, reviews: 61 },
                          { date: "2024-01-05", satisfaction: 4.7, reviews: 43 },
                          { date: "2024-01-06", satisfaction: 4.8, reviews: 55 },
                          { date: "2024-01-07", satisfaction: 4.8, reviews: 49 },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
                        <YAxis domain={[4.0, 5.0]} />
                        <Tooltip
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          formatter={(value: number, name: string) => [
                            name === "satisfaction" ? `${value}/5.0` : value,
                            name === "satisfaction" ? "Rating" : "Reviews",
                          ]}
                        />
                        <Area
                          type="monotone"
                          dataKey="satisfaction"
                          stroke="#059669"
                          fill="#059669"
                          fillOpacity={0.1}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Rating Distribution</CardTitle>
                    <CardDescription>Breakdown of customer ratings</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { stars: 5, count: 892, percentage: 71.6 },
                        { stars: 4, count: 234, percentage: 18.8 },
                        { stars: 3, count: 78, percentage: 6.3 },
                        { stars: 2, count: 28, percentage: 2.2 },
                        { stars: 1, count: 15, percentage: 1.2 },
                      ].map((rating) => (
                        <div key={rating.stars} className="flex items-center gap-4">
                          <div className="flex items-center gap-1 w-16">
                            <span className="text-sm font-medium">{rating.stars}</span>
                            <span className="text-yellow-500">⭐</span>
                          </div>
                          <div className="flex-1 bg-muted rounded-full h-2">
                            <div
                              className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${rating.percentage}%` }}
                            />
                          </div>
                          <div className="text-sm text-muted-foreground w-20 text-right">
                            {rating.count} ({rating.percentage}%)
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Reviews</CardTitle>
                  <CardDescription>Latest customer feedback</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      {
                        customer: "Sarah M.",
                        rating: 5,
                        comment: "Excellent product quality and fast shipping. The AI chat was super helpful!",
                        date: "2 hours ago",
                        product: "Wireless Headphones",
                      },
                      {
                        customer: "Mike R.",
                        rating: 4,
                        comment:
                          "Good value for money. Minor packaging issue but customer service resolved it quickly.",
                        date: "5 hours ago",
                        product: "Smart Watch",
                      },
                      {
                        customer: "Emma L.",
                        rating: 5,
                        comment:
                          "Love this store! Great selection and the chatbot answered all my questions instantly.",
                        date: "1 day ago",
                        product: "Bluetooth Speaker",
                      },
                    ].map((review, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{review.customer}</span>
                            <div className="flex">
                              {Array.from({ length: review.rating }).map((_, i) => (
                                <span key={i} className="text-yellow-500 text-sm">
                                  ⭐
                                </span>
                              ))}
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">{review.date}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">{review.comment}</p>
                        <p className="text-xs text-muted-foreground">Product: {review.product}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AuthGuard>
  )
}
