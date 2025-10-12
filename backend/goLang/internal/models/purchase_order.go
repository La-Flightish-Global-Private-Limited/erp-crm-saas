package models

import (
	"time"
	"gorm.io/gorm"
)

type PurchaseOrder struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	PONumber    string         `gorm:"type:varchar(100);uniqueIndex" json:"poNumber"`
	VendorID    string         `gorm:"type:varchar(100);not null;index" json:"vendorId"`
	OrderDate   time.Time      `json:"orderDate"`
	ExpectedDate time.Time     `json:"expectedDate"`
	Status      string         `gorm:"type:varchar(50);default:'draft'" json:"status"`
	Subtotal    float64        `gorm:"type:decimal(10,2)" json:"subtotal"`
	Tax         float64        `gorm:"type:decimal(10,2)" json:"tax"`
	Shipping    float64        `gorm:"type:decimal(10,2)" json:"shipping"`
	Total       float64        `gorm:"type:decimal(10,2)" json:"total"`
	Notes       string         `gorm:"type:text" json:"notes"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
