import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-ink-soft">
      <Loader2 size={30} className="animate-spin text-herb" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
