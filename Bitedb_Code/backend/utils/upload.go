package utils

import (
	"mime/multipart"
	"path/filepath"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func SaveUploadedImage(c *gin.Context, file *multipart.FileHeader) (string, error) {
	filename := uuid.NewString() + filepath.Ext(file.Filename)
	dst := filepath.Join("uploads", filename)

	if err := c.SaveUploadedFile(file, dst); err != nil {
		return "", err
	}
	return "/api/uploads/" + filename, nil
}
