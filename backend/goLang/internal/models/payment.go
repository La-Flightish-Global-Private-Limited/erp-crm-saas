package models

import (
	"time"
	"gorm.io/gorm"
)

type Payment struct {
	ID            string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID      string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	InvoiceID     string         `gorm:"type:varchar(100);index" json:"invoiceId"`
	CustomerID    string         `gorm:"type:varchar(100);not null;index" json:"customerId"`
	Amount        float64        `gorm:"type:decimal(10,2);not null" json:"amount"`
	PaymentDate   time.Time      `json:"paymentDate"`
	PaymentMethod string         `gorm:"type:varchar(50)" json:"paymentMethod"`
	Reference     string         `gorm:"type:varchar(255)" json:"reference"`
	Status        string         `gorm:"type:varchar(50);default:'completed'" json:"status"`
	Notes         string         `gorm:"type:text" json:"notes"`
	CreatedAt     time.Time      `json:"createdAt"`
	UpdatedAt     time.Time      `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}
