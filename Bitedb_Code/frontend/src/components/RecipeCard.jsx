import { Link } from "react-router-dom";
import { CookingPot } from "lucide-react";
import { imageUrl } from "../services/api";
import RatingStars from "./RatingStars";

export default function RecipeCard({ recipe }) {
  const img = imageUrl(recipe.image_url);

  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-stone/30 bg-cream transition duration-200 hover:border-herb/50 hover:shadow-sm"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage-tint">
        {img ? (
          <img
            src={img}
            alt={recipe.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-herb/40">
            <CookingPot size={40} strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{recipe.user?.username || "unknown"}</span>
          <span className="flex items-center gap-1.5">
            <RatingStars value={recipe.average_rating} size={14} />
            <span className="text-xs text-stone">({recipe.review_count})</span>
          </span>
        </div>

        <h3 className="font-display text-xl leading-snug text-ink transition group-hover:text-herb">
          {recipe.title}
        </h3>

        {recipe.description && (
          <p className="line-clamp-2 text-sm text-ink-soft">{recipe.description}</p>
        )}
      </div>
    </Link>
  );
}
