package handlers

import (
	"fmt"
	"io"
	"net/http"
	

	"example.com/myapp/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func UploadPDFHandler(db *gorm.DB) gin.HandlerFunc {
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

		pdf := models.PDF{
			ModuleID: module.ID,
			Title:    title,
			Content:  content,
		}
		if err := db.Create(&pdf).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to store pdf"})
			return
		}

		c.JSON(http.StatusOK, gin.H{"pdf": pdf})
	}
}

func ListPDFsHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		moduleId := c.Param("moduleId")
		var pdfs []models.PDF
		if err := db.Where("module_id = ?", moduleId).Find(&pdfs).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "pdfs not found"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"pdfs": pdfs})
	}
}

func DownloadPDFHandler(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		pdfId := c.Param("pdfId")
		var pdf models.PDF
		if err := db.First(&pdf, pdfId).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "pdf not found"})
			return
		}

		c.Writer.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s.pdf"`, pdf.Title))
		c.Writer.Header().Set("Content-Type", "application/pdf")
		c.Writer.WriteHeader(http.StatusOK)
		c.Writer.Write(pdf.Content)
	}
}
