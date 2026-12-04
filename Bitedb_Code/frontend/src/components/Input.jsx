const baseField =
  "w-full rounded-xl border border-stone/40 bg-cream px-4 py-2.5 text-ink placeholder:text-stone outline-none transition focus:border-herb focus:ring-2 focus:ring-sage-tint";

const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft";

export function Input({ label, error, className = "", ...props }) {
  return (
    <label className="block">
      {label && <span className={labelClass}>{label}</span>}
      <input className={`${baseField} ${className}`} {...props} />
      {error && <span className="mt-1 block text-sm text-rasp">{error}</span>}
    </label>
  );
}

export function Textarea({ label, error, className = "", rows = 4, ...props }) {
  return (
    <label className="block">
      {label && <span className={labelClass}>{label}</span>}
      <textarea rows={rows} className={`${baseField} ${className}`} {...props} />
      {error && <span className="mt-1 block text-sm text-rasp">{error}</span>}
    </label>
  );
}
