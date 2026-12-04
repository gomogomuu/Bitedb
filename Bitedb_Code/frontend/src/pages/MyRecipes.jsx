import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { getRecipes, deleteRecipe } from "../services/recipeService";
import { useAuth } from "../contexts/AuthContext";
import RecipeCard from "../components/RecipeCard";
import LoadingSpinner from "../components/LoadingSpinner";
import Button from "../components/Button";
import IconButton from "../components/IconButton";
import Modal from "../components/Modal";

export default function MyRecipes() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toDelete, setToDelete] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await getRecipes({ user_id: user.id });
      setRecipes(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function confirmDelete() {
    await deleteRecipe(toDelete.id, user.id);
    setToDelete(null);
    load();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between border-b border-stone/30 pb-6">
        <div>
          <p className="eyebrow">Your kitchen</p>
          <h1 className="mt-2 text-4xl">My Recipes</h1>
        </div>
        <Link to="/recipes/new">
          <Button variant="accent">
            <Plus size={16} /> New Recipe
          </Button>
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : recipes.length === 0 ? (
        <p className="py-10 text-center text-ink-soft">
          You haven't shared any recipes yet. Create your first one.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="space-y-2">
              <RecipeCard recipe={recipe} />
              <div className="flex justify-end gap-2">
                <Link to={`/recipes/${recipe.id}/edit`}>
                  <IconButton icon={Pencil} label="Edit recipe" />
                </Link>
                <IconButton
                  icon={Trash2}
                  label="Delete recipe"
                  tone="danger"
                  onClick={() => setToDelete(recipe)}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title="Delete this recipe?">
        <p className="text-ink-soft">
          "{toDelete?.title}" will be permanently removed.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="soft" onClick={() => setToDelete(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
