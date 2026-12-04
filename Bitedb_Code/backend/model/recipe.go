package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Recipe struct {
	ID           string    `gorm:"type:char(36);primaryKey" json:"id"`
	UserID       string    `gorm:"type:char(36);not null" json:"user_id"`
	User         User      `gorm:"foreignKey:UserID" json:"user"`
	Title        string    `gorm:"type:varchar(150);not null" json:"title"`
	Description  string    `gorm:"type:text" json:"description"`
	Ingredients  string    `gorm:"type:text" json:"ingredients"`
	Instructions string    `gorm:"type:text" json:"instructions"`
	ImageURL     string    `gorm:"type:varchar(255)" json:"image_url"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`

	Reviews []RecipeReview `gorm:"foreignKey:RecipeID" json:"reviews,omitempty"`

	// Computed
	AverageRating float64 `gorm:"-" json:"average_rating"`
	ReviewCount   int     `gorm:"-" json:"review_count"`
}

func (r *Recipe) BeforeCreate(tx *gorm.DB) error {
	r.ID = uuid.NewString()
	return nil
}
