package models

import (
	"time"
	"gorm.io/gorm"
)

type Tenant struct {
	ID            string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	Name          string         `gorm:"type:varchar(255);not null" json:"name"`
	Domain        string         `gorm:"type:varchar(255);uniqueIndex" json:"domain"`
	Plan          string         `gorm:"type:varchar(50);default:'free'" json:"plan"`
	Status        string         `gorm:"type:varchar(50);default:'active'" json:"status"`
	MaxUsers      int            `gorm:"default:5" json:"maxUsers"`
	Settings      string         `gorm:"type:jsonb" json:"settings"`
	SubscriptionEnd time.Time    `json:"subscriptionEnd"`
	CreatedAt     time.Time      `json:"createdAt"`
	UpdatedAt     time.Time      `json:"updatedAt"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}
