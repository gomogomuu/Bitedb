import { Search } from "lucide-react";

export default function SearchBar({ value, onChange, placeholder = "Search recipes by name…" }) {
  return (
    <div className="relative w-full">
      <Search
        size={18}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-stone/40 bg-cream py-3 pl-11 pr-4 text-ink placeholder:text-stone outline-none transition focus:border-herb focus:ring-2 focus:ring-sage-tint"
      />
    </div>
  );
}
