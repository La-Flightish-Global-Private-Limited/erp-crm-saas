package models

import (
	"time"
	"gorm.io/gorm"
)

type Lead struct {
	ID        string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID  string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	FirstName string         `gorm:"type:varchar(255);not null" json:"firstName"`
	LastName  string         `gorm:"type:varchar(255);not null" json:"lastName"`
	Email     string         `gorm:"type:varchar(255);index" json:"email"`
	Phone     string         `gorm:"type:varchar(50)" json:"phone"`
	Company   string         `gorm:"type:varchar(255)" json:"company"`
	Score     int            `gorm:"default:0" json:"score"`
	Status    string         `gorm:"type:varchar(50)" json:"status"`
	Source    string         `gorm:"type:varchar(50)" json:"source"`
	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}
