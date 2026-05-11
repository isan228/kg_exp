import { useState } from "react";
import { uploadAdminImage } from "../../api/admin.js";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";

export function ImageUploadField({
  label,
  value,
  onChange,
  disabled,
  hint,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function onPick(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const data = await uploadAdminImage(file);
      if (data?.url) onChange(data.url);
    } catch (err) {
      if (err.body?.error === "file_too_large") {
        setError("Файл слишком большой (макс. 6 МБ).");
      } else if (err.body?.error === "invalid_type") {
        setError("Допустимы только изображения (JPEG, PNG, WebP, GIF, AVIF).");
      } else {
        setError("Не удалось загрузить файл.");
      }
    } finally {
      setUploading(false);
    }
  }

  const busy = disabled || uploading;
  const previewSrc = value?.trim() ? value.trim() : null;

  return (
    <div className={`admin-crud-form__full admin-image-field`}>
      <span className="admin-image-field__label">{label}</span>
      {hint ? <p className="admin-image-field__hint admin-muted">{hint}</p> : null}
      <div className="admin-image-field__row">
        <input
          type="file"
          accept={ACCEPT}
          onChange={onPick}
          disabled={busy}
          className="admin-image-field__file"
        />
        {uploading ? (
          <span className="admin-image-field__status">Загрузка…</span>
        ) : null}
      </div>
      <label className="admin-image-field__url-label">
        Ссылка (подставится после загрузки или вставьте вручную)
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={busy}
          placeholder="/uploads/… или https://…"
        />
      </label>
      {previewSrc ? (
        <div className="admin-image-field__preview">
          <img src={previewSrc} alt="" />
        </div>
      ) : null}
      {error ? <p className="admin-form__error">{error}</p> : null}
    </div>
  );
}
