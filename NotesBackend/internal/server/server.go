// internal/server/server.go
package server

import (
	"github.com/gin-gonic/gin"
)

func NewServer() *gin.Engine {
	r := gin.Default()
	// Routes will be added later
	return r
}
