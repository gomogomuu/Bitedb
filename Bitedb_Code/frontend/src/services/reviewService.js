import api from "./api";

export function getReviews(recipeId) {
  return api.get(`/recipes/${recipeId}/reviews`);
}

export function createReview(recipeId, data) {
  // data: { user_id, rating, review }
  return api.post(`/recipes/${recipeId}/reviews`, data);
}

export function updateReview(recipeId, reviewId, data) {
  return api.patch(`/recipes/${recipeId}/reviews/${reviewId}`, data);
}

export function deleteReview(recipeId, reviewId, userId) {
  return api.delete(`/recipes/${recipeId}/reviews/${reviewId}`, {
    params: { user_id: userId },
  });
}
