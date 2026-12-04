import { Star } from "lucide-react";

export default function RatingStars({ value = 0, onChange, size = 18 }) {
  const interactive = typeof onChange === "function";
  const rounded = Math.round(value);

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= rounded;
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={interactive ? () => onChange(star) : undefined}
            className={interactive ? "cursor-pointer transition hover:scale-110" : "cursor-default"}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
          >
            <Star
              size={size}
              className={active ? "text-rasp" : "text-stone/50"}
              fill={active ? "currentColor" : "none"}
              strokeWidth={active ? 0 : 1.5}
            />
          </button>
        );
      })}
    </div>
  );
}
