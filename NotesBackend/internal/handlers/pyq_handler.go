package handlers

import (
	"fmt"
	"io"
	"net/http"
	

	"example.com/myapp/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func UploadPYQHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		moduleId := c.Param("moduleId")

		var module models.Module
		if err := db.First(&module, moduleId).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "module not found"})
			return
		}

		title := c.PostForm("title")
		file, err := c.FormFile("file")
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid file"})
			return
		}

		f, err := file.Open()
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "file error"})
			return
		}
		defer f.Close()

		content, err := io.ReadAll(f)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to read file"})
			return
		}

		pyq := models.PYQ{
			ModuleID: module.ID,
			Title:    title,
			Content:  content,
		}
		if err := db.Create(&pyq).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to store pyq"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"pyq": pyq})
	}
}

func ListPYQsHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		moduleId := c.Param("moduleId")
		var pyqs []models.PYQ
		if err := db.Where("module_id = ?", moduleId).Find(&pyqs).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "pyqs not found"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"pyqs": pyqs})
	}
}

func DownloadPYQHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		pyqId := c.Param("pyqId")
		var pyq models.PYQ
		if err := db.First(&pyq, pyqId).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "pyq not found"})
			return
		}

		c.Writer.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s.pyq"`, pyq.Title))
		c.Writer.Header().Set("Content-Type", "application/pyq")
		c.Writer.WriteHeader(http.StatusOK)
		c.Writer.Write(pyq.Content)
	}
}
