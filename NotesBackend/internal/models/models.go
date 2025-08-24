package models

import (
	"encoding/hex"
	"time"

	"example.com/myapp/internal/des"
	"gorm.io/gorm"
)

// User represents an application user with DES‐CBC–encrypted username and email at rest.
type User struct {
	ID uint `gorm:"primaryKey"`

	// Encrypted username stored in the existing `username` column
	UsernameEncr string `gorm:"column:username;uniqueIndex;not null"`
	// Plaintext username, ignored by GORM when reading or writing
	Username string `gorm:"-:all"`

	// Encrypted email stored in the existing `email` column
	EmailEncr string `gorm:"column:email;uniqueIndex;not null"`
	// Plaintext email, ignored by GORM when reading or writing
	Email string `gorm:"-:all"`

	PasswordHash string `gorm:"not null"`
	Role         string `gorm:"not null;default:USER"` // "ADMIN" or "USER"
	CreatedAt    time.Time
	UpdatedAt    time.Time
}

// BeforeSave is a GORM hook that encrypts Username and Email into
// UsernameEncr and EmailEncr just before inserting or updating the record.
func (u *User) BeforeSave(tx *gorm.DB) error {
	if u.Username != "" {
		ct, err := des.EncryptDES_CBC([]byte(u.Username))
		if err != nil {
			return err
		}
		u.UsernameEncr = hex.EncodeToString(ct)
	}
	if u.Email != "" {
		ct, err := des.EncryptDES_CBC([]byte(u.Email))
		if err != nil {
			return err
		}
		u.EmailEncr = hex.EncodeToString(ct)
	}
	return nil
}

// AfterFind is a GORM hook that decrypts UsernameEncr and EmailEncr back into
// the plaintext Username and Email fields whenever the record is loaded.
func (u *User) AfterFind(tx *gorm.DB) error {
	if u.UsernameEncr != "" {
		raw, err := hex.DecodeString(u.UsernameEncr)
		if err != nil {
			return err
		}
		pt, err := des.DecryptDES_CBC(raw)
		if err != nil {
			return err
		}
		u.Username = string(pt)
	}
	if u.EmailEncr != "" {
		raw, err := hex.DecodeString(u.EmailEncr)
		if err != nil {
			return err
		}
		pt, err := des.DecryptDES_CBC(raw)
		if err != nil {
			return err
		}
		u.Email = string(pt)
	}
	return nil
}

// Branch represents an academic branch.
type Branch struct {
	ID        uint     `gorm:"primaryKey"`
	Name      string   `gorm:"uniqueIndex;not null"`
	Modules   []Module `gorm:"constraint:OnDelete:CASCADE;"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

// Module represents a course module under a Branch.
type Module struct {
	ID        uint   `gorm:"primaryKey"`
	BranchID  uint   `gorm:"index;not null"`
	Name      string `gorm:"not null"`
	Branch    Branch
	PDFs      []PDF `gorm:"constraint:OnDelete:CASCADE;"`
	PYQs      []PYQ `gorm:"constraint:OnDelete:CASCADE;"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

// PDF represents a PDF resource belonging to a Module.
type PDF struct {
	ID        uint `gorm:"primaryKey"`
	ModuleID  uint `gorm:"index;not null"`
	Module    Module
	Title     string `gorm:"not null"`
	Content   []byte `gorm:"type:bytea;not null"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

// PYQ represents a past-year question resource belonging to a Module.
type PYQ struct {
	ID        uint `gorm:"primaryKey"`
	ModuleID  uint `gorm:"index;not null"`
	Module    Module
	Title     string `gorm:"not null"`
	Content   []byte `gorm:"type:bytea;not null"`
	CreatedAt time.Time
	UpdatedAt time.Time
}
