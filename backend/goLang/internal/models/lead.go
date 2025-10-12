package models

import (
	"time"
	"gorm.io/gorm"
)

type Lead struct {
	ID              string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID        string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	FirstName       string         `gorm:"type:varchar(255);not null" json:"firstName"`
	LastName        string         `gorm:"type:varchar(255);not null" json:"lastName"`
	Email           string         `gorm:"type:varchar(255);index" json:"email"`
	Phone           string         `gorm:"type:varchar(50)" json:"phone"`
	Company         string         `gorm:"type:varchar(255)" json:"company"`
	JobTitle        string         `gorm:"type:varchar(255)" json:"jobTitle"`
	Industry        string         `gorm:"type:varchar(100)" json:"industry"`
	CompanySize     string         `gorm:"type:varchar(50)" json:"companySize"`
	Status          string         `gorm:"type:varchar(50);default:'new'" json:"status"`
	Source          string         `gorm:"type:varchar(50)" json:"source"`
	Value           float64        `gorm:"type:decimal(15,2);default:0" json:"value"`
	Score           int            `gorm:"default:0" json:"score"`
	Grade           string         `gorm:"type:varchar(1)" json:"grade"`
	AssignedTo      string         `gorm:"type:varchar(100);index" json:"assignedTo"`
	AssignedAt      *time.Time     `json:"assignedAt"`
	LastContactedAt *time.Time     `json:"lastContactedAt"`
	Notes           string         `gorm:"type:text" json:"notes"`
	Tags            string         `gorm:"type:jsonb" json:"tags"`
	CustomFields    string         `gorm:"type:jsonb" json:"customFields"`
	CreatedBy       string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt       time.Time      `json:"createdAt"`
	UpdatedAt       time.Time      `json:"updatedAt"`
	DeletedAt       gorm.DeletedAt `gorm:"index" json:"-"`
}

type LeadActivity struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	LeadID      string         `gorm:"type:varchar(100);not null;index" json:"leadId"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Type        string         `gorm:"type:varchar(50);not null" json:"type"`
	Title       string         `gorm:"type:varchar(255);not null" json:"title"`
	Description string         `gorm:"type:text" json:"description"`
	Metadata    string         `gorm:"type:jsonb" json:"metadata"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type LeadScoringRule struct {
	ID       string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name     string         `gorm:"type:varchar(255);not null" json:"name"`
	Category string         `gorm:"type:varchar(50)" json:"category"`
	Field    string         `gorm:"type:varchar(100)" json:"field"`
	Operator string         `gorm:"type:varchar(50)" json:"operator"`
	Value    string         `gorm:"type:text" json:"value"`
	Points   int            `json:"points"`
	Active   bool           `gorm:"default:true" json:"active"`
	CreatedAt time.Time     `json:"createdAt"`
	UpdatedAt time.Time     `json:"updatedAt"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

type LeadRoutingRule struct {
	ID         string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID   string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name       string         `gorm:"type:varchar(255);not null" json:"name"`
	Priority   int            `gorm:"default:0" json:"priority"`
	Conditions string         `gorm:"type:jsonb" json:"conditions"`
	AssignTo   string         `gorm:"type:varchar(100)" json:"assignTo"`
	Active     bool           `gorm:"default:true" json:"active"`
	CreatedAt  time.Time      `json:"createdAt"`
	UpdatedAt  time.Time      `json:"updatedAt"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}
