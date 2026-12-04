package handler

import (
	"net/http"

	"github.com/Bwendach/bitedb/model"
	"github.com/Bwendach/bitedb/utils"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type RecipeHandler struct {
	DB *gorm.DB
}

func NewRecipeHandler(db *gorm.DB) *RecipeHandler {
	return &RecipeHandler{DB: db}
}

// setRatings fills the computed AverageRating and ReviewCount from a recipe's reviews.
func setRatings(r *model.Recipe) {
	r.ReviewCount = len(r.Reviews)
	if r.ReviewCount == 0 {
		return
	}
	var total int
	for _, rv := range r.Reviews {
		total += int(rv.Rating)
	}
	r.AverageRating = float64(total) / float64(r.ReviewCount)
}

// GetAll lists recipes, optionally filtered by ?search= (matched against the title).
func (h *RecipeHandler) GetAll(c *gin.Context) {
	var recipes []model.Recipe
	query := h.DB.Preload("User").Preload("Reviews").Order("created_at desc")

	if search := c.Query("search"); search != "" {
		query = query.Where("title LIKE ?", "%"+search+"%")
	}
	if userID := c.Query("user_id"); userID != "" {
		query = query.Where("user_id = ?", userID)
	}

	if err := query.Find(&recipes).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to fetch recipes")
		return
	}

	for i := range recipes {
		setRatings(&recipes[i])
	}
	c.JSON(http.StatusOK, recipes)
}

// GetByID returns a single recipe with its author and reviews.
func (h *RecipeHandler) GetByID(c *gin.Context) {
	var recipe model.Recipe
	err := h.DB.
		Preload("User").
		Preload("Reviews.User").
		First(&recipe, "id = ?", c.Param("id")).Error
	if err != nil {
		utils.Error(c, http.StatusNotFound, "recipe not found")
		return
	}

	setRatings(&recipe)
	c.JSON(http.StatusOK, recipe)
}

func (h *RecipeHandler) Create(c *gin.Context) {
	var body struct {
		UserID       string `json:"user_id"`
		Title        string `json:"title"`
		Description  string `json:"description"`
		Ingredients  string `json:"ingredients"`
		Instructions string `json:"instructions"`
		ImageURL     string `json:"image_url"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		utils.Error(c, http.StatusBadRequest, err.Error())
		return
	}
	if body.UserID == "" || body.Title == "" {
		utils.Error(c, http.StatusBadRequest, "user_id and title are required")
		return
	}

	recipe := model.Recipe{
		UserID:       body.UserID,
		Title:        body.Title,
		Description:  body.Description,
		Ingredients:  body.Ingredients,
		Instructions: body.Instructions,
		ImageURL:     body.ImageURL,
	}
	if err := h.DB.Create(&recipe).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to create recipe")
		return
	}
	c.JSON(http.StatusCreated, recipe)
}

func (h *RecipeHandler) Update(c *gin.Context) {
	var recipe model.Recipe
	if err := h.DB.First(&recipe, "id = ?", c.Param("id")).Error; err != nil {
		utils.Error(c, http.StatusNotFound, "recipe not found")
		return
	}

	var body struct {
		UserID       string `json:"user_id"`
		Title        string `json:"title"`
		Description  string `json:"description"`
		Ingredients  string `json:"ingredients"`
		Instructions string `json:"instructions"`
		ImageURL     string `json:"image_url"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		utils.Error(c, http.StatusBadRequest, err.Error())
		return
	}

	// Ownership check: a user can only edit their own recipe.
	if recipe.UserID != body.UserID {
		utils.Error(c, http.StatusForbidden, "you can only edit your own recipe")
		return
	}

	recipe.Title = body.Title
	recipe.Description = body.Description
	recipe.Ingredients = body.Ingredients
	recipe.Instructions = body.Instructions
	recipe.ImageURL = body.ImageURL

	if err := h.DB.Save(&recipe).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to update recipe")
		return
	}
	c.JSON(http.StatusOK, recipe)
}

// UploadImage stores an image and returns its URL for use as a recipe's image_url.
func (h *RecipeHandler) UploadImage(c *gin.Context) {
	file, err := c.FormFile("image")
	if err != nil {
		utils.Error(c, http.StatusBadRequest, "image file is required")
		return
	}

	url, err := utils.SaveUploadedImage(c, file)
	if err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to save image")
		return
	}
	c.JSON(http.StatusOK, gin.H{"image_url": url})
}

func (h *RecipeHandler) Delete(c *gin.Context) {
	var recipe model.Recipe
	if err := h.DB.First(&recipe, "id = ?", c.Param("id")).Error; err != nil {
		utils.Error(c, http.StatusNotFound, "recipe not found")
		return
	}

	// Ownership check via ?user_id=.
	if recipe.UserID != c.Query("user_id") {
		utils.Error(c, http.StatusForbidden, "you can only delete your own recipe")
		return
	}

	if err := h.DB.Delete(&recipe).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to delete recipe")
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "recipe deleted"})
}
