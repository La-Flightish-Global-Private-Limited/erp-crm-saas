package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetVendors(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var vendors []models.Vendor
		
		if err := db.Where("tenant_id = ?", tenantID).Find(&vendors).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch vendors"})
			return
		}

		c.JSON(http.StatusOK, vendors)
	}
}

func CreateVendor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var input models.Vendor

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "vendor_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create vendor"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func GetVendor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var vendor models.Vendor

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&vendor).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Vendor not found"})
			return
		}

		c.JSON(http.StatusOK, vendor)
	}
}

func UpdateVendor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var vendor models.Vendor

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&vendor).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Vendor not found"})
			return
		}

		if err := c.ShouldBindJSON(&vendor); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := db.Save(&vendor).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update vendor"})
			return
		}

		c.JSON(http.StatusOK, vendor)
	}
}

func DeleteVendor(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).Delete(&models.Vendor{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete vendor"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Vendor deleted successfully"})
	}
}
