package models

import (
	"time"
	"gorm.io/gorm"
)

type Contact struct {
	ID              string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID        string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	FirstName       string         `gorm:"type:varchar(255);not null" json:"firstName"`
	LastName        string         `gorm:"type:varchar(255);not null" json:"lastName"`
	Email           string         `gorm:"type:varchar(255);index" json:"email"`
	Phone           string         `gorm:"type:varchar(50)" json:"phone"`
	Company         string         `gorm:"type:varchar(255)" json:"company"`
	Position        string         `gorm:"type:varchar(255)" json:"position"`
	Address         string         `gorm:"type:text" json:"address"`
	City            string         `gorm:"type:varchar(100)" json:"city"`
	Country         string         `gorm:"type:varchar(100)" json:"country"`
	Notes           string         `gorm:"type:text" json:"notes"`
	Tags            *string        `gorm:"type:jsonb" json:"tags"`
	Type            string         `gorm:"type:varchar(50);default:'contact'" json:"type"`
	Status          string         `gorm:"type:varchar(50);default:'active'" json:"status"`
	Source          string         `gorm:"type:varchar(50)" json:"source"`
	AssignedTo      string         `gorm:"type:varchar(100);index" json:"assignedTo"`
	Website         string         `gorm:"type:varchar(255)" json:"website"`
	Linkedin        string         `gorm:"type:varchar(255)" json:"linkedin"`
	Twitter         string         `gorm:"type:varchar(255)" json:"twitter"`
	Facebook        string         `gorm:"type:varchar(255)" json:"facebook"`
	Instagram       string         `gorm:"type:varchar(255)" json:"instagram"`
	Whatsapp        string         `gorm:"type:varchar(50)" json:"whatsapp"`
	Industry        string         `gorm:"type:varchar(100)" json:"industry"`
	CompanySize     string         `gorm:"type:varchar(50)" json:"companySize"`
	Revenue         float64        `gorm:"type:decimal(15,2)" json:"revenue"`
	CustomFields    *string        `gorm:"type:jsonb" json:"customFields"`
	LastContactedAt *time.Time     `json:"lastContactedAt"`
	NextFollowUpAt  *time.Time     `json:"nextFollowUpAt"`
	CreatedBy       string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt       time.Time      `json:"createdAt"`
	UpdatedAt       time.Time      `json:"updatedAt"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"-"`
}

type ContactActivity struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	ContactID   string         `gorm:"type:varchar(100);not null;index" json:"contactId"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Type        string         `gorm:"type:varchar(50);not null" json:"type"`
	Title       string         `gorm:"type:varchar(255);not null" json:"title"`
	Description string         `gorm:"type:text" json:"description"`
	Direction   string         `gorm:"type:varchar(50)" json:"direction"`
	Duration    int            `json:"duration"`
	Metadata    *string        `gorm:"type:jsonb" json:"metadata"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
