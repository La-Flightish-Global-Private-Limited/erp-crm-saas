package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetContactActivities(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		contactID := c.Param("id")
		var activities []models.ContactActivity
		
		if err := db.Where("contact_id = ? AND contact_id != '' AND tenant_id = ?", contactID, tenantID).Order("created_at DESC").Find(&activities).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch activities"})
			return
		}

		c.JSON(http.StatusOK, activities)
	}
}

func CreateContactActivity(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		contactID := c.Param("id")
		var input models.ContactActivity

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "activity_" + time.Now().Format("20060102150405")
		input.ContactID = contactID
		input.TenantID = tenantID
		input.CreatedBy = userID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create activity"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func GetLeadActivities(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		leadID := c.Param("id")
		var activities []models.LeadActivity
		
		if err := db.Where("lead_id = ? AND tenant_id = ?", leadID, tenantID).Order("created_at DESC").Find(&activities).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch activities"})
			return
		}

		c.JSON(http.StatusOK, activities)
	}
}

func CreateLeadActivity(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		leadID := c.Param("id")
		var input models.LeadActivity

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "activity_" + time.Now().Format("20060102150405")
		input.LeadID = leadID
		input.TenantID = tenantID
		input.CreatedBy = userID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create activity"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}
