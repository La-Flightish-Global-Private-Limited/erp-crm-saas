"use client"

import Link from "next/link"
import { ArrowRight, Check, Users, Shield, Zap, BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100">
      <header className="px-6 py-4 flex items-center justify-between border-b bg-white/80 backdrop-blur-sm">
        <div className="text-2xl font-bold text-black">ERP/CRM Platform</div>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-neutral-600 hover:text-black transition-colors">
            Sign In
          </Link>
          <Link
            href="/auth/signup"
            className="bg-black text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main>
        <section className="px-6 py-20 text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-black mb-6">
            Complete Business Management
            <span className="block text-neutral-600">in One Platform</span>
          </h1>
          <p className="text-xl text-neutral-600 mb-8 max-w-2xl mx-auto">
            Streamline your CRM, ERP, and business operations with our comprehensive multi-tenant platform.
            Built for modern businesses that need scalability and security.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/auth/signup"
              className="bg-black text-white px-8 py-4 rounded-lg hover:bg-neutral-800 transition-colors flex items-center gap-2 text-lg font-medium"
            >
              Start Free Trial
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth/login"
              className="border border-neutral-300 text-black px-8 py-4 rounded-lg hover:bg-neutral-50 transition-colors text-lg font-medium"
            >
              View Demo
            </Link>
          </div>
        </section>

        <section className="px-6 py-16 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-black mb-12">Everything You Need</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">CRM Management</h3>
                <p className="text-neutral-600">Complete customer relationship management with leads, contacts, and sales pipeline.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">ERP Operations</h3>
                <p className="text-neutral-600">Inventory, orders, finance, and vendor management in one integrated system.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Enterprise Security</h3>
                <p className="text-neutral-600">Role-based access control, audit logs, and compliance features built-in.</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Multi-Tenant</h3>
                <p className="text-neutral-600">Isolated tenant data with customizable workflows and integrations.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 bg-neutral-50">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-black mb-8">Trusted by Growing Businesses</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-black mb-2">500+</div>
                <div className="text-neutral-600">Active Organizations</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-black mb-2">99.9%</div>
                <div className="text-neutral-600">Uptime Guarantee</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-2xl font-bold text-black mb-2">24/7</div>
                <div className="text-neutral-600">Support Available</div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-20 bg-black text-white text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Business?</h2>
            <p className="text-xl text-neutral-300 mb-8">
              Join hundreds of companies already using our platform to streamline their operations.
            </p>
            <Link
              href="/auth/signup"
              className="bg-white text-black px-8 py-4 rounded-lg hover:bg-neutral-100 transition-colors inline-flex items-center gap-2 text-lg font-medium"
            >
              Start Your Free Trial
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="px-6 py-8 bg-white border-t text-center text-neutral-600">
        <p>&copy; 2024 ERP/CRM Platform. All rights reserved.</p>
      </footer>
    </div>
  )
}
