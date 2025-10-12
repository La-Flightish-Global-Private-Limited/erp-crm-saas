package models

import (
	"time"
	"gorm.io/gorm"
)

type Integration struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(100);not null" json:"name"`
	Type        string         `gorm:"type:varchar(50)" json:"type"`
	Provider    string         `gorm:"type:varchar(100)" json:"provider"`
	Config      string         `gorm:"type:jsonb" json:"config"`
	Credentials string         `gorm:"type:jsonb" json:"credentials"`
	Status      string         `gorm:"type:varchar(50);default:'inactive'" json:"status"`
	LastSyncAt  *time.Time     `json:"lastSyncAt"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type Webhook struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	URL         string         `gorm:"type:varchar(500);not null" json:"url"`
	Events      string         `gorm:"type:jsonb" json:"events"`
	Secret      string         `gorm:"type:varchar(255)" json:"secret"`
	Active      bool           `gorm:"default:true" json:"active"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type APIKey struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Key         string         `gorm:"type:varchar(255);uniqueIndex;not null" json:"key"`
	Permissions string         `gorm:"type:jsonb" json:"permissions"`
	ExpiresAt   *time.Time     `json:"expiresAt"`
	LastUsedAt  *time.Time     `json:"lastUsedAt"`
	Active      bool           `gorm:"default:true" json:"active"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
