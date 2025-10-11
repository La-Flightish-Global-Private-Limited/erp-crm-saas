package routes

import (
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"github.com/yourusername/erp-crm-saas/internal/api/handlers"
	"github.com/yourusername/erp-crm-saas/internal/api/middleware"
)

func SetupRoutes(router *gin.Engine, db *gorm.DB) {
	// CORS middleware
	router.Use(middleware.CORS())

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// API v1 routes
	v1 := router.Group("/api/v1")
	{
		// Auth routes
		auth := v1.Group("/auth")
		{
			auth.POST("/login", handlers.Login(db))
			auth.POST("/register", handlers.Register(db))
		}

		// Protected routes
		protected := v1.Group("")
		protected.Use(middleware.AuthMiddleware())
		{
			// Contacts
			contacts := protected.Group("/contacts")
			{
				contacts.GET("", handlers.GetContacts(db))
				contacts.POST("", handlers.CreateContact(db))
				contacts.GET("/:id", handlers.GetContact(db))
				contacts.PUT("/:id", handlers.UpdateContact(db))
				contacts.DELETE("/:id", handlers.DeleteContact(db))
			}

			// Leads
			leads := protected.Group("/leads")
			{
				leads.GET("", handlers.GetLeads(db))
				leads.POST("", handlers.CreateLead(db))
				leads.GET("/:id", handlers.GetLead(db))
				leads.PUT("/:id", handlers.UpdateLead(db))
				leads.DELETE("/:id", handlers.DeleteLead(db))
			}

			// Add more routes for other modules
		}
	}
}
