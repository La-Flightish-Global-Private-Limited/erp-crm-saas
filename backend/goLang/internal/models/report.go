package models

import (
	"time"
	"gorm.io/gorm"
)

type Report struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Description string         `gorm:"type:text" json:"description"`
	Type        string         `gorm:"type:varchar(50)" json:"type"`
	Query       string         `gorm:"type:text" json:"query"`
	Filters     string         `gorm:"type:jsonb" json:"filters"`
	Columns     string         `gorm:"type:jsonb" json:"columns"`
	Schedule    string         `gorm:"type:varchar(100)" json:"schedule"`
	Recipients  string         `gorm:"type:jsonb" json:"recipients"`
	Active      bool           `gorm:"default:true" json:"active"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type Dashboard struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	UserID      string         `gorm:"type:varchar(100);index" json:"userId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Description string         `gorm:"type:text" json:"description"`
	Layout      string         `gorm:"type:jsonb" json:"layout"`
	Widgets     string         `gorm:"type:jsonb" json:"widgets"`
	IsDefault   bool           `gorm:"default:false" json:"isDefault"`
	IsPublic    bool           `gorm:"default:false" json:"isPublic"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
