const tones = {
  neutral: "text-ink-soft hover:text-ink hover:bg-sage-tint border-stone/40",
  danger: "text-rasp hover:text-rasp-deep hover:bg-rasp-tint border-rasp/30",
};

export default function IconButton({
  icon: Icon,
  label,
  tone = "neutral",
  className = "",
  ...props
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-cream/70 shadow-sm transition active:translate-y-px ${tones[tone]} ${className}`}
      {...props}
    >
      <Icon size={16} strokeWidth={2} />
    </button>
  );
}
