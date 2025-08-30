"use client"

import { useState } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { useStores } from "@/lib/store-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  MessageCircle, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Star,
  Shield,
  Zap
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function AdminSupportPage() {
  const { user } = useAuth()
  const { supportTickets, updateTicketStatus } = useOrders()
  const { stores } = useStores()
  
  const [activeTab, setActiveTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  
  // Filter tickets
  const filteredTickets = supportTickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.customerName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const openTickets = filteredTickets.filter(t => t.status === "open")
  const escalatedTickets = filteredTickets.filter(t => t.priority === "urgent")

  // Calculate metrics
  const totalTickets = supportTickets.length
  const avgResponseTime = "4.2 hours"
  const satisfactionRate = "91%"
  const resolutionRate = "89%"

  const handleEscalate = async (ticketId: string) => {
    try {
      await updateTicketStatus(ticketId, "in-progress")
    } catch (error) {
      console.error("Error escalating ticket:", error)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge variant="secondary">Open</Badge>
      case "in-progress":
        return <Badge variant="default">In Progress</Badge>
      case "resolved":
        return <Badge variant="outline" className="text-green-600 border-green-600">Resolved</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "low":
        return <Badge variant="outline" className="text-blue-600 border-blue-600">Low</Badge>
      case "medium":
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600">Medium</Badge>
      case "high":
        return <Badge variant="outline" className="text-orange-600 border-orange-600">High</Badge>
      case "urgent":
        return <Badge variant="destructive">Urgent</Badge>
      default:
        return <Badge variant="outline">{priority}</Badge>
    }
  }

  return (
    <AuthGuard requiredRole="admin">
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <Navigation />

        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Admin Support Center</h1>
                <p className="text-muted-foreground">Oversee all customer support and vendor performance</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
              <div className="flex items-center gap-4">
                <Input
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64"
                />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-6 md:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalTickets}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-emerald-600">+8%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Escalated</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{escalatedTickets.length}</div>
                <p className="text-xs text-muted-foreground">
                  Requires admin attention
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgResponseTime}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-emerald-600">-12%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Satisfaction Rate</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{satisfactionRate}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-emerald-600">+3%</span> from last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tickets">All Tickets</TabsTrigger>
              <TabsTrigger value="vendors">Vendor Performance</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Escalations</CardTitle>
                    <CardDescription>High-priority tickets requiring attention</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {escalatedTickets.slice(0, 5).map((ticket) => (
                        <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-sm">{ticket.customerName}</p>
                              {getPriorityBadge(ticket.priority)}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1">{ticket.subject}</p>
                            <p className="text-xs text-muted-foreground">
                              {ticket.storeName} • {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(ticket.status)}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedTicket(ticket)
                                setActiveTab("tickets")
                              }}
                            >
                              View
                            </Button>
                          </div>
                        </div>
                      ))}
                      {escalatedTickets.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">
                          No escalated tickets. Great job managing support!
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Platform Metrics</CardTitle>
                    <CardDescription>Overall marketplace support performance</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <p className="font-medium">Resolution Rate</p>
                            <p className="text-sm text-muted-foreground">Tickets resolved successfully</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">{resolutionRate}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="font-medium">Response Time</p>
                            <p className="text-sm text-muted-foreground">Average time to first response</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">{avgResponseTime}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center">
                            <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                          </div>
                          <div>
                            <p className="font-medium">Customer Satisfaction</p>
                            <p className="text-sm text-muted-foreground">Based on ticket ratings</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold">{satisfactionRate}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="tickets" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Support Tickets</CardTitle>
                  <CardDescription>Monitor and manage all customer support requests</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {filteredTickets.map((ticket) => (
                      <div
                        key={ticket.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedTicket?.id === ticket.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                        } ${ticket.priority === "urgent" ? "border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20" : ""}`}
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold">{ticket.subject}</h3>
                              {getPriorityBadge(ticket.priority)}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                              {ticket.description}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>Customer: {ticket.customerName}</span>
                              <span>#{ticket.id}</span>
                              <span>{formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}</span>
                              {ticket.storeName && <span>Store: {ticket.storeName}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(ticket.status)}
                            {ticket.priority === "urgent" && ticket.status === "open" && (
                              <Button 
                                variant="destructive" 
                                size="sm" 
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleEscalate(ticket.id)
                                }}
                              >
                                <Zap className="h-4 w-4 mr-2" />
                                Escalate
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {filteredTickets.length === 0 && (
                      <div className="text-center py-12">
                        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No tickets found</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="vendors" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Vendor Performance Overview</CardTitle>
                  <CardDescription>Support performance metrics by vendor</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stores.map((store) => {
                      const storeTickets = supportTickets.filter(t => t.storeId === store.id)
                      const resolvedTickets = storeTickets.filter(t => t.status === "resolved")
                      
                      return (
                        <div key={store.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                              <MessageCircle className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold">{store.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {storeTickets.length} total tickets • {resolvedTickets.length} resolved
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-sm font-medium">Resolution Rate</p>
                              <p className="text-lg font-bold">
                                {storeTickets.length > 0 ? `${Math.round((resolvedTickets.length / storeTickets.length) * 100)}%` : "0%"}
                              </p>
                            </div>
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </div>
                        </div>
                      )
                    })}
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
