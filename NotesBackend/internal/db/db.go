// internal/db/db.go
package db

import (
	"fmt"
	"log"

	"example.com/myapp/internal/config"
	// "example.com/myapp/internal/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func Connect(cfg *config.Config) (*gorm.DB, error) {
	dsn := fmt.Sprintf(
		"host=%s port=%d user=%s password=%s dbname=%s sslmode=%s",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBSSLMode,
	)
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		return nil, err
	}

	// // Run migrations
	// err = db.AutoMigrate(&models.User{}, &models.Branch{}, &models.Module{}, &models.PDF{})
	// if err != nil {
	// 	return nil, err
	// }

	log.Println("Database connected and migrated successfully!")
	return db, nil
}
