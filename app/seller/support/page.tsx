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
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  MessageCircle, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Star,
  Send,
  User,
  Filter,
  Search,
  TrendingUp,
  Users,
  Timer
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function VendorSupportPage() {
  const { user } = useAuth()
  const { supportTickets, addTicketMessage, updateTicketStatus, getTicketsByStore } = useOrders()
  const { stores } = useStores()
  
  const [activeTab, setActiveTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [newMessage, setNewMessage] = useState("")
  
  // Get user's stores
  const userStores = stores.filter((store) => store.ownerId === user?.id)
  const storeIds = userStores.map((store) => store.id)
  
  // Get tickets for user's stores
  const storeTickets = storeIds.flatMap(storeId => getTicketsByStore(storeId))
  
  // Filter tickets
  const filteredTickets = storeTickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ticket.customerName.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter
    const matchesPriority = priorityFilter === "all" || ticket.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  const openTickets = filteredTickets.filter(t => t.status === "open")
  const inProgressTickets = filteredTickets.filter(t => t.status === "in-progress")
  const resolvedTickets = filteredTickets.filter(t => t.status === "resolved")

  // Calculate metrics
  const totalTickets = storeTickets.length
  const avgResponseTime = "2.3 hours" // Mock data
  const satisfactionRate = "94%" // Mock data
  const resolutionRate = "87%" // Mock data

  const handleSendMessage = async () => {
    if (!selectedTicket || !newMessage.trim()) return

    try {
      await addTicketMessage(selectedTicket.id, newMessage.trim(), "agent")
      setNewMessage("")
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const handleUpdateStatus = async (ticketId: string, status: string) => {
    try {
      await updateTicketStatus(ticketId, status as any)
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status })
      }
    } catch (error) {
      console.error("Error updating status:", error)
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

  if (user?.role !== "seller") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Only sellers can access vendor support.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <AuthGuard requiredRole="seller">
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <Navigation />

        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Vendor Support</h1>
                <p className="text-muted-foreground">Manage customer support tickets for your stores</p>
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
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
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
                  <span className="text-emerald-600">+12%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{openTickets.length}</div>
                <p className="text-xs text-muted-foreground">
                  Requires attention
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                <Timer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgResponseTime}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-emerald-600">-15%</span> from last month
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
                  <span className="text-emerald-600">+2%</span> from last month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tickets">All Tickets</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Tickets</CardTitle>
                    <CardDescription>Latest support requests from customers</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredTickets.slice(0, 5).map((ticket) => (
                        <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {ticket.customerName.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <p className="font-medium text-sm">{ticket.customerName}</p>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1">{ticket.subject}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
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
                      {filteredTickets.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">
                          No tickets found. Great job keeping up with customer support!
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                    <CardDescription>Your support performance overview</CardDescription>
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
                            <Timer className="h-5 w-5 text-blue-600 dark:text-blue-400" />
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
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Support Tickets</CardTitle>
                      <CardDescription>Manage and respond to customer support requests</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {filteredTickets.map((ticket) => (
                          <div
                            key={ticket.id}
                            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                              selectedTicket?.id === ticket.id ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                            }`}
                            onClick={() => setSelectedTicket(ticket)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarFallback className="text-xs">
                                      {ticket.customerName.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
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
                </div>

                {selectedTicket && (
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle>Ticket Details</CardTitle>
                      <CardDescription>#{selectedTicket.id}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-sm">
                              {selectedTicket.customerName.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{selectedTicket.customerName}</p>
                            <p className="text-sm text-muted-foreground">{selectedTicket.customerEmail}</p>
                          </div>
                        </div>
                        
                        <h3 className="font-semibold mb-2">{selectedTicket.subject}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{selectedTicket.description}</p>
                        
                        <div className="flex items-center gap-2 mb-4">
                          {getStatusBadge(selectedTicket.status)}
                          {getPriorityBadge(selectedTicket.priority)}
                        </div>
                        
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>Created: {new Date(selectedTicket.createdAt).toLocaleDateString()}</p>
                          <p>Updated: {new Date(selectedTicket.updatedAt).toLocaleDateString()}</p>
                          {selectedTicket.orderId && <p>Order: {selectedTicket.orderId}</p>}
                          {selectedTicket.storeName && <p>Store: {selectedTicket.storeName}</p>}
                        </div>
                      </div>

                      {selectedTicket.status !== "resolved" && (
                        <div className="border-t pt-4">
                          <div className="flex items-center gap-2 mb-3">
                            <label className="text-sm font-medium">Update Status:</label>
                            <Select 
                              value={selectedTicket.status} 
                              onValueChange={(value) => handleUpdateStatus(selectedTicket.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="open">Open</SelectItem>
                                <SelectItem value="in-progress">In Progress</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-3">Messages</h4>
                        <ScrollArea className="h-64">
                          <div className="space-y-3">
                            {selectedTicket.messages.map((message) => (
                              <div key={message.id} className="flex gap-3">
                                <div className="flex-shrink-0">
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    {message.senderRole === "customer" ? (
                                      <User className="h-4 w-4 text-primary" />
                                    ) : (
                                      <MessageCircle className="h-4 w-4 text-primary" />
                                    )}
                                  </div>
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm font-medium">{message.sender}</span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })}
                                    </span>
                                  </div>
                                  <p className="text-sm bg-muted p-2 rounded-lg">{message.content}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                        
                        {selectedTicket.status !== "resolved" && (
                          <div className="flex gap-2 mt-4">
                            <Input
                              placeholder="Type your response..."
                              value={newMessage}
                              onChange={(e) => setNewMessage(e.target.value)}
                              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                            />
                            <Button size="sm" onClick={handleSendMessage} disabled={!newMessage.trim()}>
                              <Send className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Ticket Volume Trends</CardTitle>
                    <CardDescription>Daily ticket volume over the last 30 days</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                      Chart visualization would go here
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Response Time Analysis</CardTitle>
                    <CardDescription>Average response times by priority</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Urgent</span>
                        <span className="text-sm font-medium">1.2 hours</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">High</span>
                        <span className="text-sm font-medium">3.5 hours</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Medium</span>
                        <span className="text-sm font-medium">6.8 hours</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Low</span>
                        <span className="text-sm font-medium">12.3 hours</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AuthGuard>
  )
}
