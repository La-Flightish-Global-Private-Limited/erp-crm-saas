package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetLeads(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var leads []models.Lead
		
		if err := db.Where("tenant_id = ?", tenantID).Find(&leads).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch leads"})
			return
		}

		c.JSON(http.StatusOK, leads)
	}
}

func CreateLead(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var input models.Lead

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "lead_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create lead"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func GetLead(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var lead models.Lead

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&lead).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Lead not found"})
			return
		}

		c.JSON(http.StatusOK, lead)
	}
}

func UpdateLead(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var lead models.Lead

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&lead).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Lead not found"})
			return
		}

		if err := c.ShouldBindJSON(&lead); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := db.Save(&lead).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update lead"})
			return
		}

		c.JSON(http.StatusOK, lead)
	}
}

func DeleteLead(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).Delete(&models.Lead{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete lead"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Lead deleted successfully"})
	}
}
