package handlers

import (
	"encoding/hex"
	"log"
	"net/http"
	"strings"

	"example.com/myapp/internal/des"
	"example.com/myapp/internal/models"
	"example.com/myapp/internal/utils"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// RegisterRequest represents the expected JSON body for user registration
type RegisterRequest struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
	Role     string `json:"role,omitempty"`
}

// LoginRequest represents the expected JSON body for user login

// RegisterHandler handles user registration (with DES decryption) and
// also logs in if the user already exists.
func RegisterHandler(db *gorm.DB, jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req RegisterRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			log.Printf("[register] bind error: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}
		log.Printf("[register] ciphertext username=%s email=%s password=%s",
			req.Username, req.Email, req.Password)
		// --- Decrypt username ---
		rawUser, err := hex.DecodeString(req.Username)
		if err != nil {
			log.Printf("[register] username hex decode error: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid username ciphertext"})
			return
		}
		userBytes, err := des.DecryptDES_CBC(rawUser)
		if err != nil {
			log.Printf("[register] username decrypt error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "username decryption failed"})
			return
		}
		req.Username = string(userBytes)

		// --- Decrypt email ---
		rawEmail, err := hex.DecodeString(req.Email)
		if err != nil {
			log.Printf("[register] email hex decode error: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid email ciphertext"})
			return
		}
		emailBytes, err := des.DecryptDES_CBC(rawEmail)
		if err != nil {
			log.Printf("[register] email decrypt error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "email decryption failed"})
			return
		}
		req.Email = strings.ToLower(string(emailBytes))

		// --- Decrypt password ---
		rawPass, err := hex.DecodeString(req.Password)
		if err != nil {
			log.Printf("[register] password hex decode error: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid password ciphertext"})
			return
		}
		passBytes, err := des.DecryptDES_CBC(rawPass)
		if err != nil {
			log.Printf("[register] password decrypt error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "password decryption failed"})
			return
		}

		// Check if user already exists
		var existing models.User
		if err := db.Where("LOWER(email) = ?", req.Email).First(&existing).Error; err == nil {
			// User exists: validate password
			if bcrypt.CompareHashAndPassword([]byte(existing.PasswordHash), passBytes) == nil {
				token, err := utils.GenerateJWT(existing.ID, existing.Role, jwtSecret)
				if err != nil {
					log.Printf("[register] JWT gen error for existing user: %v", err)
					c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
					return
				}
				c.JSON(http.StatusOK, gin.H{"message": "user already exists, logged in", "token": token})
				return
			}
			c.JSON(http.StatusUnauthorized, gin.H{"error": "incorrect password"})
			return
		}

		// New user creation
		role := req.Role
		if role == "" {
			role = "USER"
		}

		hash, err := bcrypt.GenerateFromPassword(passBytes, bcrypt.DefaultCost)
		if err != nil {
			log.Printf("[register] password hash error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to hash password"})
			return
		}

		newUser := models.User{
			Username:     req.Username,
			Email:        req.Email,
			PasswordHash: string(hash),
			Role:         role,
		}
		if err := db.Create(&newUser).Error; err != nil {
			log.Printf("[register] create user error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create user"})
			return
		}

		token, err := utils.GenerateJWT(newUser.ID, newUser.Role, jwtSecret)
		if err != nil {
			log.Printf("[register] JWT gen error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
			return
		}

		c.JSON(http.StatusCreated, gin.H{"message": "user registered successfully", "token": token})
	}
}

func LoginHandler(db *gorm.DB, jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req LoginRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			log.Printf("[login] bind error: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid input"})
			return
		}

		// Log incoming ciphertext for debug
		log.Printf("[login] ciphertext email=%s password=%s", req.Email, req.Password)

		// 1) Decrypt password so we can bcrypt-compare
		rawPass, err := hex.DecodeString(req.Password)
		if err != nil {
			log.Printf("[login] password hex decode error: %v", err)
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid password ciphertext"})
			return
		}
		passBytes, err := des.DecryptDES_CBC(rawPass)
		if err != nil {
			log.Printf("[login] password decrypt error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "password decryption failed"})
			return
		}

		// 2) Lookup user by the encrypted email (ciphertext)
		var user models.User
		if err := db.Where("email = ?", req.Email).First(&user).Error; err != nil {
			log.Printf("[login] user lookup error: %v", err)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}

		// 3) Compare hashed password
		if bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), passBytes) != nil {
			log.Printf("[login] password mismatch for encrypted email %s", req.Email)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}

		// 4) Decrypt stored emailEncr back into plaintext for the response
		rawEmailEncr, _ := hex.DecodeString(user.EmailEncr)
		emailPlainBytes, err := des.DecryptDES_CBC(rawEmailEncr)
		if err != nil {
			log.Printf("[login] stored-email decrypt error: %v", err)
			// fallback: don’t fail the login, just omit plaintext email
		}
		emailPlain := strings.ToLower(string(emailPlainBytes))

		// 5) Issue JWT
		token, err := utils.GenerateJWT(user.ID, user.Role, jwtSecret)
		if err != nil {
			log.Printf("[login] JWT generation error: %v", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to generate token"})
			return
		}

		// Return token and (optional) decrypted email
		c.JSON(http.StatusOK, gin.H{
			"token": token,
			"email": emailPlain,
		})
	}
}
