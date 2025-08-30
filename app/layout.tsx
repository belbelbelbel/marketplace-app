import type React from "react"
import type { Metadata } from "next"
import { Montserrat, Open_Sans, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/lib/auth-context"
import { StoreProvider } from "@/lib/store-context"
import { ProductProvider } from "@/lib/product-context"
import { ChatProvider } from "@/lib/chat-context"
import { AnalyticsProvider } from "@/lib/analytics-context"
import { NotificationsProvider } from "@/lib/notifications-context"
import { FirebaseProvider } from "@/lib/firebase-context"
import { OrderProvider } from "@/lib/order-context"
import { LiveChatProvider } from "@/lib/live-chat-context"
import "./globals.css"
import { Suspense } from "react"

const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heading",
  weight: ["400", "600", "700", "900"],
})

const openSans = Open_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400", "500", "600"],
})

export const metadata: Metadata = {
  title: "MarketPlace AI - Sophisticated Marketplace with AI Customer Service",
  description:
    "Create stunning stores, showcase products beautifully, and get intelligent AI-powered customer service with real-time support",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${openSans.variable} ${montserrat.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Suspense fallback={null}>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
            <FirebaseProvider>
              <AuthProvider>
                <StoreProvider>
                  <ProductProvider>
                    <OrderProvider>
                      <LiveChatProvider>
                        <ChatProvider>
                          <AnalyticsProvider>
                            <NotificationsProvider>{children}</NotificationsProvider>
                          </AnalyticsProvider>
                        </ChatProvider>
                      </LiveChatProvider>
                    </OrderProvider>
                  </ProductProvider>
                </StoreProvider>
              </AuthProvider>
            </FirebaseProvider>
          </ThemeProvider>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
