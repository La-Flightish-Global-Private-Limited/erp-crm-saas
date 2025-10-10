/**
 * Data Mapping & Entity Relationships
 * Fixes data mapping and relationship issues
 */

// Entity relationship mappings
export const ENTITY_MAPPINGS = {
  contacts: {
    storage: 'erp_contacts',
    relations: {
      leads: { field: 'contactId', type: 'one-to-many' },
      deals: { field: 'contactId', type: 'one-to-many' },
      orders: { field: 'customerId', type: 'one-to-many' }
    }
  },
  leads: {
    storage: 'erp_leads',
    relations: {
      contacts: { field: 'contactId', type: 'many-to-one' },
      deals: { field: 'leadId', type: 'one-to-one' }
    }
  },
  deals: {
    storage: 'erp_deals',
    relations: {
      contacts: { field: 'contactId', type: 'many-to-one' },
      leads: { field: 'leadId', type: 'one-to-one' },
      orders: { field: 'dealId', type: 'one-to-many' }
    }
  },
  orders: {
    storage: 'erp_orders',
    relations: {
      contacts: { field: 'customerId', type: 'many-to-one' },
      deals: { field: 'dealId', type: 'many-to-one' },
      invoices: { field: 'sourceOrderId', type: 'one-to-many' }
    }
  },
  invoices: {
    storage: 'finance_invoices',
    relations: {
      orders: { field: 'sourceOrderId', type: 'many-to-one' },
      contacts: { field: 'customerId', type: 'many-to-one' }
    }
  },
  products: {
    storage: 'erp_products',
    relations: {
      orders: { field: 'items.productId', type: 'many-to-many' }
    }
  }
} as const

// Data mapper class
export class DataMapper {
  // Get entity with relationships
  static getWithRelations(entityType: keyof typeof ENTITY_MAPPINGS, id: string) {
    const config = ENTITY_MAPPINGS[entityType]
    const entities = JSON.parse(localStorage.getItem(config.storage) || '[]')
    const entity = entities.find((e: any) => e.id === id)
    
    if (!entity) return null

    // Load related data
    const relations: any = {}
    Object.entries(config.relations).forEach(([relatedEntity, relation]) => {
      const relatedConfig = ENTITY_MAPPINGS[relatedEntity as keyof typeof ENTITY_MAPPINGS]
      const relatedEntities = JSON.parse(localStorage.getItem(relatedConfig.storage) || '[]')
      
      if (relation.type === 'one-to-many') {
        relations[relatedEntity] = relatedEntities.filter((re: any) => re[relation.field] === id)
      } else if (relation.type === 'many-to-one') {
        relations[relatedEntity] = relatedEntities.find((re: any) => re.id === entity[relation.field])
      } else if (relation.type === 'one-to-one') {
        relations[relatedEntity] = relatedEntities.find((re: any) => re[relation.field] === id)
      }
    })

    return { ...entity, relations }
  }

  // Update entity and sync relationships
  static updateWithRelations(entityType: keyof typeof ENTITY_MAPPINGS, id: string, updates: any) {
    const config = ENTITY_MAPPINGS[entityType]
    const entities = JSON.parse(localStorage.getItem(config.storage) || '[]')
    const index = entities.findIndex((e: any) => e.id === id)
    
    if (index === -1) return null

    entities[index] = { ...entities[index], ...updates, updatedAt: new Date().toISOString() }
    localStorage.setItem(config.storage, JSON.stringify(entities))

    // Sync related entities if needed
    if (updates.relations) {
      Object.entries(updates.relations).forEach(([relatedEntity, relatedData]: [string, any]) => {
        const relatedConfig = ENTITY_MAPPINGS[relatedEntity as keyof typeof ENTITY_MAPPINGS]
        if (relatedConfig && relatedData) {
          const relatedEntities = JSON.parse(localStorage.getItem(relatedConfig.storage) || '[]')
          const relatedIndex = relatedEntities.findIndex((re: any) => re.id === relatedData.id)
          
          if (relatedIndex !== -1) {
            relatedEntities[relatedIndex] = { ...relatedEntities[relatedIndex], ...relatedData }
            localStorage.setItem(relatedConfig.storage, JSON.stringify(relatedEntities))
          }
        }
      })
    }

    return entities[index]
  }

  // Create entity with relationships
  static createWithRelations(entityType: keyof typeof ENTITY_MAPPINGS, data: any) {
    const config = ENTITY_MAPPINGS[entityType]
    const entities = JSON.parse(localStorage.getItem(config.storage) || '[]')
    
    const newEntity = {
      ...data,
      id: data.id || Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    entities.push(newEntity)
    localStorage.setItem(config.storage, JSON.stringify(entities))

    return newEntity
  }

  // Delete entity and handle relationships
  static deleteWithRelations(entityType: keyof typeof ENTITY_MAPPINGS, id: string) {
    const config = ENTITY_MAPPINGS[entityType]
    const entities = JSON.parse(localStorage.getItem(config.storage) || '[]')
    const filtered = entities.filter((e: any) => e.id !== id)
    
    localStorage.setItem(config.storage, JSON.stringify(filtered))

    // Handle cascade deletes or updates
    Object.entries(config.relations).forEach(([relatedEntity, relation]) => {
      const relatedConfig = ENTITY_MAPPINGS[relatedEntity as keyof typeof ENTITY_MAPPINGS]
      const relatedEntities = JSON.parse(localStorage.getItem(relatedConfig.storage) || '[]')
      
      if (relation.type === 'one-to-many') {
        // Update related entities to remove reference
        const updated = relatedEntities.map((re: any) => {
          if (re[relation.field] === id) {
            return { ...re, [relation.field]: null }
          }
          return re
        })
        localStorage.setItem(relatedConfig.storage, JSON.stringify(updated))
      }
    })

    return filtered.length < entities.length
  }
}

// Quick access functions
export function getContact(id: string) {
  return DataMapper.getWithRelations('contacts', id)
}

export function getLead(id: string) {
  return DataMapper.getWithRelations('leads', id)
}

export function getDeal(id: string) {
  return DataMapper.getWithRelations('deals', id)
}

export function getOrder(id: string) {
  return DataMapper.getWithRelations('orders', id)
}

// Data validation
export function validateEntity(entityType: keyof typeof ENTITY_MAPPINGS, data: any): string[] {
  const errors: string[] = []
  
  // Basic validation rules
  if (!data.id && !data.name && !data.title) {
    errors.push('Entity must have an identifier')
  }
  
  // Entity-specific validation
  switch (entityType) {
    case 'contacts':
      if (!data.email) errors.push('Email is required')
      break
    case 'leads':
      if (!data.source) errors.push('Lead source is required')
      break
    case 'deals':
      if (!data.value || data.value <= 0) errors.push('Deal value must be positive')
      break
    case 'orders':
      if (!data.items || data.items.length === 0) errors.push('Order must have items')
      break
  }
  
  return errors
}