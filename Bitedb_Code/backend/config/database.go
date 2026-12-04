package config

import (
	"fmt"
	"log"
	"os"
	"time"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func InitDB() *gorm.DB {
	dsn := fmt.Sprintf(
		"%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		getEnv("DB_USER", "user"),
		getEnv("DB_PASSWORD", "userpassword"),
		getEnv("DB_HOST", "localhost"),
		getEnv("DB_PORT", "3306"),
		getEnv("DB_NAME", "bitedb"),
	)

	var db *gorm.DB
	var err error

	for i := 1; i <= 30; i++ {
		db, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
		if err == nil {
			log.Println("connected to database")
			return db
		}
		log.Printf("database not ready (attempt %d/30): %v", i, err)
		time.Sleep(2 * time.Second)
	}

	log.Fatal("could not connect to database: ", err)
	return nil
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
