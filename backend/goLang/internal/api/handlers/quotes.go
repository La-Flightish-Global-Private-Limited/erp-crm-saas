package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetQuotes(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var quotes []models.Quote
		
		if err := db.Where("tenant_id = ?", tenantID).Find(&quotes).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch quotes"})
			return
		}

		c.JSON(http.StatusOK, quotes)
	}
}

func CreateQuote(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var input models.Quote

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "quote_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create quote"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func GetQuote(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var quote models.Quote

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&quote).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Quote not found"})
			return
		}

		c.JSON(http.StatusOK, quote)
	}
}

func UpdateQuote(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var quote models.Quote

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&quote).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Quote not found"})
			return
		}

		if err := c.ShouldBindJSON(&quote); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := db.Save(&quote).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update quote"})
			return
		}

		c.JSON(http.StatusOK, quote)
	}
}

func DeleteQuote(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).Delete(&models.Quote{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete quote"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Quote deleted successfully"})
	}
}
