/**
 * Mobile Responsiveness and Touch Interface System
 * Optimized layouts and touch-friendly interactions
 */

interface TouchGesture {
  type: "tap" | "swipe" | "pinch" | "long-press"
  startX: number
  startY: number
  endX?: number
  endY?: number
  duration: number
  target: HTMLElement
}

interface MobileLayout {
  breakpoint: "mobile" | "tablet" | "desktop"
  columns: number
  spacing: string
  fontSize: string
  buttonSize: string
}

class MobileResponsiveManager {
  private currentBreakpoint: "mobile" | "tablet" | "desktop" = "desktop"
  private touchStartTime = 0
  private touchStartPos = { x: 0, y: 0 }
  private gestureHandlers: Map<string, (gesture: TouchGesture) => void> = new Map()

  constructor() {
    this.initializeResponsiveSystem()
    this.setupTouchHandlers()
  }

  private initializeResponsiveSystem(): void {
    // Set up responsive breakpoints
    this.updateBreakpoint()
    window.addEventListener("resize", () => this.updateBreakpoint())
    
    // Add mobile-specific CSS classes
    this.addMobileStyles()
  }

  private updateBreakpoint(): void {
    const width = window.innerWidth
    const oldBreakpoint = this.currentBreakpoint
    
    if (width < 768) {
      this.currentBreakpoint = "mobile"
    } else if (width < 1024) {
      this.currentBreakpoint = "tablet"
    } else {
      this.currentBreakpoint = "desktop"
    }
    
    if (oldBreakpoint !== this.currentBreakpoint) {
      this.applyBreakpointStyles()
      this.dispatchBreakpointChange()
    }
  }

  private setupTouchHandlers(): void {
    document.addEventListener("touchstart", this.handleTouchStart.bind(this), { passive: false })
    document.addEventListener("touchend", this.handleTouchEnd.bind(this), { passive: false })
    document.addEventListener("touchmove", this.handleTouchMove.bind(this), { passive: false })
  }

  private handleTouchStart(event: TouchEvent): void {
    const touch = event.touches[0]
    this.touchStartTime = Date.now()
    this.touchStartPos = { x: touch.clientX, y: touch.clientY }
  }

  private handleTouchEnd(event: TouchEvent): void {
    const touch = event.changedTouches[0]
    const duration = Date.now() - this.touchStartTime
    const endPos = { x: touch.clientX, y: touch.clientY }
    
    const gesture = this.detectGesture(
      this.touchStartPos,
      endPos,
      duration,
      event.target as HTMLElement
    )
    
    if (gesture) {
      this.handleGesture(gesture)
    }
  }

  private handleTouchMove(event: TouchEvent): void {
    // Prevent default scrolling for custom gestures
    if (this.shouldPreventDefault(event)) {
      event.preventDefault()
    }
  }

  private detectGesture(
    start: { x: number; y: number },
    end: { x: number; y: number },
    duration: number,
    target: HTMLElement
  ): TouchGesture | null {
    const deltaX = end.x - start.x
    const deltaY = end.y - start.y
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
    
    // Long press
    if (duration > 500 && distance < 10) {
      return {
        type: "long-press",
        startX: start.x,
        startY: start.y,
        duration,
        target
      }
    }
    
    // Swipe
    if (distance > 50 && duration < 300) {
      return {
        type: "swipe",
        startX: start.x,
        startY: start.y,
        endX: end.x,
        endY: end.y,
        duration,
        target
      }
    }
    
    // Tap
    if (distance < 10 && duration < 200) {
      return {
        type: "tap",
        startX: start.x,
        startY: start.y,
        duration,
        target
      }
    }
    
    return null
  }

  private handleGesture(gesture: TouchGesture): void {
    const handler = this.gestureHandlers.get(gesture.type)
    if (handler) {
      handler(gesture)
    }
    
    // Default gesture behaviors
    switch (gesture.type) {
      case "swipe":
        this.handleSwipeGesture(gesture)
        break
      case "long-press":
        this.handleLongPressGesture(gesture)
        break
    }
  }

  private handleSwipeGesture(gesture: TouchGesture): void {
    if (!gesture.endX || !gesture.endY) return
    
    const deltaX = gesture.endX - gesture.startX
    const deltaY = gesture.endY - gesture.startY
    
    // Horizontal swipe
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) {
        this.dispatchCustomEvent("swipe-right", gesture)
      } else {
        this.dispatchCustomEvent("swipe-left", gesture)
      }
    }
    // Vertical swipe
    else {
      if (deltaY > 0) {
        this.dispatchCustomEvent("swipe-down", gesture)
      } else {
        this.dispatchCustomEvent("swipe-up", gesture)
      }
    }
  }

  private handleLongPressGesture(gesture: TouchGesture): void {
    // Add haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate(50)
    }
    
    this.dispatchCustomEvent("long-press", gesture)
  }

  private shouldPreventDefault(event: TouchEvent): boolean {
    const target = event.target as HTMLElement
    
    // Don't prevent default for input elements
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
      return false
    }
    
    // Prevent default for custom swipe areas
    return target.classList.contains("swipe-area") || 
           target.closest(".swipe-area") !== null
  }

  private applyBreakpointStyles(): void {
    const layout = this.getLayoutForBreakpoint(this.currentBreakpoint)
    
    document.documentElement.style.setProperty("--mobile-columns", layout.columns.toString())
    document.documentElement.style.setProperty("--mobile-spacing", layout.spacing)
    document.documentElement.style.setProperty("--mobile-font-size", layout.fontSize)
    document.documentElement.style.setProperty("--mobile-button-size", layout.buttonSize)
    
    // Update body class
    document.body.className = document.body.className
      .replace(/\b(mobile|tablet|desktop)-layout\b/g, "")
    document.body.classList.add(`${this.currentBreakpoint}-layout`)
  }

  private getLayoutForBreakpoint(breakpoint: string): MobileLayout {
    const layouts: Record<string, MobileLayout> = {
      mobile: {
        breakpoint: "mobile",
        columns: 1,
        spacing: "0.5rem",
        fontSize: "14px",
        buttonSize: "44px"
      },
      tablet: {
        breakpoint: "tablet",
        columns: 2,
        spacing: "1rem",
        fontSize: "16px",
        buttonSize: "40px"
      },
      desktop: {
        breakpoint: "desktop",
        columns: 3,
        spacing: "1.5rem",
        fontSize: "16px",
        buttonSize: "36px"
      }
    }
    
    return layouts[breakpoint]
  }

  private addMobileStyles(): void {
    const style = document.createElement("style")
    style.textContent = `
      /* Mobile-first responsive styles */
      .mobile-layout {
        --touch-target-size: 44px;
        --mobile-padding: 1rem;
      }
      
      .tablet-layout {
        --touch-target-size: 40px;
        --mobile-padding: 1.5rem;
      }
      
      .desktop-layout {
        --touch-target-size: 36px;
        --mobile-padding: 2rem;
      }
      
      /* Touch-friendly buttons */
      .touch-button {
        min-height: var(--touch-target-size);
        min-width: var(--touch-target-size);
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: var(--mobile-font-size);
        touch-action: manipulation;
      }
      
      /* Mobile navigation */
      .mobile-nav {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        background: white;
        border-top: 1px solid #e5e7eb;
        padding: 0.5rem;
        z-index: 1000;
      }
      
      /* Swipe areas */
      .swipe-area {
        touch-action: pan-y;
        user-select: none;
      }
      
      /* Mobile cards */
      .mobile-card {
        margin: 0.5rem;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }
      
      /* Responsive grid */
      .responsive-grid {
        display: grid;
        grid-template-columns: repeat(var(--mobile-columns), 1fr);
        gap: var(--mobile-spacing);
        padding: var(--mobile-padding);
      }
      
      /* Mobile form styles */
      .mobile-form input,
      .mobile-form select,
      .mobile-form textarea {
        min-height: var(--touch-target-size);
        font-size: 16px; /* Prevents zoom on iOS */
        border-radius: 8px;
        padding: 0.75rem;
      }
      
      /* Hide desktop elements on mobile */
      @media (max-width: 767px) {
        .desktop-only { display: none !important; }
        .mobile-hidden { display: none !important; }
      }
      
      /* Tablet styles */
      @media (min-width: 768px) and (max-width: 1023px) {
        .tablet-hidden { display: none !important; }
      }
      
      /* Desktop styles */
      @media (min-width: 1024px) {
        .mobile-only { display: none !important; }
      }
    `
    
    document.head.appendChild(style)
  }

  private dispatchBreakpointChange(): void {
    const event = new CustomEvent("breakpoint-change", {
      detail: { breakpoint: this.currentBreakpoint }
    })
    window.dispatchEvent(event)
  }

  private dispatchCustomEvent(type: string, gesture: TouchGesture): void {
    const event = new CustomEvent(type, {
      detail: gesture,
      bubbles: true
    })
    gesture.target.dispatchEvent(event)
  }

  // Public API
  public getCurrentBreakpoint(): string {
    return this.currentBreakpoint
  }

  public isMobile(): boolean {
    return this.currentBreakpoint === "mobile"
  }

  public isTablet(): boolean {
    return this.currentBreakpoint === "tablet"
  }

  public isDesktop(): boolean {
    return this.currentBreakpoint === "desktop"
  }

  public onGesture(type: string, handler: (gesture: TouchGesture) => void): void {
    this.gestureHandlers.set(type, handler)
  }

  public enablePullToRefresh(element: HTMLElement, onRefresh: () => void): void {
    let startY = 0
    let currentY = 0
    let isPulling = false
    
    element.addEventListener("touchstart", (e) => {
      startY = e.touches[0].clientY
    })
    
    element.addEventListener("touchmove", (e) => {
      currentY = e.touches[0].clientY
      const diff = currentY - startY
      
      if (diff > 0 && element.scrollTop === 0) {
        isPulling = true
        e.preventDefault()
        
        // Visual feedback
        element.style.transform = `translateY(${Math.min(diff * 0.5, 100)}px)`
        element.style.opacity = (1 - Math.min(diff * 0.01, 0.3)).toString()
      }
    })
    
    element.addEventListener("touchend", () => {
      if (isPulling && currentY - startY > 100) {
        onRefresh()
      }
      
      // Reset
      element.style.transform = ""
      element.style.opacity = ""
      isPulling = false
    })
  }
}

// Utility functions
export function isTouchDevice(): boolean {
  return "ontouchstart" in window || navigator.maxTouchPoints > 0
}

export function getViewportSize(): { width: number; height: number } {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  }
}

export function addTouchRipple(element: HTMLElement): void {
  element.addEventListener("touchstart", (e) => {
    const rect = element.getBoundingClientRect()
    const x = e.touches[0].clientX - rect.left
    const y = e.touches[0].clientY - rect.top
    
    const ripple = document.createElement("div")
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      transform: scale(0);
      animation: ripple 0.6s linear;
      left: ${x - 10}px;
      top: ${y - 10}px;
      width: 20px;
      height: 20px;
      pointer-events: none;
    `
    
    element.style.position = "relative"
    element.style.overflow = "hidden"
    element.appendChild(ripple)
    
    setTimeout(() => ripple.remove(), 600)
  })
  
  // Add ripple animation
  if (!document.querySelector("#ripple-animation")) {
    const style = document.createElement("style")
    style.id = "ripple-animation"
    style.textContent = `
      @keyframes ripple {
        to {
          transform: scale(4);
          opacity: 0;
        }
      }
    `
    document.head.appendChild(style)
  }
}

// Initialize mobile responsive system
export const mobileManager = new MobileResponsiveManager()

export type { TouchGesture, MobileLayout }