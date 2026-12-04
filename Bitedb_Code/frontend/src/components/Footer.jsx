import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone/30 py-8 text-center text-sm text-stone">
      <p className="inline-flex items-center gap-1.5">
        Made with <Heart size={14} className="text-rasp" fill="currentColor" /> and a
        little flour ·{" "}
        <span className="font-logo text-base text-rasp">BiteDB</span>
      </p>
    </footer>
  );
}
