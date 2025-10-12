package models

import (
	"time"
	"gorm.io/gorm"
)

type Order struct {
	ID              string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID        string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	OrderNumber     string         `gorm:"type:varchar(100);uniqueIndex" json:"orderNumber"`
	CustomerID      string         `gorm:"type:varchar(100);not null;index" json:"customerId"`
	CustomerName    string         `gorm:"type:varchar(255)" json:"customerName"`
	CustomerEmail   string         `gorm:"type:varchar(255)" json:"customerEmail"`
	Status          string         `gorm:"type:varchar(50);default:'draft'" json:"status"`
	Items           string         `gorm:"type:jsonb" json:"items"`
	Subtotal        float64        `gorm:"type:decimal(15,2)" json:"subtotal"`
	Tax             float64        `gorm:"type:decimal(15,2)" json:"tax"`
	Shipping        float64        `gorm:"type:decimal(15,2)" json:"shipping"`
	Discount        float64        `gorm:"type:decimal(15,2)" json:"discount"`
	Total           float64        `gorm:"type:decimal(15,2)" json:"total"`
	Currency        string         `gorm:"type:varchar(10);default:'USD'" json:"currency"`
	Notes           string         `gorm:"type:text" json:"notes"`
	ShippingAddress string         `gorm:"type:text" json:"shippingAddress"`
	BillingAddress  string         `gorm:"type:text" json:"billingAddress"`
	PaymentMethod   string         `gorm:"type:varchar(100)" json:"paymentMethod"`
	PaymentStatus   string         `gorm:"type:varchar(50);default:'unpaid'" json:"paymentStatus"`
	SourceQuoteID   string         `gorm:"type:varchar(100)" json:"sourceQuoteId"`
	SourceQuoteNumber string       `gorm:"type:varchar(100)" json:"sourceQuoteNumber"`
	InvoiceID       string         `gorm:"type:varchar(100)" json:"invoiceId"`
	InvoiceNumber   string         `gorm:"type:varchar(100)" json:"invoiceNumber"`
	FulfilledAt     *time.Time     `json:"fulfilledAt"`
	ShippedAt       *time.Time     `json:"shippedAt"`
	DeliveredAt     *time.Time     `json:"deliveredAt"`
	TrackingNumber  string         `gorm:"type:varchar(255)" json:"trackingNumber"`
	CreatedBy       string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt       time.Time      `json:"createdAt"`
	UpdatedAt       time.Time      `json:"updatedAt"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"-"`
}
