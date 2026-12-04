const variants = {
  primary: "bg-ink text-paper hover:bg-ink/90 active:translate-y-px",
  accent: "bg-rasp text-cream hover:bg-rasp-deep active:translate-y-px",
  soft: "border border-stone/50 bg-transparent text-ink hover:bg-sage-tint",
  danger: "border border-rasp/40 text-rasp hover:bg-rasp-tint",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold tracking-wide shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
