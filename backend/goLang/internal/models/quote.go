package models

import (
	"time"
	"gorm.io/gorm"
)

type Quote struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	QuoteNumber string         `gorm:"type:varchar(100);uniqueIndex" json:"quoteNumber"`
	ContactID   string         `gorm:"type:varchar(100);index" json:"contactId"`
	Total       float64        `gorm:"type:decimal(15,2)" json:"total"`
	Status      string         `gorm:"type:varchar(50)" json:"status"`
	ValidUntil  *time.Time     `json:"validUntil"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
