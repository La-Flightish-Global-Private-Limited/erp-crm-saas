/**
 * Professional Barcode Scanning System
 * Supports multiple barcode formats with camera integration
 */

interface BarcodeResult {
  code: string
  format: string
  timestamp: string
  confidence?: number
}

interface ScannerConfig {
  formats: string[]
  camera: "front" | "back"
  continuous: boolean
  beep: boolean
  vibrate: boolean
}

class BarcodeScanner {
  private stream: MediaStream | null = null
  private video: HTMLVideoElement | null = null
  private canvas: HTMLCanvasElement | null = null
  private isScanning = false
  private config: ScannerConfig

  constructor(config: Partial<ScannerConfig> = {}) {
    this.config = {
      formats: ["CODE128", "EAN13", "EAN8", "UPC", "QR_CODE"],
      camera: "back",
      continuous: false,
      beep: true,
      vibrate: true,
      ...config
    }
  }

  async startScanning(
    videoElement: HTMLVideoElement,
    onResult: (result: BarcodeResult) => void,
    onError?: (error: string) => void
  ): Promise<void> {
    try {
      this.video = videoElement
      this.canvas = document.createElement("canvas")
      
      // Request camera access
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: this.config.camera === "back" ? "environment" : "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })
      
      this.video.srcObject = this.stream
      this.video.play()
      
      this.isScanning = true
      this.scanLoop(onResult, onError)
      
    } catch (error) {
      const message = error instanceof Error ? error.message : "Camera access denied"
      onError?.(message)
    }
  }

  stopScanning(): void {
    this.isScanning = false
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop())
      this.stream = null
    }
    
    if (this.video) {
      this.video.srcObject = null
    }
  }

  private async scanLoop(
    onResult: (result: BarcodeResult) => void,
    onError?: (error: string) => void
  ): Promise<void> {
    if (!this.isScanning || !this.video || !this.canvas) return
    
    try {
      const result = await this.detectBarcode()
      if (result) {
        this.handleBarcodeDetected(result, onResult)
        
        if (!this.config.continuous) {
          this.stopScanning()
          return
        }
      }
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Scanning error")
    }
    
    // Continue scanning
    requestAnimationFrame(() => this.scanLoop(onResult, onError))
  }

  private async detectBarcode(): Promise<BarcodeResult | null> {
    if (!this.video || !this.canvas) return null
    
    // In production, use a real barcode detection library like ZXing or QuaggaJS
    // This is a mock implementation
    const mockDetection = Math.random() < 0.1 // 10% chance of detection
    
    if (mockDetection) {
      const formats = ["CODE128", "EAN13", "QR_CODE"]
      const format = formats[Math.floor(Math.random() * formats.length)]
      const code = this.generateMockBarcode(format)
      
      return {
        code,
        format,
        timestamp: new Date().toISOString(),
        confidence: 0.95
      }
    }
    
    return null
  }

  private generateMockBarcode(format: string): string {
    switch (format) {
      case "EAN13":
        return "123456789012" + Math.floor(Math.random() * 10)
      case "CODE128":
        return "ABC" + Math.floor(Math.random() * 1000000)
      case "QR_CODE":
        return `https://example.com/product/${Math.floor(Math.random() * 10000)}`
      default:
        return Math.floor(Math.random() * 1000000).toString()
    }
  }

  private handleBarcodeDetected(result: BarcodeResult, onResult: (result: BarcodeResult) => void): void {
    // Play beep sound
    if (this.config.beep) {
      this.playBeep()
    }
    
    // Vibrate device
    if (this.config.vibrate && navigator.vibrate) {
      navigator.vibrate(200)
    }
    
    onResult(result)
  }

  private playBeep(): void {
    // Create audio context for beep sound
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.value = 800
      oscillator.type = "square"
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.1)
    } catch (error) {
      console.warn("Could not play beep sound:", error)
    }
  }
}

// Utility functions for barcode operations
export function validateBarcode(code: string, format: string): boolean {
  switch (format) {
    case "EAN13":
      return /^\d{13}$/.test(code) && validateEAN13Checksum(code)
    case "EAN8":
      return /^\d{8}$/.test(code)
    case "UPC":
      return /^\d{12}$/.test(code)
    case "CODE128":
      return code.length > 0 && code.length <= 80
    case "QR_CODE":
      return code.length > 0
    default:
      return code.length > 0
  }
}

export function generateBarcode(format: string, data: string): string {
  // In production, use a barcode generation library
  switch (format) {
    case "EAN13":
      return data.padStart(13, "0")
    case "CODE128":
      return data
    case "QR_CODE":
      return data
    default:
      return data
  }
}

export function lookupProduct(barcode: string, tenantId: string): any | null {
  if (typeof window === "undefined") return null
  
  const products = JSON.parse(localStorage.getItem("erp_products") || "[]")
  return products.find((p: any) => 
    p.tenantId === tenantId && 
    (p.barcode === barcode || p.sku === barcode)
  ) || null
}

function validateEAN13Checksum(code: string): boolean {
  const digits = code.split("").map(Number)
  const checksum = digits.pop()!
  
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3)
  }
  
  const calculatedChecksum = (10 - (sum % 10)) % 10
  return calculatedChecksum === checksum
}

export { BarcodeScanner }
export type { BarcodeResult, ScannerConfig }