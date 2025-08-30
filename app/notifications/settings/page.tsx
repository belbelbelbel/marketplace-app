"use client"

import { useState } from "react"
import { AuthGuard } from "@/components/auth-guard"
import { useNotifications } from "@/lib/notifications-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Mail, Smartphone, Monitor, Volume2, Save, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NotificationSettingsPage() {
  const { preferences, updatePreferences } = useNotifications()
  const [localPreferences, setLocalPreferences] = useState(preferences)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    updatePreferences(localPreferences)
    setIsSaving(false)
  }

  const updateLocalPreferences = (category: keyof typeof localPreferences, key: string, value: boolean) => {
    setLocalPreferences((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value,
      },
    }))
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        {/* Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">
                  Notification Settings
                </h1>
                <p className="text-muted-foreground mt-1">Manage how and when you receive notifications</p>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="space-y-8">
            {/* Email Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Notifications
                </CardTitle>
                <CardDescription>Receive notifications via email to stay updated on important events</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="email-orders">Order Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified about new orders, cancellations, and status changes
                    </p>
                  </div>
                  <Switch
                    id="email-orders"
                    checked={localPreferences.email.orders}
                    onCheckedChange={(checked) => updateLocalPreferences("email", "orders", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="email-messages">Customer Messages</Label>
                    <p className="text-sm text-muted-foreground">Receive emails when customers send you messages</p>
                  </div>
                  <Switch
                    id="email-messages"
                    checked={localPreferences.email.messages}
                    onCheckedChange={(checked) => updateLocalPreferences("email", "messages", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="email-system">System Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Important platform updates and maintenance notifications
                    </p>
                  </div>
                  <Switch
                    id="email-system"
                    checked={localPreferences.email.system}
                    onCheckedChange={(checked) => updateLocalPreferences("email", "system", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="email-marketing">Marketing & Tips</Label>
                    <p className="text-sm text-muted-foreground">
                      Promotional content, tips, and feature announcements
                    </p>
                  </div>
                  <Switch
                    id="email-marketing"
                    checked={localPreferences.email.marketing}
                    onCheckedChange={(checked) => updateLocalPreferences("email", "marketing", checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Push Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Push Notifications
                  <Badge variant="secondary" className="text-xs">
                    Browser
                  </Badge>
                </CardTitle>
                <CardDescription>Get instant notifications in your browser for time-sensitive updates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="push-orders">Order Alerts</Label>
                    <p className="text-sm text-muted-foreground">
                      Instant notifications for new orders and urgent updates
                    </p>
                  </div>
                  <Switch
                    id="push-orders"
                    checked={localPreferences.push.orders}
                    onCheckedChange={(checked) => updateLocalPreferences("push", "orders", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="push-messages">Message Alerts</Label>
                    <p className="text-sm text-muted-foreground">Get notified immediately when customers message you</p>
                  </div>
                  <Switch
                    id="push-messages"
                    checked={localPreferences.push.messages}
                    onCheckedChange={(checked) => updateLocalPreferences("push", "messages", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="push-system">System Alerts</Label>
                    <p className="text-sm text-muted-foreground">Critical system notifications and security alerts</p>
                  </div>
                  <Switch
                    id="push-system"
                    checked={localPreferences.push.system}
                    onCheckedChange={(checked) => updateLocalPreferences("push", "system", checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* In-App Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  In-App Notifications
                </CardTitle>
                <CardDescription>Control how notifications appear while you're using the platform</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="inapp-orders">Order Notifications</Label>
                    <p className="text-sm text-muted-foreground">Show order updates in the notification center</p>
                  </div>
                  <Switch
                    id="inapp-orders"
                    checked={localPreferences.inApp.orders}
                    onCheckedChange={(checked) => updateLocalPreferences("inApp", "orders", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="inapp-messages">Message Notifications</Label>
                    <p className="text-sm text-muted-foreground">Display customer messages in real-time</p>
                  </div>
                  <Switch
                    id="inapp-messages"
                    checked={localPreferences.inApp.messages}
                    onCheckedChange={(checked) => updateLocalPreferences("inApp", "messages", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="inapp-system">System Notifications</Label>
                    <p className="text-sm text-muted-foreground">Show system updates and maintenance notices</p>
                  </div>
                  <Switch
                    id="inapp-system"
                    checked={localPreferences.inApp.system}
                    onCheckedChange={(checked) => updateLocalPreferences("inApp", "system", checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor="inapp-sounds" className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4" />
                      Notification Sounds
                    </Label>
                    <p className="text-sm text-muted-foreground">Play sound alerts for important notifications</p>
                  </div>
                  <Switch
                    id="inapp-sounds"
                    checked={localPreferences.inApp.sounds}
                    onCheckedChange={(checked) => updateLocalPreferences("inApp", "sounds", checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button onClick={handleSave} disabled={isSaving} className="min-w-32">
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Settings
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
