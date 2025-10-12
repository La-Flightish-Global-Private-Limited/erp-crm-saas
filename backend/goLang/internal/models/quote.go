package models

import (
	"time"
	"gorm.io/gorm"
)

type Quote struct {
	ID                  string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID            string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	QuoteNumber         string         `gorm:"type:varchar(100);uniqueIndex" json:"quoteNumber"`
	CustomerID          string         `gorm:"type:varchar(100);not null;index" json:"customerId"`
	CustomerName        string         `gorm:"type:varchar(255)" json:"customerName"`
	CustomerEmail       string         `gorm:"type:varchar(255)" json:"customerEmail"`
	CustomerAddress     string         `gorm:"type:text" json:"customerAddress"`
	Status              string         `gorm:"type:varchar(50);default:'draft'" json:"status"`
	ValidUntil          time.Time      `json:"validUntil"`
	LineItems           string         `gorm:"type:jsonb" json:"lineItems"`
	Subtotal            float64        `gorm:"type:decimal(15,2)" json:"subtotal"`
	DiscountAmount      float64        `gorm:"type:decimal(15,2)" json:"discountAmount"`
	DiscountPercentage  float64        `gorm:"type:decimal(5,2)" json:"discountPercentage"`
	TaxAmount           float64        `gorm:"type:decimal(15,2)" json:"taxAmount"`
	Total               float64        `gorm:"type:decimal(15,2)" json:"total"`
	Notes               string         `gorm:"type:text" json:"notes"`
	Terms               string         `gorm:"type:text" json:"terms"`
	Version             int            `gorm:"default:1" json:"version"`
	PreviousVersionID   string         `gorm:"type:varchar(100)" json:"previousVersionId"`
	SentAt              *time.Time     `json:"sentAt"`
	ViewedAt            *time.Time     `json:"viewedAt"`
	RespondedAt         *time.Time     `json:"respondedAt"`
	ConvertedToOrderID  string         `gorm:"type:varchar(100)" json:"convertedToOrderId"`
	CreatedBy           string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt           time.Time      `json:"createdAt"`
	UpdatedAt           time.Time      `json:"updatedAt"`
	DeletedAt           gorm.DeletedAt `gorm:"index" json:"-"`
}
