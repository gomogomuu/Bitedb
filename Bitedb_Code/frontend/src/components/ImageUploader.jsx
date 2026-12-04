import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { uploadImage } from "../services/recipeService";
import { imageUrl } from "../services/api";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

// Lets the user pick an image, uploads it, and reports the stored URL back
// via onUploaded(url). Shows a preview of the current/selected image.
export default function ImageUploader({ value, onUploaded }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Image must be 10 MB or smaller.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    setError("");
    try {
      const res = await uploadImage(file);
      onUploaded(res.data.image_url);
    } catch {
      setError("Upload failed, please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  const preview = imageUrl(value);

  return (
    <div className="space-y-2">
      <div
        onClick={() => inputRef.current?.click()}
        className="group flex aspect-16/10 w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-stone/40 bg-sage-tint/50 text-center transition hover:border-herb"
      >
        {preview ? (
          <img
            src={preview}
            alt="preview"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-ink-soft">
            {uploading ? (
              <Loader2 size={26} className="animate-spin text-herb" />
            ) : (
              <ImagePlus size={26} className="text-herb" />
            )}
            <span className="text-sm font-medium">
              {uploading ? "Uploading…" : "Add a recipe photo"}
            </span>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      {error && <p className="text-sm text-rasp">{error}</p>}
    </div>
  );
}
