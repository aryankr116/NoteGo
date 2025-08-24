package routes

import (
	"example.com/myapp/internal/handlers"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetupRoutes(r *gin.Engine, db *gorm.DB, jwtSecret string) {
	api := r.Group("/api")

	// Public routes
	api.POST("/auth/login", handlers.LoginHandler(db, jwtSecret))
	api.POST("/auth/register", handlers.RegisterHandler(db, jwtSecret))
	api.GET("/search", handlers.SearchHandler(db))

	// All other routes (you can later add middleware here)
	// e.g. auth := api.Group("/"); auth.Use(AuthMiddleware(jwtSecret))

	// Branch/module/pdf endpoints
	api.GET("/branches", handlers.ListBranchesHandler(db))
	api.GET("/branches/:branchId/modules", handlers.ListModulesHandler(db))
	api.GET("/modules/:moduleId/pdfs", handlers.ListPDFsHandler(db))
	api.GET("/pdfs/:pdfId/download", handlers.DownloadPDFHandler(db))
	api.GET("/modules/:moduleId/pyqs", handlers.ListPYQsHandler(db))
	api.GET("/pyqs/:pyqId/download", handlers.DownloadPYQHandler(db))

	// Admin‐only (you can add AdminMiddleware here)
	admin := api.Group("/")
	admin.POST("/branches", handlers.CreateBranchHandler(db))
	admin.POST("/branches/:branchId/modules", handlers.CreateModuleHandler(db))
	admin.POST("/modules/:moduleId/pdfs", handlers.UploadPDFHandler(db))
	admin.POST("/modules/:moduleId/pyqs", handlers.UploadPYQHandler(db))
}
