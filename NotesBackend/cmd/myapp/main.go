package main

import (
	"encoding/hex"
	"log"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/joho/godotenv"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"example.com/myapp/internal/config"
	"example.com/myapp/internal/db"
	"example.com/myapp/internal/des"
	"example.com/myapp/internal/models"
	"example.com/myapp/internal/routes"
	"example.com/myapp/internal/server"
)

func init() {
	// Load .env
	if err := godotenv.Load(); err != nil {
		log.Println("⚠️  no .env file found, relying on ENV")
	}

	keyHex := os.Getenv("DES_KEY")
	ivHex := os.Getenv("DES_IV")
	key, err := hex.DecodeString(keyHex)
	if err != nil || len(key) != 8 {
		log.Fatalf("invalid DES_KEY: %v", err)
	}
	iv, err := hex.DecodeString(ivHex)
	if err != nil || len(iv) != 8 {
		log.Fatalf("invalid DES_IV: %v", err)
	}
	des.SetKeyIV(key, iv)
}

func main() {
	cfg := config.LoadConfig()

	// Connect to DB
	database, err := db.Connect(cfg)
	if err != nil {
		log.Fatalf("DB connect failed: %v", err)
	}
	ensureAdminUser(database)

	r := server.NewServer()

	// Serve only your actual front-end assets under their specific paths:
	// adjust these paths to wherever your files live
	r.StaticFile("/", "./NOTESFRONTEND/index.html")
	r.StaticFile("/login.html", "./NOTESFRONTEND/login.html")
	r.StaticFile("/signup.html", "./NOTESFRONTEND/signup.html")
	r.Static("/js", "./NOTESFRONTEND/js")
	r.Static("/css", "./NOTESFRONTEND/css")
	r.Static("/icons", "./NOTESFRONTEND/icons")

	// CORS (if you still need it)
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// API routes
	routes.SetupRoutes(r, database, cfg.JWTSecret)

	log.Println("🚀 Server running at http://localhost:9000")
	if err := r.Run(":9000"); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}

func ensureAdminUser(db *gorm.DB) {
	var count int64
	db.Model(&models.User{}).Count(&count)
	if count == 0 {
		hash, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
		admin := models.User{
			Username:     "admin",
			Email:        "admin@example.com",
			PasswordHash: string(hash),
			Role:         "ADMIN",
		}
		if err := db.Create(&admin).Error; err != nil {
			log.Printf("Admin creation failed: %v", err)
		} else {
			log.Println("👤 Admin created: admin/admin123")
		}
	}
}
