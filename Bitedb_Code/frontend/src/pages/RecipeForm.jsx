import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getRecipe,
  createRecipe,
  updateRecipe,
} from "../services/recipeService";
import { useAuth } from "../contexts/AuthContext";
import { Input, Textarea } from "../components/Input";
import Button from "../components/Button";
import ImageUploader from "../components/ImageUploader";
import LoadingSpinner from "../components/LoadingSpinner";

const empty = {
  title: "",
  description: "",
  ingredients: "",
  instructions: "",
  image_url: "",
};

export default function RecipeForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      try {
        const res = await getRecipe(id);
        const r = res.data;
        setForm({
          title: r.title,
          description: r.description,
          ingredients: r.ingredients,
          instructions: r.instructions,
          image_url: r.image_url,
        });
      } catch {
        setError("Could not load the recipe.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEdit]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = { ...form, user_id: user.id };
      if (isEdit) {
        await updateRecipe(id, payload);
        navigate(`/recipes/${id}`);
      } else {
        const res = await createRecipe(payload);
        navigate(`/recipes/${res.data.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-2xl">
      <p className="eyebrow">{isEdit ? "Editing" : "New recipe"}</p>
      <h1 className="mb-6 mt-2 text-4xl">
        {isEdit ? "Edit your recipe" : "Write a new recipe"}
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-stone/30 bg-cream p-6 shadow-sm"
      >
        <ImageUploader
          value={form.image_url}
          onUploaded={(url) => setForm((f) => ({ ...f, image_url: url }))}
        />

        <Input
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <Textarea
          label="Description"
          name="description"
          rows={2}
          value={form.description}
          onChange={handleChange}
        />
        <Textarea
          label="Ingredients"
          name="ingredients"
          rows={5}
          placeholder="One ingredient per line…"
          value={form.ingredients}
          onChange={handleChange}
        />
        <Textarea
          label="Instructions"
          name="instructions"
          rows={6}
          placeholder="Step by step…"
          value={form.instructions}
          onChange={handleChange}
        />

        {error && <p className="text-sm text-rasp">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="soft" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Publish recipe"}
          </Button>
        </div>
      </form>
    </div>
  );
}
