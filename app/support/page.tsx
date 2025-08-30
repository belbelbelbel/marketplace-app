"use client"

import { useState } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { Navigation } from "@/components/navigation"
import { useAuth } from "@/lib/auth-context"
import { useOrders } from "@/lib/order-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  HelpCircle, 
  MessageCircle, 
  FileText, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Star,
  Send,
  User,
  Calendar
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function SupportCenterPage() {
  const { user } = useAuth()
  const { supportTickets, createSupportTicket, addTicketMessage, getTicketsByCustomer } = useOrders()
  
  const [activeTab, setActiveTab] = useState("overview")
  const [searchQuery, setSearchQuery] = useState("")
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [newMessage, setNewMessage] = useState("")
  
  // Form state for new ticket
  const [ticketForm, setTicketForm] = useState({
    subject: "",
    description: "",
    priority: "medium",
    orderId: "",
    storeId: ""
  })

  const userTickets = getTicketsByCustomer(user?.id || "")
  const filteredTickets = userTickets.filter(ticket => 
    ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const openTickets = filteredTickets.filter(t => t.status === "open")
  const inProgressTickets = filteredTickets.filter(t => t.status === "in-progress")
  const resolvedTickets = filteredTickets.filter(t => t.status === "resolved")

  const handleCreateTicket = async () => {
    if (!user || !ticketForm.subject || !ticketForm.description) return

    try {
      await createSupportTicket({
        customerId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        subject: ticketForm.subject,
        description: ticketForm.description,
        priority: ticketForm.priority as any,
        orderId: ticketForm.orderId || undefined,
        storeId: ticketForm.storeId || undefined,
      })
      
      setTicketForm({
        subject: "",
        description: "",
        priority: "medium",
        orderId: "",
        storeId: ""
      })
      setIsCreateTicketOpen(false)
    } catch (error) {
      console.error("Error creating ticket:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!selectedTicket || !newMessage.trim()) return

    try {
      await addTicketMessage(selectedTicket.id, newMessage.trim(), "customer")
      setNewMessage("")
    } catch (error) {
      console.error("Error sending message:", error)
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
    <AuthGuard requiredRole="buyer">
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <Navigation />

        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <HelpCircle className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Support Center</h1>
                <p className="text-muted-foreground">Get help with your orders and account</p>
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
              </div>
              
              <Dialog open={isCreateTicketOpen} onOpenChange={setIsCreateTicketOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Ticket
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Support Ticket</DialogTitle>
                    <DialogDescription>
                      Describe your issue and we'll help you resolve it quickly.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Subject</label>
                      <Input
                        placeholder="Brief description of your issue"
                        value={ticketForm.subject}
                        onChange={(e) => setTicketForm({...ticketForm, subject: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Textarea
                        placeholder="Please provide detailed information about your issue..."
                        value={ticketForm.description}
                        onChange={(e) => setTicketForm({...ticketForm, description: e.target.value})}
                        rows={4}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Priority</label>
                        <Select value={ticketForm.priority} onValueChange={(value) => setTicketForm({...ticketForm, priority: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Order ID (Optional)</label>
                        <Input
                          placeholder="Order number if related"
                          value={ticketForm.orderId}
                          onChange={(e) => setTicketForm({...ticketForm, orderId: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsCreateTicketOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleCreateTicket} disabled={!ticketForm.subject || !ticketForm.description}>
                      Create Ticket
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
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
                <div className="text-2xl font-bold">{userTickets.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{openTickets.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{inProgressTickets.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{resolvedTickets.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tickets">My Tickets</TabsTrigger>
              <TabsTrigger value="help">Help Resources</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Tickets</CardTitle>
                    <CardDescription>Your latest support requests</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {userTickets.slice(0, 5).map((ticket) => (
                        <div key={ticket.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium">{ticket.subject}</p>
                            <p className="text-sm text-muted-foreground">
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
                      {userTickets.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">
                          No tickets yet. Create your first support ticket when you need help.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>Common support tasks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button variant="outline" className="w-full justify-start gap-3">
                        <MessageCircle className="h-4 w-4" />
                        Start Live Chat
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-3">
                        <FileText className="h-4 w-4" />
                        View Order History
                      </Button>
                      <Button variant="outline" className="w-full justify-start gap-3">
                        <HelpCircle className="h-4 w-4" />
                        Browse FAQs
                      </Button>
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
                      <CardDescription>Track and manage your support requests</CardDescription>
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
                                  <h3 className="font-semibold">{ticket.subject}</h3>
                                  {getPriorityBadge(ticket.priority)}
                                </div>
                                <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                                  {ticket.description}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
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
                        <h3 className="font-semibold mb-2">{selectedTicket.subject}</h3>
                        <p className="text-sm text-muted-foreground mb-4">{selectedTicket.description}</p>
                        
                        <div className="flex items-center gap-2 mb-4">
                          {getStatusBadge(selectedTicket.status)}
                          {getPriorityBadge(selectedTicket.priority)}
                        </div>
                        
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>Created: {new Date(selectedTicket.createdAt).toLocaleDateString()}</p>
                          <p>Updated: {new Date(selectedTicket.updatedAt).toLocaleDateString()}</p>
                          {selectedTicket.assignedAgent && (
                            <p>Assigned to: {selectedTicket.assignedAgent}</p>
                          )}
                        </div>
                      </div>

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
                              placeholder="Type your message..."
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

            <TabsContent value="help" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                    <CardDescription>Find answers to common questions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4">
                        <h3 className="font-medium mb-2">How do I track my order?</h3>
                        <p className="text-sm text-muted-foreground">
                          You can track your order by going to your order history and clicking on the tracking number, 
                          or by using the order ID in the tracking section.
                        </p>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <h3 className="font-medium mb-2">What is your return policy?</h3>
                        <p className="text-sm text-muted-foreground">
                          We offer a 30-day return policy for most items. Items must be in original condition 
                          with all tags attached. Some restrictions may apply.
                        </p>
                      </div>
                      
                      <div className="border rounded-lg p-4">
                        <h3 className="font-medium mb-2">How long does shipping take?</h3>
                        <p className="text-sm text-muted-foreground">
                          Standard shipping takes 3-5 business days, while express shipping takes 1-2 business days. 
                          Delivery times may vary based on your location.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                    <CardDescription>Get in touch with our support team</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <MessageCircle className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">Live Chat</p>
                          <p className="text-sm text-muted-foreground">Available 24/7</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">Email Support</p>
                          <p className="text-sm text-muted-foreground">support@marketplace.com</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Clock className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-medium">Response Time</p>
                          <p className="text-sm text-muted-foreground">Within 2-4 hours</p>
                        </div>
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
