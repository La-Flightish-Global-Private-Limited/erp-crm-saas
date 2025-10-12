package models

import (
	"time"
	"gorm.io/gorm"
)

type Customer struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Email       string         `gorm:"type:varchar(255);index" json:"email"`
	Phone       string         `gorm:"type:varchar(50)" json:"phone"`
	Company     string         `gorm:"type:varchar(255)" json:"company"`
	Address     string         `gorm:"type:text" json:"address"`
	City        string         `gorm:"type:varchar(100)" json:"city"`
	State       string         `gorm:"type:varchar(100)" json:"state"`
	Country     string         `gorm:"type:varchar(100)" json:"country"`
	PostalCode  string         `gorm:"type:varchar(20)" json:"postalCode"`
	TaxID       string         `gorm:"type:varchar(100)" json:"taxId"`
	CreditLimit float64        `gorm:"type:decimal(10,2);default:0" json:"creditLimit"`
	Balance     float64        `gorm:"type:decimal(10,2);default:0" json:"balance"`
	Status      string         `gorm:"type:varchar(50);default:'active'" json:"status"`
	Notes       string         `gorm:"type:text" json:"notes"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
