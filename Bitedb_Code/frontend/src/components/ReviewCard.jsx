import { Pencil, Trash2 } from "lucide-react";
import RatingStars from "./RatingStars";
import IconButton from "./IconButton";

export default function ReviewCard({ review, canManage, onEdit, onDelete }) {
  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <div className="rounded-xl border border-stone/30 bg-cream p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">{review.user?.username || "anonymous"}</p>
          <span className="text-xs text-stone">{date}</span>
        </div>
        <div className="flex items-center gap-2">
          <RatingStars value={review.rating} size={15} />
          {canManage && (
            <div className="flex gap-1">
              <IconButton icon={Pencil} label="Edit review" onClick={onEdit} />
              <IconButton icon={Trash2} label="Delete review" tone="danger" onClick={onDelete} />
            </div>
          )}
        </div>
      </div>

      {review.review && <p className="mt-3 text-sm leading-relaxed text-ink-soft">{review.review}</p>}
    </div>
  );
}
