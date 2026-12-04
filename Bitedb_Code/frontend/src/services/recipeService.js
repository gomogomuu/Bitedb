import api from "./api";

// params can include { search, user_id }
export function getRecipes(params) {
  return api.get("/recipes", { params });
}

export function getRecipe(id) {
  return api.get(`/recipes/${id}`);
}

export function createRecipe(data) {
  return api.post("/recipes", data);
}

export function updateRecipe(id, data) {
  return api.patch(`/recipes/${id}`, data);
}

export function deleteRecipe(id, userId) {
  return api.delete(`/recipes/${id}`, { params: { user_id: userId } });
}

// Uploads an image file and returns { image_url }.
export function uploadImage(file) {
  const form = new FormData();
  form.append("image", file);
  return api.post("/upload", form);
}
