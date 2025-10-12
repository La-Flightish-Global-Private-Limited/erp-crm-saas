package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/models"
)

func GetWorkflows(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		var workflows []models.Workflow
		
		if err := db.Where("tenant_id = ?", tenantID).Find(&workflows).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch workflows"})
			return
		}

		c.JSON(http.StatusOK, workflows)
	}
}

func CreateWorkflow(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		userID := c.GetString("userId")
		var input models.Workflow

		if err := c.ShouldBindJSON(&input); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		input.ID = "wf_" + time.Now().Format("20060102150405")
		input.TenantID = tenantID
		input.CreatedBy = userID

		if err := db.Create(&input).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create workflow"})
			return
		}

		c.JSON(http.StatusCreated, input)
	}
}

func UpdateWorkflow(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		var workflow models.Workflow

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&workflow).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Workflow not found"})
			return
		}

		if err := c.ShouldBindJSON(&workflow); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		if err := db.Save(&workflow).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update workflow"})
			return
		}

		c.JSON(http.StatusOK, workflow)
	}
}

func DeleteWorkflow(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")

		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).Delete(&models.Workflow{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete workflow"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Workflow deleted successfully"})
	}
}

func ExecuteWorkflow(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		id := c.Param("id")
		
		var workflow models.Workflow
		if err := db.Where("id = ? AND tenant_id = ?", id, tenantID).First(&workflow).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "Workflow not found"})
			return
		}

		execution := models.WorkflowExecution{
			ID:         "exec_" + time.Now().Format("20060102150405"),
			WorkflowID: workflow.ID,
			TenantID:   tenantID,
			Status:     "running",
			StartedAt:  time.Now(),
		}

		if err := db.Create(&execution).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to start workflow execution"})
			return
		}

		c.JSON(http.StatusOK, execution)
	}
}
