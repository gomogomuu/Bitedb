package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type RecipeReview struct {
	ID        string    `gorm:"type:char(36);primaryKey" json:"id"`
	RecipeID  string    `gorm:"type:char(36);not null" json:"recipe_id"`
	UserID    string    `gorm:"type:char(36);not null" json:"user_id"`
	User      User      `gorm:"foreignKey:UserID" json:"user"`
	Rating    uint8     `gorm:"type:tinyint" json:"rating"`
	Review    string    `gorm:"type:text" json:"review"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (rr *RecipeReview) BeforeCreate(tx *gorm.DB) error {
	rr.ID = uuid.NewString()
	return nil
}
