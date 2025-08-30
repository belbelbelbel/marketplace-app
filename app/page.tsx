"use client"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Store, ShoppingBag, Bot, BarChart3, Bell, Users, Sparkles } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Store className="h-4 w-4" />
              </div>
              <span className="text-xl font-bold">MarketPlace AI</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/support">
                <Button variant="ghost">Support Center</Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="mx-auto max-w-4xl">
          <Badge variant="secondary" className="mb-4">
            <Sparkles className="mr-1 h-3 w-3" />
            AI-Powered Customer Service
          </Badge>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance sm:text-6xl">
            Build Your Store,
            <span className="text-primary"> Powered by AI</span>
          </h1>
          <p className="mb-8 text-xl text-muted-foreground text-pretty">
            Create beautiful stores, list products effortlessly, and let AI handle customer service automatically. The
            modern marketplace for sellers and buyers.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link href="/auth/register?role=seller">
              <Button size="lg" className="w-full sm:w-auto">
                <Store className="mr-2 h-4 w-4" />
                Start Selling
              </Button>
            </Link>
            <Link href="/auth/register?role=buyer">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                <ShoppingBag className="mr-2 h-4 w-4" />
                Start Shopping
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold">Everything you need to succeed</h2>
          <p className="text-lg text-muted-foreground">Powerful tools for sellers and seamless experience for buyers</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="border-0 bg-card/50 backdrop-blur">
            <CardHeader>
              <Store className="h-8 w-8 text-primary" />
              <CardTitle>Store Management</CardTitle>
              <CardDescription>
                Create beautiful stores with custom branding, product catalogs, and inventory management
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 bg-card/50 backdrop-blur">
            <CardHeader>
              <Bot className="h-8 w-8 text-primary" />
              <CardTitle>AI Customer Service</CardTitle>
              <CardDescription>
                Automated chatbots trained on your products and FAQs to handle customer inquiries 24/7
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 bg-card/50 backdrop-blur">
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-primary" />
              <CardTitle>Analytics Dashboard</CardTitle>
              <CardDescription>
                Track visitors, conversions, popular products, and customer interactions with detailed insights
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 bg-card/50 backdrop-blur">
            <CardHeader>
              <Users className="h-8 w-8 text-primary" />
              <CardTitle>Role-Based Access</CardTitle>
              <CardDescription>
                Separate experiences for sellers and buyers with tailored features and interfaces
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 bg-card/50 backdrop-blur">
            <CardHeader>
              <Bell className="h-8 w-8 text-primary" />
              <CardTitle>Smart Notifications</CardTitle>
              <CardDescription>
                Get notified about new visitors, customer questions, and important store activities
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-0 bg-card/50 backdrop-blur">
            <CardHeader>
              <ShoppingBag className="h-8 w-8 text-primary" />
              <CardTitle>Seamless Shopping</CardTitle>
              <CardDescription>
                Browse stores, search products, and enjoy smooth shopping experience with AI assistance
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="mb-4 text-3xl font-bold">Ready to get started?</h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Join thousands of sellers and buyers already using MarketPlace AI
          </p>
          <Link href="/auth/register">
            <Button size="lg">Create Your Account</Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
