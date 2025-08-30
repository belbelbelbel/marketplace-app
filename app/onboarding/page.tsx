"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { AuthGuard } from "@/components/auth-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Store, ShoppingBag, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react"

const SELLER_STEPS = [
  { id: 1, title: "Welcome", description: "Let's get you started" },
  { id: 2, title: "Store Details", description: "Tell us about your store" },
  { id: 3, title: "AI Training", description: "Set up your AI assistant" },
  { id: 4, title: "Complete", description: "You're all set!" },
]

const BUYER_STEPS = [
  { id: 1, title: "Welcome", description: "Let's get you started" },
  { id: 2, title: "Preferences", description: "What are you interested in?" },
  { id: 3, title: "Complete", description: "You're all set!" },
]

export default function OnboardingPage() {
  const { user, updateUser } = useAuth()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    storeName: "",
    storeDescription: "",
    categories: [] as string[],
    interests: [] as string[],
    faqs: "",
  })

  const steps = user?.role === "seller" ? SELLER_STEPS : BUYER_STEPS
  const progress = (currentStep / steps.length) * 100

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    } else {
      completeOnboarding()
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const completeOnboarding = () => {
    updateUser({ isOnboarded: true })
    router.push(user?.role === "seller" ? "/seller/dashboard" : "/buyer/dashboard")
  }

  const renderStepContent = () => {
    if (user?.role === "seller") {
      switch (currentStep) {
        case 1:
          return (
            <div className="text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <Store className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">Welcome to MarketPlace AI!</h2>
              <p className="text-muted-foreground">
                Let's set up your store and get you ready to start selling with AI-powered customer service.
              </p>
            </div>
          )
        case 2:
          return (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-center">Tell us about your store</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input
                    id="storeName"
                    placeholder="Enter your store name"
                    value={formData.storeName}
                    onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="storeDescription">Store Description</Label>
                  <Textarea
                    id="storeDescription"
                    placeholder="Describe what you sell and what makes your store unique"
                    value={formData.storeDescription}
                    onChange={(e) => setFormData({ ...formData, storeDescription: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )
        case 3:
          return (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-center">Train your AI assistant</h2>
              <p className="text-muted-foreground text-center">
                Add frequently asked questions to help your AI provide better customer service.
              </p>
              <div className="space-y-2">
                <Label htmlFor="faqs">FAQs & Product Information</Label>
                <Textarea
                  id="faqs"
                  placeholder="Example:&#10;Q: What's your return policy?&#10;A: We offer 30-day returns...&#10;&#10;Q: Do you ship internationally?&#10;A: Yes, we ship worldwide..."
                  value={formData.faqs}
                  onChange={(e) => setFormData({ ...formData, faqs: e.target.value })}
                  rows={6}
                />
              </div>
            </div>
          )
        case 4:
          return (
            <div className="text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">You're all set!</h2>
              <p className="text-muted-foreground">
                Your store is ready and your AI assistant is trained. Start adding products and managing your store.
              </p>
            </div>
          )
      }
    } else {
      switch (currentStep) {
        case 1:
          return (
            <div className="text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <ShoppingBag className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">Welcome to MarketPlace AI!</h2>
              <p className="text-muted-foreground">
                Discover amazing products from sellers around the world, with AI-powered assistance to help you find
                exactly what you need.
              </p>
            </div>
          )
        case 2:
          return (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-center">What interests you?</h2>
              <p className="text-muted-foreground text-center">
                Select categories you're interested in to get personalized recommendations.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {["Electronics", "Fashion", "Home & Garden", "Sports", "Books", "Beauty", "Toys", "Food"].map(
                  (category) => (
                    <Button
                      key={category}
                      variant={formData.interests.includes(category) ? "default" : "outline"}
                      className="justify-start"
                      onClick={() => {
                        const newInterests = formData.interests.includes(category)
                          ? formData.interests.filter((i) => i !== category)
                          : [...formData.interests, category]
                        setFormData({ ...formData, interests: newInterests })
                      }}
                    >
                      {category}
                    </Button>
                  ),
                )}
              </div>
            </div>
          )
        case 3:
          return (
            <div className="text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">You're all set!</h2>
              <p className="text-muted-foreground">
                Start exploring stores and products. Use the AI chat feature to get help finding what you need.
              </p>
            </div>
          )
      }
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Progress Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <Badge variant="secondary">
                Step {currentStep} of {steps.length}
              </Badge>
              <span className="text-sm text-muted-foreground">{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between mt-2">
              {steps.map((step) => (
                <div key={step.id} className="text-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      step.id <= currentStep ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {step.id < currentStep ? <CheckCircle className="h-4 w-4" /> : step.id}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{step.title}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <Card className="border-0 bg-card/50 backdrop-blur shadow-lg">
            <CardHeader>
              <CardTitle className="text-center">{steps[currentStep - 1].title}</CardTitle>
              <CardDescription className="text-center">{steps[currentStep - 1].description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {renderStepContent()}

              {/* Navigation */}
              <div className="flex justify-between pt-6">
                <Button variant="outline" onClick={handleBack} disabled={currentStep === 1}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleNext}>
                  {currentStep === steps.length ? "Complete Setup" : "Continue"}
                  {currentStep < steps.length && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}
