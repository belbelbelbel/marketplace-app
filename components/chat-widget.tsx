"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageCircle, X, Send, Minimize2, User, Bot, UserCheck, Star, ThumbsUp, AlertCircle } from "lucide-react"
import { useLiveChat } from "@/lib/live-chat-context"
import { cn } from "@/lib/utils"

interface ChatWidgetProps {
  storeId: string
  storeName: string
  className?: string
}

export function ChatWidget({ storeId, storeName, className }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [message, setMessage] = useState("")
  const [showSatisfactionRating, setShowSatisfactionRating] = useState(false)
  const [rating, setRating] = useState(0)

  const {
    activeSession,
    isLoading,
    startChat,
    sendMessage,
    escalateToHuman,
    resolveChat,
    setActiveSession,
    getAvailableAgents,
  } = useLiveChat()

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [activeSession?.messages])

  const handleStartChat = () => {
    if (!activeSession || activeSession.storeId !== storeId) {
      startChat(storeId, storeName)
    }
    setIsOpen(true)
    setIsMinimized(false)
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || !activeSession || isLoading) return

    await sendMessage(activeSession.id, message.trim(), "customer")
    setMessage("")
    inputRef.current?.focus()
  }

  const handleEscalate = async () => {
    if (!activeSession) return
    await escalateToHuman(activeSession.id, "Customer requested human assistance")
  }

  const handleResolve = async () => {
    if (!activeSession) return
    if (activeSession.status === "agent-assigned") {
      setShowSatisfactionRating(true)
    } else {
      await resolveChat(activeSession.id)
      setIsOpen(false)
    }
  }

  const handleRating = async (selectedRating: number) => {
    if (!activeSession) return
    setRating(selectedRating)
    await resolveChat(activeSession.id, selectedRating)
    setShowSatisfactionRating(false)
    setIsOpen(false)
  }

  const handleClose = () => {
    setIsOpen(false)
    setActiveSession(null)
  }

  const handleMinimize = () => {
    setIsMinimized(!isMinimized)
  }

  const getStatusBadge = () => {
    if (!activeSession) return null

    switch (activeSession.status) {
      case "ai":
        return (
          <Badge variant="secondary" className="text-xs">
            <Bot className="h-3 w-3 mr-1" />
            AI Assistant
          </Badge>
        )
      case "escalated":
        return (
          <Badge variant="outline" className="text-xs border-yellow-500 text-yellow-700">
            <AlertCircle className="h-3 w-3 mr-1" />
            Connecting...
          </Badge>
        )
      case "agent-assigned":
        return (
          <Badge variant="default" className="text-xs bg-green-500">
            <UserCheck className="h-3 w-3 mr-1" />
            {activeSession.assignedAgent?.name}
          </Badge>
        )
      case "resolved":
        return (
          <Badge variant="outline" className="text-xs border-green-500 text-green-700">
            <ThumbsUp className="h-3 w-3 mr-1" />
            Resolved
          </Badge>
        )
      default:
        return null
    }
  }

  const availableAgents = getAvailableAgents()

  if (!isOpen) {
    return (
      <div className={cn("fixed bottom-6 right-6 z-50", className)}>
        <div className="relative">
          <Button
            onClick={handleStartChat}
            size="lg"
            className="rounded-full h-16 w-16 shadow-xl hover:shadow-2xl transition-all duration-300 bg-secondary hover:bg-secondary/90 animate-pulse hover:animate-none"
          >
            <MessageCircle className="h-7 w-7" />
          </Button>
          {availableAgents.length > 0 && (
            <div className="absolute -top-2 -right-2">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (showSatisfactionRating) {
    return (
      <div className={cn("fixed bottom-6 right-6 z-50", className)}>
        <Card className="w-80 shadow-2xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-lg">Rate Your Experience</CardTitle>
            <p className="text-sm text-muted-foreground">How satisfied were you with our support?</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Button
                  key={star}
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRating(star)}
                  className="p-1 hover:bg-yellow-100"
                >
                  <Star
                    className={cn("h-8 w-8", star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300")}
                  />
                </Button>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowSatisfactionRating(false)} className="flex-1">
                Skip
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className={cn("fixed bottom-6 right-6 z-50", className)}>
      <Card className={cn("w-80 shadow-2xl transition-all duration-300", isMinimized ? "h-16" : "h-[500px]")}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 bg-gradient-to-r from-secondary/10 to-accent/10 rounded-t-lg border-b">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={activeSession?.assignedAgent?.avatar || "/placeholder.svg"}
                  alt={activeSession?.assignedAgent?.name || "Support"}
                />
                <AvatarFallback>
                  {activeSession?.status === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-sm font-semibold">{storeName} Support</CardTitle>
                {getStatusBadge()}
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" onClick={handleMinimize} className="h-8 w-8 p-0 hover:bg-secondary/20">
              <Minimize2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClose} className="h-8 w-8 p-0 hover:bg-secondary/20">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="p-0 flex flex-col h-[420px]">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {activeSession?.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn("flex gap-2", msg.sender === "customer" ? "justify-end" : "justify-start")}
                  >
                    {msg.sender !== "customer" && (
                      <Avatar className="h-6 w-6 mt-1">
                        <AvatarImage
                          src={msg.sender === "agent" ? activeSession.assignedAgent?.avatar : "/placeholder.svg"}
                          alt={msg.senderName}
                        />
                        <AvatarFallback className="text-xs">
                          {msg.sender === "ai" ? (
                            <Bot className="h-3 w-3" />
                          ) : msg.sender === "agent" ? (
                            <User className="h-3 w-3" />
                          ) : (
                            "S"
                          )}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={cn(
                        "max-w-[75%] rounded-lg px-3 py-2 text-sm",
                        msg.sender === "customer"
                          ? "bg-secondary text-secondary-foreground"
                          : msg.sender === "system"
                            ? "bg-muted text-muted-foreground text-center italic"
                            : "bg-card border text-card-foreground",
                      )}
                    >
                      {msg.sender !== "customer" && msg.sender !== "system" && (
                        <p className="text-xs text-muted-foreground mb-1">{msg.senderName}</p>
                      )}
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className="text-xs text-muted-foreground mt-1 opacity-70">
                        {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start gap-2">
                    <Avatar className="h-6 w-6 mt-1">
                      <AvatarFallback className="text-xs">
                        <Bot className="h-3 w-3" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-card border rounded-lg px-3 py-2 text-sm">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                        <div
                          className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </ScrollArea>

            {activeSession?.status !== "resolved" && (
              <>
                {activeSession?.status === "ai" && (
                  <div className="px-4 py-2 border-t bg-muted/30">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Need more help?</span>
                      <Button variant="ghost" size="sm" onClick={handleEscalate} className="h-6 text-xs">
                        <UserCheck className="h-3 w-3 mr-1" />
                        Talk to Human
                      </Button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="p-4 border-t">
                  <div className="flex space-x-2">
                    <Input
                      ref={inputRef}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your message..."
                      disabled={isLoading || activeSession?.status === "escalated"}
                      className="flex-1"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={!message.trim() || isLoading || activeSession?.status === "escalated"}
                      className="bg-secondary hover:bg-secondary/90"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  {activeSession?.status === "agent-assigned" && (
                    <div className="flex justify-end mt-2">
                      <Button variant="ghost" size="sm" onClick={handleResolve} className="text-xs">
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        Mark as Resolved
                      </Button>
                    </div>
                  )}
                </form>
              </>
            )}
          </CardContent>
        )}
      </Card>
    </div>
  )
}
