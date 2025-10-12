package models

import (
	"time"
	"gorm.io/gorm"
)

type Workflow struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	Description string         `gorm:"type:text" json:"description"`
	Trigger     string         `gorm:"type:varchar(100)" json:"trigger"`
	Conditions  string         `gorm:"type:jsonb" json:"conditions"`
	Actions     string         `gorm:"type:jsonb" json:"actions"`
	Status      string         `gorm:"type:varchar(50);default:'draft'" json:"status"`
	Active      bool           `gorm:"default:false" json:"active"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type WorkflowExecution struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	WorkflowID  string         `gorm:"type:varchar(100);not null;index" json:"workflowId"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Status      string         `gorm:"type:varchar(50)" json:"status"`
	StartedAt   time.Time      `json:"startedAt"`
	CompletedAt *time.Time     `json:"completedAt"`
	Error       string         `gorm:"type:text" json:"error"`
	Logs        string         `gorm:"type:jsonb" json:"logs"`
	CreatedAt   time.Time      `json:"createdAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
