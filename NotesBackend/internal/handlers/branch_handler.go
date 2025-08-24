package handlers

import (
	"net/http"

	"example.com/myapp/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type CreateBranchRequest struct {
	Name string `json:"name"`
}

func CreateBranchHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req CreateBranchRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}

		branch := models.Branch{Name: req.Name}
		if err := db.Create(&branch).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "could not create branch"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"branch": branch})
	}
}

func ListBranchesHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var branches []models.Branch
		db.Find(&branches)
		c.JSON(http.StatusOK, gin.H{"branches": branches})
	}
}
