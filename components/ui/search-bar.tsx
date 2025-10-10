"use client"

import { useState, useEffect } from "react"
import { Search, X, Clock } from "lucide-react"

interface SearchBarProps {
  placeholder?: string
  onSearch: (query: string) => void
  onClear: () => void
  showRecentSearches?: boolean
}

export function SearchBar({ 
  placeholder = "Search...", 
  onSearch, 
  onClear,
  showRecentSearches = true 
}: SearchBarProps) {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  // Skip heavy localStorage operations for faster loading

  const handleSearch = (searchQuery: string) => {
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim())
      
      if (showRecentSearches) {
        const updated = [searchQuery.trim(), ...recentSearches.filter(s => s !== searchQuery.trim())].slice(0, 5)
        setRecentSearches(updated)
        localStorage.setItem("recentSearches", JSON.stringify(updated))
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch(query)
      setIsFocused(false)
    }
    if (e.key === "Escape") {
      setIsFocused(false)
    }
  }

  const handleClear = () => {
    setQuery("")
    onClear()
    setIsFocused(false)
  }

  const selectRecentSearch = (search: string) => {
    setQuery(search)
    handleSearch(search)
    setIsFocused(false)
  }

  const removeRecentSearch = (search: string) => {
    const updated = recentSearches.filter(s => s !== search)
    setRecentSearches(updated)
    localStorage.setItem("recentSearches", JSON.stringify(updated))
  }

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 border border-input rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isFocused && showRecentSearches && recentSearches.length > 0 && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsFocused(false)} />
          <div className="absolute top-full mt-1 w-full bg-card border border-border rounded-lg shadow-lg z-50 py-2">
            <div className="px-3 py-1 text-xs text-muted-foreground border-b border-border">
              Recent searches
            </div>
            {recentSearches.map((search, index) => (
              <div
                key={index}
                className="flex items-center justify-between px-3 py-2 hover:bg-accent cursor-pointer group"
              >
                <div
                  className="flex items-center gap-2 flex-1"
                  onClick={() => selectRecentSearch(search)}
                >
                  <Clock className="w-3 h-3 text-muted-foreground" />
                  <span className="text-sm text-foreground">{search}</span>
                </div>
                <button
                  onClick={() => removeRecentSearch(search)}
                  className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}