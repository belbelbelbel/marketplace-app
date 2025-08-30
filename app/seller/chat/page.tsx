"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useChat } from "@/lib/chat-context"
import { useStores } from "@/lib/store-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageCircle, Users, Clock, TrendingUp } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function ChatManagementPage() {
  const { user } = useAuth()
  const { sessions } = useChat()
  const { stores } = useStores()
  const [selectedSession, setSelectedSession] = useState<string | null>(null)

  // Get user's stores
  const userStores = stores.filter((store) => store.ownerId === user?.id)
  const storeIds = userStores.map((store) => store.id)

  // Filter sessions for user's stores
  const userSessions = sessions.filter((session) => storeIds.includes(session.storeId))
  const activeSessions = userSessions.filter((session) => session.isActive)
  const recentSessions = userSessions.slice(0, 10)

  // Calculate stats
  const totalChats = userSessions.length
  const activeChats = activeSessions.length
  const avgResponseTime = "2.3 min" // Mock data
  const satisfactionRate = "94%" // Mock data

  if (user?.role !== "seller") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Only sellers can access chat management.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">
                Chat Management
              </h1>
              <p className="text-muted-foreground mt-1">Monitor and manage AI customer service across your stores</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Chats</CardTitle>
              <MessageCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalChats}</div>
              <p className="text-xs text-muted-foreground">+12% from last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeChats}</div>
              <p className="text-xs text-muted-foreground">Currently ongoing</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgResponseTime}</div>
              <p className="text-xs text-muted-foreground">-15% from last week</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Satisfaction Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{satisfactionRate}</div>
              <p className="text-xs text-muted-foreground">+2% from last month</p>
            </CardContent>
          </Card>
        </div>

        {/* Chat Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Chat Sessions</CardTitle>
            <CardDescription>Monitor customer interactions across all your stores</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="recent" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="recent">Recent Chats</TabsTrigger>
                <TabsTrigger value="active">Active Chats</TabsTrigger>
              </TabsList>

              <TabsContent value="recent" className="space-y-4">
                <ScrollArea className="h-96">
                  {recentSessions.length > 0 ? (
                    <div className="space-y-4">
                      {recentSessions.map((session) => (
                        <div
                          key={session.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                          onClick={() => setSelectedSession(session.id)}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium">{session.storeName}</p>
                              <Badge variant={session.isActive ? "default" : "secondary"}>
                                {session.isActive ? "Active" : "Completed"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {session.messages.length} messages • Last activity{" "}
                              {formatDistanceToNow(session.lastActivity)} ago
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                              Latest: {session.messages[session.messages.length - 1]?.content.slice(0, 60)}...
                            </p>
                          </div>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No chat sessions yet</p>
                      <p className="text-sm text-muted-foreground">
                        Customer chats will appear here once they start using the AI assistant
                      </p>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="active" className="space-y-4">
                <ScrollArea className="h-96">
                  {activeSessions.length > 0 ? (
                    <div className="space-y-4">
                      {activeSessions.map((session) => (
                        <div
                          key={session.id}
                          className="flex items-center justify-between p-4 border rounded-lg bg-emerald-50 dark:bg-emerald-950/20"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium">{session.storeName}</p>
                              <Badge className="bg-emerald-600">Live</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {session.messages.length} messages • Started {formatDistanceToNow(session.lastActivity)}{" "}
                              ago
                            </p>
                          </div>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                            Monitor
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No active chats</p>
                      <p className="text-sm text-muted-foreground">Active customer conversations will appear here</p>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
