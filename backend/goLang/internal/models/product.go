package models

import (
	"time"
	"gorm.io/gorm"
)

type Product struct {
	ID            string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID      string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	SKU           string         `gorm:"type:varchar(100);uniqueIndex" json:"sku"`
	Name          string         `gorm:"type:varchar(255);not null" json:"name"`
	Description   string         `gorm:"type:text" json:"description"`
	UnitPrice     float64        `gorm:"type:decimal(15,2)" json:"unitPrice"`
	StockQuantity int            `gorm:"default:0" json:"stockQuantity"`
	Category      string         `gorm:"type:varchar(100)" json:"category"`
	CreatedAt     time.Time      `json:"createdAt"`
	UpdatedAt     time.Time      `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}
