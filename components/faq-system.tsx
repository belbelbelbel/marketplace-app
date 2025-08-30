"use client"

import { useState, useEffect, useMemo } from "react"
import { Search, ChevronDown, ChevronRight, MessageCircle, Sparkles, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useChat, type FAQItem } from "@/lib/chat-context"
import { cn } from "@/lib/utils"

interface FAQSystemProps {
  storeId?: string
  storeName?: string
  className?: string
}

export function FAQSystem({ storeId, storeName, className }: FAQSystemProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
  const [faqs, setFaqs] = useState<FAQItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const { generateFAQs, searchFAQs, getFAQsByCategory, startChat } = useChat()

  // Load FAQs on mount
  useEffect(() => {
    if (storeId) {
      setIsLoading(true)
      generateFAQs(storeId).then((generatedFAQs) => {
        setFaqs(generatedFAQs)
        setIsLoading(false)
      })
    }
  }, [storeId, generateFAQs])

  // Filter FAQs based on search and category
  const filteredFAQs = useMemo(() => {
    let result = faqs

    if (searchQuery.trim()) {
      result = searchFAQs(searchQuery, storeId)
    } else if (selectedCategory !== "all") {
      result = getFAQsByCategory(selectedCategory, storeId)
    }

    return result
  }, [faqs, searchQuery, selectedCategory, storeId, searchFAQs, getFAQsByCategory])

  // Get unique categories
  const categories = useMemo(() => {
    const cats = Array.from(new Set(faqs.map((faq) => faq.category)))
    return ["all", ...cats]
  }, [faqs])

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const handleStartChat = () => {
    if (storeId && storeName) {
      startChat(storeId, storeName)
    }
  }

  return (
    <div className={cn("w-full max-w-4xl mx-auto space-y-6", className)}>
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Sparkles className="h-8 w-8 text-secondary" />
          <h2 className="text-3xl font-heading font-bold">Frequently Asked Questions</h2>
        </div>
        <p className="text-muted-foreground text-lg">
          Find instant answers to common questions, or chat with our AI assistant for personalized help
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="border-2 border-secondary/20">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search FAQs... (e.g., 'shipping', 'returns', 'payment')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-base"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-border rounded-md bg-background text-foreground h-12"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </option>
                ))}
              </select>
              <Button onClick={handleStartChat} className="h-12 px-6 bg-secondary hover:bg-secondary/90">
                <MessageCircle className="h-4 w-4 mr-2" />
                Chat with AI
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* FAQ Results */}
      {isLoading ? (
        <div className="grid gap-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredFAQs.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredFAQs.length} result{filteredFAQs.length !== 1 ? "s" : ""}
            </p>
            {searchQuery && (
              <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
                Clear search
              </Button>
            )}
          </div>

          <div className="grid gap-4">
            {filteredFAQs.map((faq) => (
              <Card key={faq.id} className="group hover:shadow-md transition-all duration-200 animate-fade-in-up">
                <Collapsible open={expandedItems.has(faq.id)} onOpenChange={() => toggleExpanded(faq.id)}>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <CardTitle className="text-left text-lg font-heading group-hover:text-secondary transition-colors">
                            {faq.question}
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                              {faq.category}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Tag className="h-3 w-3" />
                              {faq.tags.slice(0, 2).join(", ")}
                              {faq.tags.length > 2 && ` +${faq.tags.length - 2}`}
                            </div>
                            <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                              <span>{faq.popularity}% helpful</span>
                            </div>
                          </div>
                        </div>
                        {expandedItems.has(faq.id) ? (
                          <ChevronDown className="h-5 w-5 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0 pb-6">
                      <div className="prose prose-sm max-w-none">
                        <p className="text-foreground leading-relaxed">{faq.answer}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-border">
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">
                            Last updated: {faq.lastUpdated.toLocaleDateString()}
                          </p>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleStartChat}
                            className="text-secondary hover:text-secondary/80"
                          >
                            <MessageCircle className="h-3 w-3 mr-1" />
                            Still need help?
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <div className="space-y-4">
              <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-lg">No FAQs found</h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? `No results for "${searchQuery}". Try different keywords or browse categories.`
                    : "No FAQs available for this category."}
                </p>
              </div>
              <Button onClick={handleStartChat} className="bg-secondary hover:bg-secondary/90">
                <MessageCircle className="h-4 w-4 mr-2" />
                Chat with AI Assistant
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
