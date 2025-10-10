"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface MarketplaceWorkflow {
  id: string
  name: string
  description: string
  category: string
  author: string
  rating: number
  downloads: number
  price: number
  tags: string[]
  preview: {
    triggers: string[]
    actions: string[]
    complexity: "Simple" | "Medium" | "Advanced"
  }
}

const marketplaceWorkflows: MarketplaceWorkflow[] = [
  {
    id: "1",
    name: "Advanced Lead Scoring",
    description: "AI-powered lead scoring with behavioral tracking and predictive analytics",
    category: "Sales",
    author: "WorkflowPro",
    rating: 4.8,
    downloads: 1250,
    price: 29,
    tags: ["AI", "Lead Scoring", "Analytics"],
    preview: {
      triggers: ["lead_created", "lead_updated"],
      actions: ["calculate_score", "assign_to_user", "send_notification"],
      complexity: "Advanced"
    }
  },
  {
    id: "2", 
    name: "Multi-Channel Follow-up",
    description: "Automated follow-up sequence across email, SMS, and social media",
    category: "Marketing",
    author: "AutoFlow",
    rating: 4.6,
    downloads: 890,
    price: 19,
    tags: ["Multi-channel", "Follow-up", "Automation"],
    preview: {
      triggers: ["lead_created", "deal_stage_changed"],
      actions: ["send_email", "send_sms", "post_social"],
      complexity: "Medium"
    }
  },
  {
    id: "3",
    name: "Smart Inventory Reorder",
    description: "Predictive inventory management with supplier integration",
    category: "Inventory",
    author: "SupplyChain+",
    rating: 4.9,
    downloads: 650,
    price: 39,
    tags: ["Inventory", "Predictive", "Suppliers"],
    preview: {
      triggers: ["stock_low", "demand_forecast"],
      actions: ["calculate_reorder", "send_po", "notify_team"],
      complexity: "Advanced"
    }
  }
]

export function WorkflowMarketplace() {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  const categories = ["all", "Sales", "Marketing", "Finance", "Inventory", "Support"]

  const filteredWorkflows = marketplaceWorkflows.filter(workflow => {
    const matchesCategory = selectedCategory === "all" || workflow.category === selectedCategory
    const matchesSearch = workflow.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workflow.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workflow.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case "Simple": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "Medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "Advanced": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="text"
          placeholder="Search workflows..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 border border-input rounded-lg bg-background text-foreground"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-input rounded-lg bg-background text-foreground"
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category === "all" ? "All Categories" : category}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorkflows.map((workflow) => (
          <Card key={workflow.id} className="p-6 hover:shadow-lg transition-all">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground text-lg mb-1">{workflow.name}</h3>
                <p className="text-sm text-foreground/60">by {workflow.author}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 mb-1">
                  <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span className="text-sm font-medium">{workflow.rating}</span>
                </div>
                <p className="text-xs text-foreground/60">{workflow.downloads} downloads</p>
              </div>
            </div>

            <p className="text-sm text-foreground/70 mb-4 leading-relaxed">
              {workflow.description}
            </p>

            <div className="flex flex-wrap gap-1 mb-4">
              {workflow.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              <Badge className={`text-xs ${getComplexityColor(workflow.preview.complexity)}`}>
                {workflow.preview.complexity}
              </Badge>
            </div>

            <div className="mb-4">
              <p className="text-xs font-medium text-foreground/60 mb-2">Preview:</p>
              <div className="text-xs text-foreground/60">
                <p>Triggers: {workflow.preview.triggers.join(", ")}</p>
                <p>Actions: {workflow.preview.actions.length} configured</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-lg font-bold text-foreground">
                ${workflow.price}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Preview
                </Button>
                <Button size="sm">
                  Install
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredWorkflows.length === 0 && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No workflows found</h3>
          <p className="text-foreground/60">Try adjusting your search or category filter.</p>
        </div>
      )}
    </div>
  )
}