"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@/components/auth-guard"
import { useStore } from "@/lib/store-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Store, Upload, ArrowRight, ArrowLeft, CheckCircle, X, ImageIcon } from "lucide-react"

const STEPS = [
  { id: 1, title: "Basic Info", description: "Store name and description" },
  { id: 2, title: "Category", description: "What do you sell?" },
  { id: 3, title: "Contact Info", description: "How customers reach you" },
  { id: 4, title: "Branding", description: "Logo and banner" },
  { id: 5, title: "Review", description: "Confirm and create" },
]

const CATEGORIES = [
  "Electronics",
  "Fashion & Clothing",
  "Home & Garden",
  "Sports & Outdoors",
  "Books & Media",
  "Beauty & Personal Care",
  "Toys & Games",
  "Food & Beverages",
  "Art & Crafts",
  "Automotive",
  "Health & Wellness",
  "Other",
]

export default function CreateStorePage() {
  const router = useRouter()
  const { createStore, uploadImage, isLoading } = useStore()
  const [currentStep, setCurrentStep] = useState(1)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [bannerPreview, setBannerPreview] = useState<string | null>(null)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    website: "",
    phone: "",
    email: "",
    address: "",
    logo: "",
    banner: "",
    isActive: true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const progress = (currentStep / STEPS.length) * 100

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}

    switch (step) {
      case 1:
        if (!formData.name.trim()) newErrors.name = "Store name is required"
        if (!formData.description.trim()) newErrors.description = "Store description is required"
        break
      case 2:
        if (!formData.category) newErrors.category = "Please select a category"
        break
      case 3:
        if (!formData.email.trim()) newErrors.email = "Email is required"
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
          newErrors.email = "Please enter a valid email"
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < STEPS.length) {
        setCurrentStep(currentStep + 1)
      } else {
        handleCreateStore()
      }
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleCreateStore = async () => {
    try {
      await createStore(formData)
      router.push("/seller/dashboard")
    } catch (error) {
      console.error("Failed to create store:", error)
    }
  }

  const handleImageUpload = async (file: File, type: "logo" | "banner") => {
    try {
      if (type === "logo") {
        setUploadingLogo(true)
        const reader = new FileReader()
        reader.onload = (e) => setLogoPreview(e.target?.result as string)
        reader.readAsDataURL(file)
      } else {
        setUploadingBanner(true)
        const reader = new FileReader()
        reader.onload = (e) => setBannerPreview(e.target?.result as string)
        reader.readAsDataURL(file)
      }

      const url = await uploadImage(file, type)
      setFormData((prev) => ({ ...prev, [type]: url }))
    } catch (error) {
      console.error("Failed to upload image:", error)
      if (type === "logo") setLogoPreview(null)
      else setBannerPreview(null)
    } finally {
      if (type === "logo") setUploadingLogo(false)
      else setUploadingBanner(false)
    }
  }

  const removeImage = (type: "logo" | "banner") => {
    setFormData((prev) => ({ ...prev, [type]: "" }))
    if (type === "logo") setLogoPreview(null)
    else setBannerPreview(null)
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Store Name *</Label>
              <Input
                id="name"
                placeholder="Enter your store name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Store Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe what you sell and what makes your store unique"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className={errors.description ? "border-destructive" : ""}
              />
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>
          </div>
        )
      case 2:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Store Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger className={errors.category ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select your store category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            </div>
            <p className="text-sm text-muted-foreground">
              This helps customers find your store and allows us to provide better recommendations.
            </p>
          </div>
        )
      case 3:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Contact Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://yourwebsite.com"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Business Address</Label>
              <Textarea
                id="address"
                placeholder="123 Main St, City, State, ZIP"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                rows={2}
              />
            </div>
          </div>
        )
      case 4:
        return (
          <div className="space-y-8">
            <div className="space-y-6">
              <div>
                <Label className="text-base font-semibold">Store Logo</Label>
                <p className="text-sm text-muted-foreground mb-4">Upload a square logo (recommended: 200x200px)</p>

                <div className="relative">
                  {logoPreview || formData.logo ? (
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-2xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 shadow-lg">
                        <img
                          src={logoPreview || formData.logo || "/placeholder.svg"}
                          alt="Store logo"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 h-8 w-8 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={() => removeImage("logo")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-muted/50 to-muted border-2 border-dashed border-muted-foreground/25 flex items-center justify-center transition-all duration-300 hover:border-primary/50 hover:bg-primary/5">
                      <div className="text-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground">No logo</p>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="mt-4 bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white hover:border-primary transition-all duration-200"
                    disabled={uploadingLogo}
                    onClick={() => {
                      const input = document.createElement("input")
                      input.type = "file"
                      input.accept = "image/*"
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0]
                        if (file) handleImageUpload(file, "logo")
                      }
                      input.click()
                    }}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploadingLogo ? "Uploading..." : logoPreview || formData.logo ? "Change Logo" : "Upload Logo"}
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-base font-semibold">Store Banner</Label>
                <p className="text-sm text-muted-foreground mb-4">Upload a banner image (recommended: 1200x300px)</p>

                <div className="relative">
                  {bannerPreview || formData.banner ? (
                    <div className="relative group">
                      <div className="w-full h-40 rounded-2xl overflow-hidden bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-200 shadow-lg">
                        <img
                          src={bannerPreview || formData.banner || "/placeholder.svg"}
                          alt="Store banner"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-3 right-3 h-8 w-8 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={() => removeImage("banner")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="w-full h-40 rounded-2xl bg-gradient-to-r from-muted/30 via-muted/50 to-muted/30 border-2 border-dashed border-muted-foreground/25 flex items-center justify-center transition-all duration-300 hover:border-primary/50 hover:bg-gradient-to-r hover:from-primary/5 hover:via-primary/10 hover:to-primary/5">
                      <div className="text-center">
                        <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground font-medium">No banner uploaded</p>
                        <p className="text-xs text-muted-foreground/70 mt-1">Click below to add a banner</p>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="mt-4 bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white hover:border-primary transition-all duration-200"
                    disabled={uploadingBanner}
                    onClick={() => {
                      const input = document.createElement("input")
                      input.type = "file"
                      input.accept = "image/*"
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0]
                        if (file) handleImageUpload(file, "banner")
                      }
                      input.click()
                    }}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploadingBanner
                      ? "Uploading..."
                      : bannerPreview || formData.banner
                        ? "Change Banner"
                        : "Upload Banner"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )
      case 5:
        return (
          <div className="space-y-8">
            <div className="text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 mx-auto mb-6 shadow-lg">
                <CheckCircle className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Review Your Store
              </h3>
              <p className="text-muted-foreground text-lg">Please review your store information before creating it.</p>
            </div>

            <div className="space-y-6">
              <div className="p-6 rounded-2xl border bg-gradient-to-br from-card to-card/50 shadow-sm">
                <h4 className="font-semibold text-lg mb-4 text-gray-900">Basic Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-muted-foreground font-medium">Name:</span>
                    <span className="font-semibold text-right max-w-xs">{formData.name}</span>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-muted-foreground font-medium">Category:</span>
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                      {formData.category}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-muted-foreground font-medium">Description:</span>
                    <span className="text-right max-w-xs text-sm leading-relaxed">{formData.description}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl border bg-gradient-to-br from-card to-card/50 shadow-sm">
                <h4 className="font-semibold text-lg mb-4 text-gray-900">Contact Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Email:</span>
                    <span className="font-medium">{formData.email}</span>
                  </div>
                  {formData.phone && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">Phone:</span>
                      <span className="font-medium">{formData.phone}</span>
                    </div>
                  )}
                  {formData.website && (
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">Website:</span>
                      <span className="font-medium text-blue-600">{formData.website}</span>
                    </div>
                  )}
                </div>
              </div>

              {(logoPreview || formData.logo || bannerPreview || formData.banner) && (
                <div className="p-6 rounded-2xl border bg-gradient-to-br from-card to-card/50 shadow-sm">
                  <h4 className="font-semibold text-lg mb-4 text-gray-900">Branding</h4>
                  <div className="flex gap-6">
                    {(logoPreview || formData.logo) && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Logo</p>
                        <img
                          src={logoPreview || formData.logo || "/placeholder.svg"}
                          alt="Logo"
                          className="w-16 h-16 rounded-xl object-cover shadow-md border-2 border-gray-100"
                        />
                      </div>
                    )}
                    {(bannerPreview || formData.banner) && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">Banner</p>
                        <img
                          src={bannerPreview || formData.banner || "/placeholder.svg"}
                          alt="Banner"
                          className="w-32 h-16 rounded-xl object-cover shadow-md border-2 border-gray-100"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
    }
  }

  return (
    <AuthGuard requiredRole="seller">
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white mx-auto mb-6 shadow-lg">
              <Store className="h-8 w-8" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
              Create Your Store
            </h1>
            <p className="text-muted-foreground text-lg">Set up your store to start selling</p>
          </div>

          <div className="mb-10">
            <div className="flex items-center justify-between mb-6">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200 px-4 py-2">
                Step {currentStep} of {STEPS.length}
              </Badge>
              <span className="text-sm font-medium text-muted-foreground">{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="h-3 mb-6" />
            <div className="flex justify-between">
              {STEPS.map((step) => (
                <div key={step.id} className="text-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold mx-auto transition-all duration-300 ${
                      step.id <= currentStep
                        ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg"
                        : "bg-gray-100 text-gray-400 border-2 border-gray-200"
                    }`}
                  >
                    {step.id < currentStep ? <CheckCircle className="h-5 w-5" /> : step.id}
                  </div>
                  <p
                    className={`text-xs mt-2 font-medium ${step.id <= currentStep ? "text-gray-900" : "text-muted-foreground"}`}
                  >
                    {step.title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Card className="border-0 bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 pb-6">
              <CardTitle className="text-2xl font-bold text-gray-900">{STEPS[currentStep - 1].title}</CardTitle>
              <CardDescription className="text-lg text-muted-foreground">
                {STEPS[currentStep - 1].description}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              {renderStepContent()}

              <div className="flex justify-between pt-8 border-t border-gray-100 mt-8">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-white hover:border-gray-300 transition-all duration-200"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={isLoading}
                  className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-8"
                >
                  {isLoading ? (
                    "Creating..."
                  ) : currentStep === STEPS.length ? (
                    "Create Store"
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}
