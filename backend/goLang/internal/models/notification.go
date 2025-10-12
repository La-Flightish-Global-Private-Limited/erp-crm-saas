package models

import (
	"time"
	"gorm.io/gorm"
)

type Notification struct {
	ID        string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID  string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	UserID    string         `gorm:"type:varchar(100);not null;index" json:"userId"`
	Type      string         `gorm:"type:varchar(50)" json:"type"`
	Title     string         `gorm:"type:varchar(255)" json:"title"`
	Message   string         `gorm:"type:text" json:"message"`
	Link      string         `gorm:"type:varchar(500)" json:"link"`
	Read      bool           `gorm:"default:false" json:"read"`
	ReadAt    *time.Time     `json:"readAt"`
	Priority  string         `gorm:"type:varchar(50);default:'normal'" json:"priority"`
	Metadata  string         `gorm:"type:jsonb" json:"metadata"`
	CreatedAt time.Time      `json:"createdAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type NotificationPreference struct {
	ID        string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID  string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	UserID    string         `gorm:"type:varchar(100);not null;index" json:"userId"`
	Channel   string         `gorm:"type:varchar(50)" json:"channel"`
	Event     string         `gorm:"type:varchar(100)" json:"event"`
	Enabled   bool           `gorm:"default:true" json:"enabled"`
	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type EmailTemplate struct {
	ID        string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID  string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name      string         `gorm:"type:varchar(255);not null" json:"name"`
	Subject   string         `gorm:"type:varchar(500)" json:"subject"`
	Body      string         `gorm:"type:text" json:"body"`
	Variables string         `gorm:"type:jsonb" json:"variables"`
	Type      string         `gorm:"type:varchar(50)" json:"type"`
	Active    bool           `gorm:"default:true" json:"active"`
	CreatedBy string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt time.Time      `json:"createdAt"`
	UpdatedAt time.Time      `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}
