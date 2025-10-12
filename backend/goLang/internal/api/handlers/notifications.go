package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetNotifications(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		var notifications []models.Notification
		
		if err := db.Where("tenant_id = ? AND user_id = ?", tenantID, userID).Order("created_at DESC").Find(&notifications).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch notifications"})
			return
		}

		c.JSON(http.StatusOK, notifications)
	}
}

func MarkNotificationRead(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		id := c.Param("id")
		
		var notification models.Notification
		if err := db.Where("id = ? AND tenant_id = ? AND user_id = ?", id, tenantID, userID).First(&notification).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
			return
		}

		now := time.Now()
		notification.Read = true
		notification.ReadAt = &now

		if err := db.Save(&notification).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to mark notification as read"})
			return
		}

		c.JSON(http.StatusOK, notification)
	}
}

func MarkAllNotificationsRead(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		
		now := time.Now()
		if err := db.Model(&models.Notification{}).Where("tenant_id = ? AND user_id = ? AND read = ?", tenantID, userID, false).Updates(map[string]interface{}{
			"read":    true,
			"read_at": now,
		}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to mark notifications as read"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "All notifications marked as read"})
	}
}
