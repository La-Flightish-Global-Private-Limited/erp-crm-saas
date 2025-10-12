package models

import (
	"time"
	"gorm.io/gorm"
)

type ActivityLog struct {
	ID         string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID   string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	UserID     string         `gorm:"type:varchar(100);not null;index" json:"userId"`
	Action     string         `gorm:"type:varchar(100);not null" json:"action"`
	EntityType string         `gorm:"type:varchar(100)" json:"entityType"`
	EntityID   string         `gorm:"type:varchar(100)" json:"entityId"`
	Details    string         `gorm:"type:jsonb" json:"details"`
	IPAddress  string         `gorm:"type:varchar(50)" json:"ipAddress"`
	UserAgent  string         `gorm:"type:varchar(255)" json:"userAgent"`
	CreatedAt  time.Time      `json:"createdAt"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}
