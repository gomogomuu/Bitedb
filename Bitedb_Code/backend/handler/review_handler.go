package handler

import (
	"net/http"

	"github.com/Bwendach/bitedb/model"
	"github.com/Bwendach/bitedb/utils"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type ReviewHandler struct {
	DB *gorm.DB
}

func NewReviewHandler(db *gorm.DB) *ReviewHandler {
	return &ReviewHandler{DB: db}
}

// GetByRecipe lists all reviews for a recipe, newest first.
func (h *ReviewHandler) GetByRecipe(c *gin.Context) {
	var reviews []model.RecipeReview
	err := h.DB.Preload("User").
		Where("recipe_id = ?", c.Param("id")).
		Order("created_at desc").
		Find(&reviews).Error
	if err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to fetch reviews")
		return
	}
	c.JSON(http.StatusOK, reviews)
}

func (h *ReviewHandler) Create(c *gin.Context) {
	var body struct {
		UserID string `json:"user_id"`
		Rating uint8  `json:"rating"`
		Review string `json:"review"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		utils.Error(c, http.StatusBadRequest, err.Error())
		return
	}
	if body.UserID == "" {
		utils.Error(c, http.StatusBadRequest, "user_id is required")
		return
	}
	if body.Rating < 1 || body.Rating > 5 {
		utils.Error(c, http.StatusBadRequest, "rating must be between 1 and 5")
		return
	}

	review := model.RecipeReview{
		RecipeID: c.Param("id"),
		UserID:   body.UserID,
		Rating:   body.Rating,
		Review:   body.Review,
	}
	if err := h.DB.Create(&review).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to create review")
		return
	}
	h.DB.Preload("User").First(&review, "id = ?", review.ID)
	c.JSON(http.StatusCreated, review)
}

func (h *ReviewHandler) Update(c *gin.Context) {
	var review model.RecipeReview
	if err := h.DB.First(&review, "id = ?", c.Param("reviewId")).Error; err != nil {
		utils.Error(c, http.StatusNotFound, "review not found")
		return
	}

	var body struct {
		UserID string `json:"user_id"`
		Rating uint8  `json:"rating"`
		Review string `json:"review"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		utils.Error(c, http.StatusBadRequest, err.Error())
		return
	}
	if review.UserID != body.UserID {
		utils.Error(c, http.StatusForbidden, "you can only edit your own review")
		return
	}
	if body.Rating < 1 || body.Rating > 5 {
		utils.Error(c, http.StatusBadRequest, "rating must be between 1 and 5")
		return
	}

	review.Rating = body.Rating
	review.Review = body.Review
	if err := h.DB.Save(&review).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to update review")
		return
	}
	c.JSON(http.StatusOK, review)
}

func (h *ReviewHandler) Delete(c *gin.Context) {
	var review model.RecipeReview
	if err := h.DB.First(&review, "id = ?", c.Param("reviewId")).Error; err != nil {
		utils.Error(c, http.StatusNotFound, "review not found")
		return
	}
	if review.UserID != c.Query("user_id") {
		utils.Error(c, http.StatusForbidden, "you can only delete your own review")
		return
	}
	if err := h.DB.Delete(&review).Error; err != nil {
		utils.Error(c, http.StatusInternalServerError, "failed to delete review")
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "review deleted"})
}
