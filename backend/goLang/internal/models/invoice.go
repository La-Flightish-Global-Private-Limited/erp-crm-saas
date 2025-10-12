package models

import (
	"time"
	"gorm.io/gorm"
)

type Invoice struct {
	ID            string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID      string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	InvoiceNumber string         `gorm:"type:varchar(100);uniqueIndex" json:"invoiceNumber"`
	CustomerID    string         `gorm:"type:varchar(100);not null;index" json:"customerId"`
	OrderID       string         `gorm:"type:varchar(100);index" json:"orderId"`
	IssueDate     time.Time      `json:"issueDate"`
	DueDate       time.Time      `json:"dueDate"`
	Subtotal      float64        `gorm:"type:decimal(10,2)" json:"subtotal"`
	Tax           float64        `gorm:"type:decimal(10,2)" json:"tax"`
	Total         float64        `gorm:"type:decimal(10,2)" json:"total"`
	Status        string         `gorm:"type:varchar(50);default:'draft'" json:"status"`
	Notes         string         `gorm:"type:text" json:"notes"`
	CreatedAt     time.Time      `json:"createdAt"`
	UpdatedAt     time.Time      `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}
