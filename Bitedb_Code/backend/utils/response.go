package utils

import "github.com/gin-gonic/gin"

// Error sends a consistent JSON error response.
func Error(c *gin.Context, status int, message string) {
	c.JSON(status, gin.H{"error": message})
}
