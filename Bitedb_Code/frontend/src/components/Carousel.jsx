import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { imageUrl } from "../services/api";

// Auto-advancing image carousel used on the home page.
export default function Carousel({ images = [], interval = 4000 }) {
  const [index, setIndex] = useState(0);

  const go = (i) => setIndex((i + images.length) % images.length);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % images.length), interval);
    return () => clearInterval(timer);
  }, [images.length, interval]);

  if (!images.length) return null;

  return (
    <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-petal bg-blush shadow-sm">
      {images.map((src, i) => (
        <img
          key={i}
          src={imageUrl(src)}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Prev / Next */}
      <button
        onClick={() => go(index - 1)}
        aria-label="Previous image"
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-cream/80 p-1.5 text-ink opacity-0 shadow transition hover:bg-cream group-hover:opacity-100"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        onClick={() => go(index + 1)}
        aria-label="Next image"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-cream/80 p-1.5 text-ink opacity-0 shadow transition hover:bg-cream group-hover:opacity-100"
      >
        <ChevronRight size={20} />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            aria-label={`Go to image ${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              i === index ? "w-6 bg-rasp" : "w-2 bg-cream/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
