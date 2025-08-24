package handlers

import (
	"net/http"

	"example.com/myapp/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type CreateModuleRequest struct {
	Name string `json:"name"`
}

func CreateModuleHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		branchId := c.Param("branchId")

		var req CreateModuleRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}

		var branch models.Branch
		if err := db.First(&branch, branchId).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "branch not found"})
			return
		}

		module := models.Module{
			BranchID: branch.ID,
			Name:     req.Name,
		}
		if err := db.Create(&module).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "could not create module"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"module": module})
	}
}

func ListModulesHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		branchId := c.Param("branchId")
		var modules []models.Module
		if err := db.Where("branch_id = ?", branchId).Find(&modules).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "no modules found"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"modules": modules})
	}
}
