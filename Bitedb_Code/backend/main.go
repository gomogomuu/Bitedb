package main

import (
	"log"
	"os"

	"github.com/Bwendach/bitedb/config"
	"github.com/Bwendach/bitedb/database"
	"github.com/Bwendach/bitedb/handler"
	"github.com/Bwendach/bitedb/seed"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env for local development. In Docker the values come from the
	// container environment instead, so a missing file is not an error.
	if err := godotenv.Load(); err != nil {
		log.Println("no .env file found, using environment variables")
	}

	db := config.InitDB()
	database.Migrate(db)
	seed.Seed(db)

	authHandler := handler.NewAuthHandler(db)
	recipeHandler := handler.NewRecipeHandler(db)
	reviewHandler := handler.NewReviewHandler(db)

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowAllOrigins:  true,
		AllowMethods:     []string{"GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"},
		AllowHeaders:     []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	// Serve uploaded images. Also exposed under /api/uploads so images are
	// reachable through a path-based ingress that routes /api to the backend.
	r.Static("/uploads", "./uploads")
	r.Static("/api/uploads", "./uploads")

	api := r.Group("/api")
	{
		api.GET("/health", func(c *gin.Context) {
			c.JSON(200, gin.H{"status": "ok"})
		})

		api.POST("/register", authHandler.Register)
		api.POST("/login", authHandler.Login)

		api.GET("/recipes", recipeHandler.GetAll)
		api.GET("/recipes/:id", recipeHandler.GetByID)
		api.POST("/recipes", recipeHandler.Create)
		api.PATCH("/recipes/:id", recipeHandler.Update)
		api.DELETE("/recipes/:id", recipeHandler.Delete)

		api.POST("/upload", recipeHandler.UploadImage)

		api.GET("/recipes/:id/reviews", reviewHandler.GetByRecipe)
		api.POST("/recipes/:id/reviews", reviewHandler.Create)
		api.PATCH("/recipes/:id/reviews/:reviewId", reviewHandler.Update)
		api.DELETE("/recipes/:id/reviews/:reviewId", reviewHandler.Delete)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	r.Run(":" + port)
}
