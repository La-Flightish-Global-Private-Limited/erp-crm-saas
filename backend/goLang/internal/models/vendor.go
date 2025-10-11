package models

import (
	"time"
	"gorm.io/gorm"
)

type Vendor struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Email       string         `gorm:"type:varchar(255);index" json:"email"`
	Phone       string         `gorm:"type:varchar(50)" json:"phone"`
	Category    string         `gorm:"type:varchar(100)" json:"category"`
	Status      string         `gorm:"type:varchar(50)" json:"status"`
	PaymentTerm string         `gorm:"type:varchar(50)" json:"paymentTerm"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
