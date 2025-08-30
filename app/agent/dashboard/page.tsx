"use client"

import { cn } from "@/lib/utils"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageCircle, CheckCircle, AlertCircle, Star, Send, UserCheck, Activity } from "lucide-react"
import { useLiveChat, type AgentStatus } from "@/lib/live-chat-context"

export default function AgentDashboard() {
  const {
    sessions,
    agents,
    activeSession,
    isLoading,
    sendMessage,
    assignAgent,
    resolveChat,
    setActiveSession,
    updateAgentStatus,
  } = useLiveChat()

  const [message, setMessage] = useState("")
  const [agentStatus, setAgentStatus] = useState<AgentStatus>("online")

  // Mock current agent (in real app, this would come from auth)
  const currentAgent = agents[0] // Sarah Johnson

  const escalatedSessions = sessions.filter((s) => s.status === "escalated")
  const mySessions = sessions.filter((s) => s.assignedAgent?.id === currentAgent?.id && s.status === "agent-assigned")
  const resolvedToday = sessions.filter(
    (s) => s.assignedAgent?.id === currentAgent?.id && s.status === "resolved" && isToday(s.resolvedAt),
  ).length

  function isToday(date?: Date): boolean {
    if (!date) return false
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || !activeSession || isLoading) return

    await sendMessage(activeSession.id, message.trim(), "agent")
    setMessage("")
  }

  const handleTakeChat = async (sessionId: string) => {
    if (!currentAgent) return
    await assignAgent(sessionId, currentAgent.id)
    const session = sessions.find((s) => s.id === sessionId)
    if (session) setActiveSession(session)
  }

  const handleResolveChat = async (sessionId: string) => {
    await resolveChat(sessionId)
    setActiveSession(null)
  }

  const handleStatusChange = async (status: AgentStatus) => {
    if (!currentAgent) return
    setAgentStatus(status)
    await updateAgentStatus(currentAgent.id, status)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={currentAgent?.avatar || "/placeholder.svg"} alt={currentAgent?.name} />
                  <AvatarFallback>
                    <UserCheck className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-xl font-heading font-bold">Agent Dashboard</h1>
                  <p className="text-sm text-muted-foreground">Welcome back, {currentAgent?.name}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Status:</span>
                <select
                  value={agentStatus}
                  onChange={(e) => handleStatusChange(e.target.value as AgentStatus)}
                  className="px-3 py-1 border border-border rounded-md bg-background text-sm"
                >
                  <option value="online">Online</option>
                  <option value="busy">Busy</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              <Badge
                variant={agentStatus === "online" ? "default" : agentStatus === "busy" ? "secondary" : "outline"}
                className="text-sm"
              >
                <Activity className="h-3 w-3 mr-1" />
                {agentStatus.charAt(0).toUpperCase() + agentStatus.slice(1)}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <MessageCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{mySessions.length}</p>
                  <p className="text-sm text-muted-foreground">Active Chats</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{escalatedSessions.length}</p>
                  <p className="text-sm text-muted-foreground">Waiting</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{resolvedToday}</p>
                  <p className="text-sm text-muted-foreground">Resolved Today</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Star className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{currentAgent?.rating || 0}</p>
                  <p className="text-sm text-muted-foreground">Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <Tabs defaultValue="waiting" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="waiting">Waiting ({escalatedSessions.length})</TabsTrigger>
                <TabsTrigger value="active">My Chats ({mySessions.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="waiting" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Escalated Chats</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-96">
                      <div className="space-y-2 p-4">
                        {escalatedSessions.map((session) => (
                          <Card
                            key={session.id}
                            className="cursor-pointer hover:bg-muted/50 transition-colors"
                            onClick={() => setActiveSession(session)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <p className="font-semibold text-sm">{session.customerName}</p>
                                <Badge
                                  variant={session.priority === "high" ? "destructive" : "secondary"}
                                  className="text-xs"
                                >
                                  {session.priority}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{session.storeName}</p>
                              <p className="text-xs text-muted-foreground mb-3">{session.escalationReason}</p>
                              <Button size="sm" onClick={() => handleTakeChat(session.id)} className="w-full">
                                Take Chat
                              </Button>
                            </CardContent>
                          </Card>
                        ))}
                        {escalatedSessions.length === 0 && (
                          <div className="text-center py-8">
                            <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                            <p className="text-muted-foreground">No chats waiting</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="active" className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">My Active Chats</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-96">
                      <div className="space-y-2 p-4">
                        {mySessions.map((session) => (
                          <Card
                            key={session.id}
                            className={cn(
                              "cursor-pointer hover:bg-muted/50 transition-colors",
                              activeSession?.id === session.id && "ring-2 ring-primary",
                            )}
                            onClick={() => setActiveSession(session)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <p className="font-semibold text-sm">{session.customerName}</p>
                                <Badge variant="default" className="text-xs">
                                  Active
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{session.storeName}</p>
                              <p className="text-xs text-muted-foreground">
                                Last message: {session.updatedAt.toLocaleTimeString()}
                              </p>
                            </CardContent>
                          </Card>
                        ))}
                        {mySessions.length === 0 && (
                          <div className="text-center py-8">
                            <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                            <p className="text-muted-foreground">No active chats</p>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-2">
            {activeSession ? (
              <Card className="h-[600px] flex flex-col">
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{activeSession.customerName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{activeSession.storeName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{activeSession.priority} priority</Badge>
                      {activeSession.status === "agent-assigned" && (
                        <Button size="sm" onClick={() => handleResolveChat(activeSession.id)}>
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {activeSession.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn("flex gap-2", msg.sender === "agent" ? "justify-end" : "justify-start")}
                      >
                        {msg.sender !== "agent" && (
                          <Avatar className="h-6 w-6 mt-1">
                            <AvatarFallback className="text-xs">
                              {msg.sender === "customer" ? "C" : msg.sender === "ai" ? "AI" : "S"}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <div
                          className={cn(
                            "max-w-[75%] rounded-lg px-3 py-2 text-sm",
                            msg.sender === "agent"
                              ? "bg-primary text-primary-foreground"
                              : msg.sender === "system"
                                ? "bg-muted text-muted-foreground text-center italic"
                                : "bg-card border text-card-foreground",
                          )}
                        >
                          {msg.sender !== "agent" && msg.sender !== "system" && (
                            <p className="text-xs text-muted-foreground mb-1">{msg.senderName}</p>
                          )}
                          <p className="leading-relaxed">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {activeSession.status === "agent-assigned" && (
                  <form onSubmit={handleSendMessage} className="p-4 border-t">
                    <div className="flex space-x-2">
                      <Input
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Type your response..."
                        disabled={isLoading}
                        className="flex-1"
                      />
                      <Button type="submit" disabled={!message.trim() || isLoading}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </form>
                )}
              </Card>
            ) : (
              <Card className="h-[600px] flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Select a Chat</h3>
                  <p className="text-muted-foreground">Choose a chat from the sidebar to start helping customers</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
