package models

import (
	"time"
	"gorm.io/gorm"
)

type Subscription struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	CustomerID  string         `gorm:"type:varchar(100);not null;index" json:"customerId"`
	PlanName    string         `gorm:"type:varchar(100);not null" json:"planName"`
	Amount      float64        `gorm:"type:decimal(10,2);not null" json:"amount"`
	Interval    string         `gorm:"type:varchar(50)" json:"interval"`
	StartDate   time.Time      `json:"startDate"`
	EndDate     time.Time      `json:"endDate"`
	NextBilling time.Time      `json:"nextBilling"`
	Status      string         `gorm:"type:varchar(50);default:'active'" json:"status"`
	AutoRenew   bool           `gorm:"default:true" json:"autoRenew"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
