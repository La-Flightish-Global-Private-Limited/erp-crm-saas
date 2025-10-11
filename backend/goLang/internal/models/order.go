package models

import (
	"time"
	"gorm.io/gorm"
)

type Order struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	OrderNumber string         `gorm:"type:varchar(100);uniqueIndex" json:"orderNumber"`
	ContactID   string         `gorm:"type:varchar(100);index" json:"contactId"`
	Total       float64        `gorm:"type:decimal(15,2)" json:"total"`
	Status      string         `gorm:"type:varchar(50)" json:"status"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
