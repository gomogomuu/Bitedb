import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2, Leaf, X } from "lucide-react";
import { getRecipe, deleteRecipe } from "../services/recipeService";
import { createReview, updateReview, deleteReview } from "../services/reviewService";
import { imageUrl } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import RatingStars from "../components/RatingStars";
import ReviewCard from "../components/ReviewCard";
import { Textarea } from "../components/Input";
import Button from "../components/Button";
import IconButton from "../components/IconButton";
import Modal from "../components/Modal";

function toLines(text) {
  return (text || "")
    .split("\n")
    .map((l) => l.trim().replace(/^(\d+[.)]|[-*•])\s*/, ""))
    .filter(Boolean);
}

function parseInstructions(text) {
  const lines = (text || "").split("\n");
  const blocks = [];
  let current = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      current = null; 
      continue;
    }

    if (/^\d+[.)]\s*/.test(line)) {
      current = { type: "step", text: line.replace(/^\d+[.)]\s*/, "") };
      blocks.push(current);
    } else if (current) {
      current.text += "\n" + line;
    } else {
      current = { type: "prose", text: line.replace(/^[-*•]\s*/, "") };
      blocks.push(current);
    }
  }

  let n = 0;
  return blocks.map((b) => (b.type === "step" ? { ...b, number: ++n } : b));
}

export default function RecipeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(null);
  const [confirmRecipeDelete, setConfirmRecipeDelete] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await getRecipe(id);
      setRecipe(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!recipe) return <p className="py-10 text-center text-ink-soft">Recipe not found.</p>;

  const isOwner = user?.id === recipe.user_id;
  const img = imageUrl(recipe.image_url);
  const ingredients = toLines(recipe.ingredients);
  const instructionBlocks = parseInstructions(recipe.instructions);

  async function handleAddReview(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createReview(id, { user_id: user.id, rating, review: reviewText });
      setReviewText("");
      setRating(5);
      load();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateReview() {
    await updateReview(id, editing.id, {
      user_id: user.id,
      rating: editing.rating,
      review: editing.review,
    });
    setEditing(null);
    load();
  }

  async function handleDeleteReview(reviewId) {
    await deleteReview(id, reviewId, user.id);
    load();
  }

  async function handleDeleteRecipe() {
    await deleteRecipe(id, user.id);
    navigate("/my-recipes");
  }

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <article className="overflow-hidden rounded-lg border border-stone/30 bg-cream">
        {img && (
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="block w-full cursor-zoom-in"
            aria-label="Expand image"
          >
            <img
              src={img}
              alt={recipe.title}
              className="max-h-[26rem] w-full object-cover transition hover:opacity-95"
            />
          </button>
        )}

        <div className="space-y-6 p-6 sm:p-8">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Recipe by {recipe.user?.username || "unknown"}</p>
                <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">{recipe.title}</h1>
              </div>
              {isOwner && (
                <div className="flex shrink-0 gap-2">
                  <Link to={`/recipes/${id}/edit`}>
                    <IconButton icon={Pencil} label="Edit recipe" />
                  </Link>
                  <IconButton
                    icon={Trash2}
                    label="Delete recipe"
                    tone="danger"
                    onClick={() => setConfirmRecipeDelete(true)}
                  />
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
              <RatingStars value={recipe.average_rating} size={17} />
              <span>
                {recipe.average_rating.toFixed(1)} · {recipe.review_count} review
                {recipe.review_count === 1 ? "" : "s"}
              </span>
            </div>

            {recipe.description && (
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
                {recipe.description}
              </p>
            )}
          </div>

          <div className="grid gap-6 border-t border-stone/30 pt-6 md:grid-cols-[0.9fr_1.4fr]">
            <aside className="h-fit rounded-xl border border-herb/25 bg-sage-tint/60 p-5">
              <h2 className="font-display text-xl text-herb">Ingredients</h2>
              {ingredients.length ? (
                <ul className="mt-3 space-y-2.5">
                  {ingredients.map((item, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-ink">
                      <Leaf size={15} className="mt-0.5 shrink-0 text-sage" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink-soft">No ingredients listed.</p>
              )}
            </aside>

            <section>
              <h2 className="font-display text-xl text-ink">Method</h2>
              {instructionBlocks.length ? (
                <div className="mt-3 space-y-4">
                  {instructionBlocks.map((block, i) =>
                    block.type === "step" ? (
                      <div key={i} className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rasp font-display text-sm font-semibold text-cream">
                          {block.number}
                        </span>
                        <p className="whitespace-pre-line pt-0.5 leading-relaxed text-ink-soft">
                          {block.text}
                        </p>
                      </div>
                    ) : (
                      <p
                        key={i}
                        className="whitespace-pre-line leading-relaxed text-ink-soft"
                      >
                        {block.text}
                      </p>
                    )
                  )}
                </div>
              ) : (
                <p className="mt-3 text-sm text-ink-soft">No instructions listed.</p>
              )}
            </section>
          </div>
        </div>
      </article>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Reviews</h2>

        {user ? (
          <form
            onSubmit={handleAddReview}
            className="space-y-3 rounded-xl border border-stone/30 bg-cream p-5"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                Your rating
              </span>
              <RatingStars value={rating} onChange={setRating} size={22} />
            </div>
            <Textarea
              placeholder="Share what you thought…"
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Posting…" : "Post review"}
              </Button>
            </div>
          </form>
        ) : (
          <p className="rounded-xl border border-stone/30 bg-cream p-4 text-center text-ink-soft">
            <Link to="/login" className="font-semibold text-herb">
              Log in
            </Link>{" "}
            to leave a review.
          </p>
        )}

        {recipe.reviews?.length ? (
          <div className="space-y-3">
            {recipe.reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                canManage={user?.id === review.user_id}
                onEdit={() => setEditing({ ...review })}
                onDelete={() => handleDeleteReview(review.id)}
              />
            ))}
          </div>
        ) : (
          <p className="text-ink-soft">No reviews yet — be the first.</p>
        )}
      </section>

      {zoomed && img && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4"
          onClick={() => setZoomed(false)}
        >
          <button
            onClick={() => setZoomed(false)}
            aria-label="Close image"
            className="absolute right-5 top-5 rounded-full bg-cream/90 p-2 text-ink shadow transition hover:bg-cream"
          >
            <X size={22} />
          </button>
          <img
            src={img}
            alt={recipe.title}
            className="max-h-[90vh] max-w-full cursor-zoom-out rounded-lg object-contain"
          />
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit your review">
        {editing && (
          <div className="space-y-3">
            <RatingStars
              value={editing.rating}
              onChange={(r) => setEditing({ ...editing, rating: r })}
              size={22}
            />
            <Textarea
              rows={3}
              value={editing.review}
              onChange={(e) => setEditing({ ...editing, review: e.target.value })}
            />
            <div className="flex justify-end gap-2">
              <Button variant="soft" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateReview}>Save</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={confirmRecipeDelete}
        onClose={() => setConfirmRecipeDelete(false)}
        title="Delete this recipe?"
      >
        <p className="text-ink-soft">This action cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="soft" onClick={() => setConfirmRecipeDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteRecipe}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
