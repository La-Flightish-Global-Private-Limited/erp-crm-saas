package models

import (
	"time"
	"gorm.io/gorm"
)

type Vendor struct {
	ID                      string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	TenantID                string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name                    string         `gorm:"type:varchar(255);not null" json:"name"`
	LegalName               string         `gorm:"type:varchar(255)" json:"legalName"`
	DBA                     string         `gorm:"type:varchar(255)" json:"dba"`
	Status                  string         `gorm:"type:varchar(50);default:'prospective'" json:"status"`
	Website                 string         `gorm:"type:varchar(255)" json:"website"`
	PrimaryContact          string         `gorm:"type:jsonb" json:"primaryContact"`
	AdditionalContacts      string         `gorm:"type:jsonb" json:"additionalContacts"`
	PhysicalAddress         string         `gorm:"type:jsonb" json:"physicalAddress"`
	BillingAddress          string         `gorm:"type:jsonb" json:"billingAddress"`
	TaxID                   string         `gorm:"type:varchar(100)" json:"taxId"`
	BusinessRegistrationNumber string      `gorm:"type:varchar(100)" json:"businessRegistrationNumber"`
	DUNSNumber              string         `gorm:"type:varchar(100)" json:"dunsNumber"`
	PaymentTerms            string         `gorm:"type:varchar(100)" json:"paymentTerms"`
	PaymentMethod           string         `gorm:"type:varchar(50)" json:"paymentMethod"`
	Currency                string         `gorm:"type:varchar(10);default:'USD'" json:"currency"`
	BankAccountToken        string         `gorm:"type:varchar(255)" json:"bankAccountToken"`
	Category                string         `gorm:"type:varchar(100)" json:"category"`
	Tags                    string         `gorm:"type:jsonb" json:"tags"`
	Certifications          string         `gorm:"type:jsonb" json:"certifications"`
	Performance             string         `gorm:"type:jsonb" json:"performance"`
	CreatedBy               string         `gorm:"type:varchar(100)" json:"createdBy"`
	UpdatedBy               string         `gorm:"type:varchar(100)" json:"updatedBy"`
	CreatedAt               time.Time      `json:"createdAt"`
	UpdatedAt               time.Time      `json:"updatedAt"`
	DeletedAt               gorm.DeletedAt `gorm:"index" json:"-"`
}

type VendorDocument struct {
	ID         string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	VendorID   string         `gorm:"type:varchar(100);not null;index" json:"vendorId"`
	TenantID   string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Type       string         `gorm:"type:varchar(50)" json:"type"`
	Name       string         `gorm:"type:varchar(255)" json:"name"`
	FileURL    string         `gorm:"type:varchar(500)" json:"fileUrl"`
	ExpiryDate *time.Time     `json:"expiryDate"`
	UploadedBy string         `gorm:"type:varchar(100)" json:"uploadedBy"`
	UploadedAt time.Time      `json:"uploadedAt"`
	DeletedAt  gorm.DeletedAt `gorm:"index" json:"-"`
}

type VendorContract struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	VendorID    string         `gorm:"type:varchar(100);not null;index" json:"vendorId"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Name        string         `gorm:"type:varchar(255);not null" json:"name"`
	StartDate   time.Time      `json:"startDate"`
	EndDate     time.Time      `json:"endDate"`
	RenewalDate *time.Time     `json:"renewalDate"`
	Value       float64        `gorm:"type:decimal(15,2)" json:"value"`
	Currency    string         `gorm:"type:varchar(10)" json:"currency"`
	Terms       string         `gorm:"type:text" json:"terms"`
	SLA         string         `gorm:"type:text" json:"sla"`
	Status      string         `gorm:"type:varchar(50);default:'pending'" json:"status"`
	CreatedAt   time.Time      `json:"createdAt"`
	UpdatedAt   time.Time      `json:"updatedAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

type VendorActivity struct {
	ID          string         `gorm:"primaryKey;type:varchar(100)" json:"id"`
	VendorID    string         `gorm:"type:varchar(100);not null;index" json:"vendorId"`
	TenantID    string         `gorm:"type:varchar(100);not null;index" json:"tenantId"`
	Type        string         `gorm:"type:varchar(50)" json:"type"`
	Subject     string         `gorm:"type:varchar(255)" json:"subject"`
	Description string         `gorm:"type:text" json:"description"`
	CreatedBy   string         `gorm:"type:varchar(100)" json:"createdBy"`
	CreatedAt   time.Time      `json:"createdAt"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
