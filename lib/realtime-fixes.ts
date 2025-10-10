/**
 * Real-time Integration Fixes
 * Addresses real-time data sync issues
 */

// Simple WebSocket mock for development
class MockWebSocket {
  onopen: ((event: Event) => void) | null = null
  onmessage: ((event: MessageEvent) => void) | null = null
  onclose: ((event: CloseEvent) => void) | null = null
  onerror: ((event: Event) => void) | null = null
  readyState = 1 // OPEN

  constructor(url: string) {
    setTimeout(() => {
      this.onopen?.(new Event('open'))
    }, 100)
  }

  send(data: string) {
    // Echo back for testing
    setTimeout(() => {
      this.onmessage?.(new MessageEvent('message', { data }))
    }, 50)
  }

  close() {
    this.readyState = 3 // CLOSED
    this.onclose?.(new CloseEvent('close'))
  }
}

// Real-time data synchronizer
export class DataSync {
  private listeners = new Map<string, Set<Function>>()
  private ws: WebSocket | MockWebSocket | null = null

  constructor() {
    this.connect()
  }

  private connect() {
    try {
      // Use mock WebSocket for development
      this.ws = new MockWebSocket('ws://localhost:8080')
      this.setupHandlers()
    } catch {
      console.log('Using mock WebSocket for development')
    }
  }

  private setupHandlers() {
    if (!this.ws) return

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        this.emit(data.type, data.payload)
      } catch (e) {
        console.error('Failed to parse message:', e)
      }
    }
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  off(event: string, callback: Function) {
    this.listeners.get(event)?.delete(callback)
  }

  emit(event: string, data: any) {
    this.listeners.get(event)?.forEach(callback => {
      try {
        callback(data)
      } catch (e) {
        console.error('Listener error:', e)
      }
    })
  }

  broadcast(type: string, payload: any) {
    if (this.ws?.readyState === 1) {
      this.ws.send(JSON.stringify({ type, payload }))
    }
    
    // Also emit locally for immediate UI updates
    this.emit(type, payload)
  }

  // Sync data changes
  syncCreate(entity: string, data: any) {
    this.broadcast('create', { entity, data })
    this.updateLocalStorage(entity, data, 'create')
  }

  syncUpdate(entity: string, id: string, data: any) {
    this.broadcast('update', { entity, id, data })
    this.updateLocalStorage(entity, { id, ...data }, 'update')
  }

  syncDelete(entity: string, id: string) {
    this.broadcast('delete', { entity, id })
    this.updateLocalStorage(entity, { id }, 'delete')
  }

  private updateLocalStorage(entity: string, data: any, action: string) {
    const key = `erp_${entity}`
    const items = JSON.parse(localStorage.getItem(key) || '[]')
    
    switch (action) {
      case 'create':
        items.push(data)
        break
      case 'update':
        const updateIndex = items.findIndex((item: any) => item.id === data.id)
        if (updateIndex !== -1) {
          items[updateIndex] = { ...items[updateIndex], ...data }
        }
        break
      case 'delete':
        const deleteIndex = items.findIndex((item: any) => item.id === data.id)
        if (deleteIndex !== -1) {
          items.splice(deleteIndex, 1)
        }
        break
    }
    
    localStorage.setItem(key, JSON.stringify(items))
    
    // Trigger storage event for other tabs
    window.dispatchEvent(new StorageEvent('storage', {
      key,
      newValue: JSON.stringify(items)
    }))
  }
}

// Global instance
export const dataSync = new DataSync()

// React hook for real-time data
export function useRealtimeData(entity: string) {
  const [data, setData] = React.useState(() => {
    return JSON.parse(localStorage.getItem(`erp_${entity}`) || '[]')
  })

  React.useEffect(() => {
    const handleUpdate = () => {
      setData(JSON.parse(localStorage.getItem(`erp_${entity}`) || '[]'))
    }

    // Listen for real-time updates
    dataSync.on('create', (payload: any) => {
      if (payload.entity === entity) handleUpdate()
    })
    dataSync.on('update', (payload: any) => {
      if (payload.entity === entity) handleUpdate()
    })
    dataSync.on('delete', (payload: any) => {
      if (payload.entity === entity) handleUpdate()
    })

    // Listen for storage changes (other tabs)
    window.addEventListener('storage', (e) => {
      if (e.key === `erp_${entity}`) handleUpdate()
    })

    return () => {
      dataSync.off('create', handleUpdate)
      dataSync.off('update', handleUpdate)
      dataSync.off('delete', handleUpdate)
    }
  }, [entity])

  return data
}