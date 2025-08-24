package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)
func SearchHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		query := c.Query("q")
		if query == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Query parameter is required"})
			return
		}

		var results []struct {
			ID    uint   `json:"id"`
			Title string `json:"title"`
			Type  string `json:"type"` // "pdf" or "pyq"
		}

		err := db.Raw(`
			SELECT id, title, 'pdf' AS type FROM pdfs WHERE title ILIKE ?
			UNION ALL
			SELECT id, title, 'pyq' AS type FROM pyqs WHERE title ILIKE ?
		`, "%"+query+"%", "%"+query+"%").Scan(&results).Error

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database query failed"})
			return
		}

		c.JSON(http.StatusOK, results)
	}
}
