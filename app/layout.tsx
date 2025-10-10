import type React from "react"
import type { Metadata } from "next"
import { Suspense } from "react"

import "./globals.css"
import { ThemeProvider } from "@/lib/theme"
import { ToastProvider } from "@/lib/toast"
import { ToastContainer } from "@/components/ui/toast-container"

import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "ERP/CRM Platform",
  description: "Multi-tenant AI SaaS ERP/CRM System",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <ToastProvider>
            <Suspense fallback={null}>{children}</Suspense>
            <ToastContainer />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
