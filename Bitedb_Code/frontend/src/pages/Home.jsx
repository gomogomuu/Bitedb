import { useEffect, useState } from "react";
import { getRecipes } from "../services/recipeService";
import RecipeCard from "../components/RecipeCard";
import SearchBar from "../components/SearchBar";
import LoadingSpinner from "../components/LoadingSpinner";
import Carousel from "../components/Carousel";

const HERO_IMAGES = [
  "/api/uploads/home-dish.jpg",
  "/api/uploads/home-dish2.jpg",
  "/api/uploads/home-dish3.jpg",
];

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getRecipes(search ? { search } : {});
        setRecipes(res.data);
      } catch {
        setError("Could not load recipes.");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="space-y-12">
      <section className="rounded-xl border border-stone/30 bg-blush/50 p-6 sm:p-10">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="eyebrow">The community cookbook</p>
            <h1 className="mt-3 max-w-xl text-5xl leading-[1.05] sm:text-6xl">
              Recipes worth
              <span className="italic text-herb"> passing around</span>.
            </h1>
            <p className="mt-4 max-w-md text-ink-soft">
              A quiet place for home cooks to write down the dishes they love and
              find the next one worth making.
            </p>
            <div className="mt-6 max-w-md">
              <SearchBar value={search} onChange={setSearch} />
            </div>
          </div>
          <Carousel images={HERO_IMAGES} />
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl">
            {search ? "Search results" : "Latest recipes"}
          </h2>
          {!loading && !error && (
            <span className="text-sm text-stone">{recipes.length} recipes</span>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Fetching recipes…" />
        ) : error ? (
          <p className="text-center text-rasp">{error}</p>
        ) : recipes.length === 0 ? (
          <p className="py-10 text-center text-ink-soft">
            No recipes found. Try a different search.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
