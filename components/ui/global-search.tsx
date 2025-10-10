"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, Users, Package, ShoppingCart, FileText, Building2 } from "lucide-react"

interface SearchResult {
  id: string
  type: "contact" | "lead" | "product" | "order" | "invoice" | "vendor"
  title: string
  subtitle: string
  url: string
}

export function GlobalSearch() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  // Mock search data
  const searchData: SearchResult[] = [
    {
      id: "1",
      type: "contact",
      title: "John Doe",
      subtitle: "Acme Corp - john@acme.com",
      url: "/dashboard/contacts"
    },
    {
      id: "2", 
      type: "lead",
      title: "Tech Solutions Lead",
      subtitle: "Qualified - $50,000 potential",
      url: "/dashboard/leads"
    },
    {
      id: "3",
      type: "product", 
      title: "Office Chair Pro",
      subtitle: "SKU: OC-001 - 45 in stock",
      url: "/dashboard/inventory"
    },
    {
      id: "4",
      type: "order",
      title: "Order #1234",
      subtitle: "Acme Corp - $2,500 - Pending",
      url: "/dashboard/orders"
    },
    {
      id: "5",
      type: "invoice",
      title: "Invoice #INV-001", 
      subtitle: "$1,200 - Paid",
      url: "/dashboard/finance"
    },
    {
      id: "6",
      type: "vendor",
      title: "Supplies Inc",
      subtitle: "Office supplies vendor",
      url: "/dashboard/vendors"
    }
  ]

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setIsOpen(true)
        setTimeout(() => inputRef.current?.focus(), 100)
      }
      if (e.key === "Escape") {
        setIsOpen(false)
        setQuery("")
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  useEffect(() => {
    if (query.length > 0) {
      setLoading(true)
      // Simulate API delay
      const timer = setTimeout(() => {
        const filtered = searchData.filter(item =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(query.toLowerCase())
        )
        setResults(filtered)
        setLoading(false)
      }, 200)
      return () => clearTimeout(timer)
    } else {
      setResults([])
      setLoading(false)
    }
  }, [query])

  const getIcon = (type: SearchResult["type"]) => {
    switch (type) {
      case "contact": return <Users className="w-4 h-4 text-blue-600" />
      case "lead": return <Users className="w-4 h-4 text-green-600" />
      case "product": return <Package className="w-4 h-4 text-purple-600" />
      case "order": return <ShoppingCart className="w-4 h-4 text-orange-600" />
      case "invoice": return <FileText className="w-4 h-4 text-red-600" />
      case "vendor": return <Building2 className="w-4 h-4 text-gray-600" />
    }
  }

  const handleResultClick = (result: SearchResult) => {
    router.push(result.url)
    setIsOpen(false)
    setQuery("")
  }

  return (
    <>
      <button
        onClick={() => {
          setIsOpen(true)
          setTimeout(() => inputRef.current?.focus(), 100)
        }}
        className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground bg-accent/50 rounded-lg hover:bg-accent transition-colors min-w-[200px] justify-start"
      >
        <Search className="w-4 h-4" />
        <span>Search...</span>
        <kbd className="ml-auto text-xs bg-muted px-1.5 py-0.5 rounded">⌘K</kbd>
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-lg bg-card border border-border rounded-lg shadow-lg z-50">
            <div className="p-4 border-b border-border">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search contacts, orders, products..."
                  className="w-full pl-10 pr-4 py-2 bg-transparent border-0 focus:outline-none text-foreground placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-muted-foreground">
                  Searching...
                </div>
              ) : results.length > 0 ? (
                results.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => handleResultClick(result)}
                    className="w-full p-4 text-left hover:bg-accent transition-colors border-b border-border last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      {getIcon(result.type)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {result.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {result.subtitle}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground capitalize">
                        {result.type}
                      </span>
                    </div>
                  </button>
                ))
              ) : query.length > 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  No results found for "{query}"
                </div>
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  Start typing to search...
                </div>
              )}
            </div>

            {results.length === 0 && query.length === 0 && (
              <div className="p-4 border-t border-border">
                <p className="text-xs text-muted-foreground text-center">
                  Press <kbd className="bg-muted px-1 py-0.5 rounded text-xs">⌘K</kbd> to open search
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}