package models

import (
	"time"
	"gorm.io/gorm"
)

type Inventory struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	ProductID   string         `gorm:"type:varchar(100);not null;index" json:"productId"`
	SKU         string         `gorm:"type:varchar(100);uniqueIndex" json:"sku"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Description string         `gorm:"type:text" json:"description"`
	Quantity    int            `gorm:"default:0" json:"quantity"`
	MinStock    int            `gorm:"default:0" json:"minStock"`
	MaxStock    int            `gorm:"default:0" json:"maxStock"`
	UnitPrice   float64        `gorm:"type:decimal(10,2)" json:"unitPrice"`
	Location    string         `gorm:"type:varchar(255)" json:"location"`
	Status      string         `gorm:"type:varchar(50);default:'active'" json:"status"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
