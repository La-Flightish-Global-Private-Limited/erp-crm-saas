package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetScoringRules(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var rules []models.LeadScoringRule
		
		if err := db.Where("tenant_id = ?", tenantID).Find(&rules).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch scoring rules"})
			return
		}

		c.JSON(http.StatusOK, rules)
	}
}

func CreateScoringRule(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var input models.LeadScoringRule

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "rule_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create scoring rule"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func UpdateScoringRule(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var rule models.LeadScoringRule

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&rule).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Scoring rule not found"})
			return
		}

		if err := c.ShouldBindJSON(&rule); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := db.Save(&rule).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update scoring rule"})
			return
		}

		c.JSON(http.StatusOK, rule)
	}
}

func DeleteScoringRule(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).Delete(&models.LeadScoringRule{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete scoring rule"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Scoring rule deleted successfully"})
	}
}

func GetRoutingRules(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var rules []models.LeadRoutingRule
		
		if err := db.Where("tenant_id = ?", tenantID).Order("priority ASC").Find(&rules).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch routing rules"})
			return
		}

		c.JSON(http.StatusOK, rules)
	}
}

func CreateRoutingRule(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var input models.LeadRoutingRule

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "route_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create routing rule"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}
