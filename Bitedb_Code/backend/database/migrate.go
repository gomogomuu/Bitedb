package database

import (
	"log"

	"github.com/Bwendach/bitedb/model"
	"gorm.io/gorm"
)

func Migrate(db *gorm.DB) {
	if err := db.AutoMigrate(
		&model.User{},
		&model.Recipe{},
		&model.RecipeReview{},
	); err != nil {
		log.Fatal("migration failed: ", err)
	}
	log.Println("database migrated")
}
