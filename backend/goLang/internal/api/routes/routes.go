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
			// Activities (must be before contacts/:id to avoid wildcard conflict)
			protected.GET("/contacts/:id/activities", handlers.GetContactActivities(db))
			protected.POST("/contacts/:id/activities", handlers.CreateContactActivity(db))
			protected.GET("/leads/:id/activities", handlers.GetLeadActivities(db))
			protected.POST("/leads/:id/activities", handlers.CreateLeadActivity(db))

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

			// Quotes
			quotes := protected.Group("/quotes")
			{
				quotes.GET("", handlers.GetQuotes(db))
				quotes.POST("", handlers.CreateQuote(db))
				quotes.GET("/:id", handlers.GetQuote(db))
				quotes.PUT("/:id", handlers.UpdateQuote(db))
				quotes.DELETE("/:id", handlers.DeleteQuote(db))
			}

			// Orders
			orders := protected.Group("/orders")
			{
				orders.GET("", handlers.GetOrders(db))
				orders.POST("", handlers.CreateOrder(db))
				orders.GET("/:id", handlers.GetOrder(db))
				orders.PUT("/:id", handlers.UpdateOrder(db))
				orders.DELETE("/:id", handlers.DeleteOrder(db))
			}

			// Vendors
			vendors := protected.Group("/vendors")
			{
				vendors.GET("", handlers.GetVendors(db))
				vendors.POST("", handlers.CreateVendor(db))
				vendors.GET("/:id", handlers.GetVendor(db))
				vendors.PUT("/:id", handlers.UpdateVendor(db))
				vendors.DELETE("/:id", handlers.DeleteVendor(db))
			}

			// Customers
			customers := protected.Group("/customers")
			{
				customers.GET("", handlers.GetCustomers(db))
				customers.POST("", handlers.CreateCustomer(db))
				customers.GET("/:id", handlers.GetCustomer(db))
				customers.PUT("/:id", handlers.UpdateCustomer(db))
				customers.DELETE("/:id", handlers.DeleteCustomer(db))
			}

			// Inventory
			inventory := protected.Group("/inventory")
			{
				inventory.GET("", handlers.GetInventory(db))
				inventory.POST("", handlers.CreateInventoryItem(db))
				inventory.PUT("/:id", handlers.UpdateInventoryItem(db))
				inventory.DELETE("/:id", handlers.DeleteInventoryItem(db))
			}

			// Lead Scoring
			scoring := protected.Group("/lead-scoring")
			{
				scoring.GET("/rules", handlers.GetScoringRules(db))
				scoring.POST("/rules", handlers.CreateScoringRule(db))
				scoring.PUT("/rules/:id", handlers.UpdateScoringRule(db))
				scoring.DELETE("/rules/:id", handlers.DeleteScoringRule(db))
				scoring.GET("/routing", handlers.GetRoutingRules(db))
				scoring.POST("/routing", handlers.CreateRoutingRule(db))
			}

			// Products
			products := protected.Group("/products")
			{
				products.GET("", handlers.GetProducts(db))
				products.POST("", handlers.CreateProduct(db))
				products.GET("/:id", handlers.GetProduct(db))
				products.PUT("/:id", handlers.UpdateProduct(db))
				products.DELETE("/:id", handlers.DeleteProduct(db))
			}

			// Invoices
			invoices := protected.Group("/invoices")
			{
				invoices.GET("", handlers.GetInvoices(db))
				invoices.POST("", handlers.CreateInvoice(db))
				invoices.GET("/:id", handlers.GetInvoice(db))
				invoices.PUT("/:id", handlers.UpdateInvoice(db))
				invoices.DELETE("/:id", handlers.DeleteInvoice(db))
			}

			// Payments
			payments := protected.Group("/payments")
			{
				payments.GET("", handlers.GetPayments(db))
				payments.POST("", handlers.CreatePayment(db))
				payments.PUT("/:id", handlers.UpdatePayment(db))
			}

			// Subscriptions
			subscriptions := protected.Group("/subscriptions")
			{
				subscriptions.GET("", handlers.GetSubscriptions(db))
				subscriptions.POST("", handlers.CreateSubscription(db))
				subscriptions.PUT("/:id", handlers.UpdateSubscription(db))
				subscriptions.POST("/:id/cancel", handlers.CancelSubscription(db))
			}

			// Purchase Orders
			purchaseOrders := protected.Group("/purchase-orders")
			{
				purchaseOrders.GET("", handlers.GetPurchaseOrders(db))
				purchaseOrders.POST("", handlers.CreatePurchaseOrder(db))
				purchaseOrders.PUT("/:id", handlers.UpdatePurchaseOrder(db))
				purchaseOrders.DELETE("/:id", handlers.DeletePurchaseOrder(db))
			}

			// Workflows
			workflows := protected.Group("/workflows")
			{
				workflows.GET("", handlers.GetWorkflows(db))
				workflows.POST("", handlers.CreateWorkflow(db))
				workflows.PUT("/:id", handlers.UpdateWorkflow(db))
				workflows.DELETE("/:id", handlers.DeleteWorkflow(db))
				workflows.POST("/:id/execute", handlers.ExecuteWorkflow(db))
			}

			// Notifications
			notifications := protected.Group("/notifications")
			{
				notifications.GET("", handlers.GetNotifications(db))
				notifications.PUT("/:id/read", handlers.MarkNotificationRead(db))
				notifications.POST("/mark-all-read", handlers.MarkAllNotificationsRead(db))
			}

			// Roles
			roles := protected.Group("/roles")
			{
				roles.GET("", handlers.GetRoles(db))
				roles.POST("", handlers.CreateRole(db))
				roles.PUT("/:id", handlers.UpdateRole(db))
				roles.DELETE("/:id", handlers.DeleteRole(db))
			}
		}
	}
}
