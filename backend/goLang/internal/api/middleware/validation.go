package middleware

import (
	"net/http"
	"github.com/gin-gonic/gin"
)

func ValidateRequest() gin.HandlerFunc {
	return func(c *gin.Context) {
		contentType := c.GetHeader("Content-Type")
		
		if c.Request.Method == "POST" || c.Request.Method == "PUT" {
			if contentType != "application/json" {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Content-Type must be application/json"})
				c.Abort()
				return
			}
		}

		c.Next()
	}
}

func ValidateTenantAccess() gin.HandlerFunc {
	return func(c *gin.Context) {
		tenantID := c.GetString("tenantId")
		
		if tenantID == "" {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Tenant ID not found in token"})
			c.Abort()
			return
		}

		c.Next()
	}
}
