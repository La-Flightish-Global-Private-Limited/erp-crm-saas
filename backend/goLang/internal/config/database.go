package config

import (
	"fmt"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func InitDB() (*gorm.DB, error) {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return nil, fmt.Errorf("DATABASE_URL environment variable not set")
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	return db, nil
}

func RunMigrations(db *gorm.DB) error {
	return db.AutoMigrate(
		// Core
		&models.Tenant{},
		&models.User{},
		&models.Role{},
		&models.Permission{},
		// CRM
		&models.Contact{},
		&models.ContactActivity{},
		&models.Customer{},
		&models.Lead{},
		&models.LeadActivity{},
		&models.LeadScoringRule{},
		&models.LeadRoutingRule{},
		// Sales
		&models.Quote{},
		&models.Order{},
		// Products
		&models.Product{},
		&models.Inventory{},
		// Procurement
		&models.Vendor{},
		&models.VendorDocument{},
		&models.VendorContract{},
		&models.VendorActivity{},
		&models.PurchaseOrder{},
		// Finance
		&models.Invoice{},
		&models.Payment{},
		&models.Subscription{},
		// Automation
		&models.Workflow{},
		&models.WorkflowExecution{},
		// Integrations
		&models.Integration{},
		&models.Webhook{},
		&models.APIKey{},
		// Notifications
		&models.Notification{},
		&models.NotificationPreference{},
		&models.EmailTemplate{},
		// Analytics
		&models.Report{},
		&models.Dashboard{},
		// Audit
		&models.ActivityLog{},
	)
}
