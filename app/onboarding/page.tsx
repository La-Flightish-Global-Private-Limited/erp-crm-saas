"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getCurrentUser, getCurrentTenant } from "@/lib/auth"
import { Check, ArrowRight, Users, Package, Settings } from "lucide-react"

const ONBOARDING_STEPS = [
  {
    id: "welcome",
    title: "Welcome to Your Platform",
    description: "Let's get you set up with everything you need to succeed.",
    icon: Settings,
  },
  {
    id: "team",
    title: "Invite Your Team",
    description: "Add team members and assign roles to get everyone collaborating.",
    icon: Users,
  },
  {
    id: "data",
    title: "Import Your Data",
    description: "Bring in your existing contacts, products, and business data.",
    icon: Package,
  },
  {
    id: "complete",
    title: "You're All Set!",
    description: "Your platform is ready. Start managing your business operations.",
    icon: Check,
  },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [user, setUser] = useState(null)
  const [tenant, setTenant] = useState(null)
  const [teamData, setTeamData] = useState({ emails: [""] })
  const [importData, setImportData] = useState({ contacts: false, products: false, orders: false })

  useEffect(() => {
    const currentUser = getCurrentUser()
    const currentTenant = getCurrentTenant()
    
    if (!currentUser) {
      router.push("/auth/login")
      return
    }
    
    setUser(currentUser)
    setTenant(currentTenant)
  }, [router])

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      localStorage.setItem("onboardingComplete", "true")
      router.push("/dashboard")
    }
  }

  const handleSkip = () => {
    localStorage.setItem("onboardingComplete", "true")
    router.push("/dashboard")
  }

  const addTeamMember = () => {
    setTeamData({ emails: [...teamData.emails, ""] })
  }

  const updateTeamEmail = (index: number, email: string) => {
    const newEmails = [...teamData.emails]
    newEmails[index] = email
    setTeamData({ emails: newEmails })
  }

  const sendInvites = () => {
    const validEmails = teamData.emails.filter(email => email.includes("@"))
    if (validEmails.length > 0) {
      console.log("Sending invites to:", validEmails)
    }
    handleNext()
  }

  const handleImport = () => {
    const selectedImports = Object.entries(importData)
      .filter(([_, selected]) => selected)
      .map(([type, _]) => type)
    
    if (selectedImports.length > 0) {
      console.log("Importing:", selectedImports)
    }
    handleNext()
  }

  if (!user || !tenant) return null

  const currentStepData = ONBOARDING_STEPS[currentStep]
  const Icon = currentStepData.icon

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {ONBOARDING_STEPS.map((step, index) => (
                <div
                  key={step.id}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index <= currentStep
                      ? "bg-black text-white"
                      : "bg-neutral-200 text-neutral-500"
                  }`}
                >
                  {index < currentStep ? <Check className="w-4 h-4" /> : index + 1}
                </div>
              ))}
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div
                className="bg-black h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-black/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Icon className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-2xl font-bold text-black mb-2">{currentStepData.title}</h1>
            <p className="text-neutral-600">{currentStepData.description}</p>
          </div>

          <div className="mb-8">
            {currentStep === 0 && (
              <div className="text-center space-y-4">
                <div className="bg-neutral-50 p-6 rounded-lg">
                  <h3 className="font-semibold text-black mb-2">Organization: {tenant.name}</h3>
                  <p className="text-sm text-neutral-600 mb-4">Type: {tenant.type}</p>
                  <p className="text-sm text-neutral-600">
                    Welcome, {user.name}! You're set up as an Admin with full access to all features.
                  </p>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-black">Invite Team Members</h3>
                {teamData.emails.map((email, index) => (
                  <input
                    key={index}
                    type="email"
                    value={email}
                    onChange={(e) => updateTeamEmail(index, e.target.value)}
                    placeholder="colleague@company.com"
                    className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  />
                ))}
                <button
                  onClick={addTeamMember}
                  className="text-black hover:underline text-sm"
                >
                  + Add another email
                </button>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-black mb-4">What would you like to import?</h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={importData.contacts}
                      onChange={(e) => setImportData({ ...importData, contacts: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <div>
                      <div className="font-medium">Contacts & Leads</div>
                      <div className="text-sm text-neutral-600">Import your customer database</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={importData.products}
                      onChange={(e) => setImportData({ ...importData, products: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <div>
                      <div className="font-medium">Products & Inventory</div>
                      <div className="text-sm text-neutral-600">Import your product catalog</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={importData.orders}
                      onChange={(e) => setImportData({ ...importData, orders: e.target.checked })}
                      className="w-4 h-4"
                    />
                    <div>
                      <div className="font-medium">Orders & Invoices</div>
                      <div className="text-sm text-neutral-600">Import your transaction history</div>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="text-center space-y-4">
                <div className="bg-green-50 p-6 rounded-lg">
                  <Check className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="font-semibold text-black mb-2">Setup Complete!</h3>
                  <p className="text-sm text-neutral-600">
                    Your ERP/CRM platform is ready to use. You can always adjust settings later.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={handleSkip}
              className="text-neutral-600 hover:text-black transition-colors"
            >
              Skip for now
            </button>
            <button
              onClick={
                currentStep === 1 ? sendInvites :
                currentStep === 2 ? handleImport :
                handleNext
              }
              className="bg-black text-white px-6 py-3 rounded-lg hover:bg-neutral-800 transition-colors flex items-center gap-2"
            >
              {currentStep === ONBOARDING_STEPS.length - 1 ? "Go to Dashboard" : "Continue"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}