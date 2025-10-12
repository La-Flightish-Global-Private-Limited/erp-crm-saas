package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetPurchaseOrders(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var pos []models.PurchaseOrder
		
		if err := db.Where("tenant_id = ?", tenantID).Find(&pos).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch purchase orders"})
			return
		}

		c.JSON(http.StatusOK, pos)
	}
}

func CreatePurchaseOrder(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		var input models.PurchaseOrder

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "po_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID
		input.CreatedBy = userID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create purchase order"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func UpdatePurchaseOrder(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var po models.PurchaseOrder

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&po).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Purchase order not found"})
			return
		}

		if err := c.ShouldBindJSON(&po); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := db.Save(&po).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update purchase order"})
			return
		}

		c.JSON(http.StatusOK, po)
	}
}

func DeletePurchaseOrder(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).Delete(&models.PurchaseOrder{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete purchase order"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Purchase order deleted successfully"})
	}
}
