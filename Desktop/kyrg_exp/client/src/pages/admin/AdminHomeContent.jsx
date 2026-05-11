import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  createAdminCarouselSlide,
  deleteAdminCarouselSlide,
  fetchAdminHomeContent,
  reorderAdminCarouselSlides,
  updateAdminCarouselSlide,
  updateAdminGreeting,
} from "../../api/admin.js";
import { ImageUploadField } from "../../components/admin/ImageUploadField.jsx";

function invalidatePublicAndMeta(qc) {
  qc.invalidateQueries({ queryKey: ["admin", "home"] });
  qc.invalidateQueries({ queryKey: ["home-content"] });
  qc.invalidateQueries({ queryKey: ["meta", "updated"] });
  qc.invalidateQueries({ queryKey: ["admin", "summary"] });
}

export function AdminHomeContent() {
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["admin", "home"],
    queryFn: fetchAdminHomeContent,
  });

  const [kicker, setKicker] = useState("");
  const [title, setTitle] = useState("");
  const [signature, setSignature] = useState("");
  const [paragraphsText, setParagraphsText] = useState("");
  const [newSlideUrl, setNewSlideUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [formOk, setFormOk] = useState("");

  useEffect(() => {
    if (!q.data?.greeting) return;
    const { greeting, carouselSlides } = q.data;
    setKicker(greeting.kicker);
    setTitle(greeting.title);
    setSignature(greeting.signature);
    setParagraphsText(greeting.paragraphs.join("\n\n"));
    setFormError("");
    setFormOk("");
  }, [q.data]);

  const saveGreetingMut = useMutation({
    mutationFn: () => {
      const paragraphs = paragraphsText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      return updateAdminGreeting({
        kicker: kicker.trim(),
        title: title.trim(),
        signature: signature.trim(),
        paragraphs,
      });
    },
    onSuccess: () => {
      setFormOk("Текст главной сохранён.");
      setFormError("");
      invalidatePublicAndMeta(qc);
    },
    onError: (e) => {
      setFormOk("");
      setFormError(e.message || "Не удалось сохранить");
    },
  });

  const addSlideMut = useMutation({
    mutationFn: () => createAdminCarouselSlide(newSlideUrl.trim()),
    onSuccess: () => {
      setNewSlideUrl("");
      setFormOk("Слайд добавлен.");
      invalidatePublicAndMeta(qc);
    },
    onError: (e) => {
      setFormOk("");
      setFormError(e.message || "Не удалось добавить слайд");
    },
  });

  async function moveSlide(index, delta) {
    const slides = q.data?.carouselSlides ?? [];
    const j = index + delta;
    if (j < 0 || j >= slides.length) return;
    const next = [...slides];
    [next[index], next[j]] = [next[j], next[index]];
    try {
      await reorderAdminCarouselSlides(next.map((s) => s.id));
      invalidatePublicAndMeta(qc);
      setFormOk("Порядок слайдов обновлён.");
      setFormError("");
    } catch (e) {
      setFormOk("");
      setFormError(e.message || "Не удалось изменить порядок");
    }
  }

  if (q.isLoading) {
    return <p className="admin-muted">Загрузка контента главной…</p>;
  }

  if (q.isError) {
    const err = q.error;
    const migrate =
      err?.body?.error === "schema_migration_required" || err?.status === 503;
    return (
      <p className="admin-form__error">
        {migrate
          ? "Нужна миграция БД. В корне проекта выполните "
          : "Не удалось загрузить контент главной. Проверьте API и при необходимости выполните "}
        <code>npm run db:init</code>
        {migrate && err?.body?.message ? ` (${err.body.message})` : "."}
      </p>
    );
  }

  const slides = q.data?.carouselSlides ?? [];

  return (
    <section className="admin-section admin-crud admin-home-content">
      <h2 className="admin-home-content__h2">Текст и карусель на главной</h2>
      <p className="admin-muted">
        Эти данные хранятся в PostgreSQL и отображаются на главной странице сайта.
      </p>

      {formError ? <p className="admin-form__error">{formError}</p> : null}
      {formOk ? <p className="admin-muted">{formOk}</p> : null}

      <form
        className="admin-crud-form"
        onSubmit={(e) => {
          e.preventDefault();
          saveGreetingMut.mutate();
        }}
      >
        <label className="admin-crud-form__full">
          Подзаголовок (kicker)
          <input
            value={kicker}
            onChange={(e) => setKicker(e.target.value)}
            required
          />
        </label>
        <label className="admin-crud-form__full">
          Заголовок
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="admin-crud-form__full">
          Абзацы (разделяйте пустой строкой)
          <textarea
            value={paragraphsText}
            onChange={(e) => setParagraphsText(e.target.value)}
            rows={8}
            required
          />
        </label>
        <label className="admin-crud-form__full">
          Подпись
          <input
            value={signature}
            onChange={(e) => setSignature(e.target.value)}
            required
          />
        </label>
        <div className="admin-crud-toolbar">
          <button
            type="submit"
            className="btn"
            disabled={saveGreetingMut.isPending}
          >
            {saveGreetingMut.isPending ? "Сохранение…" : "Сохранить текст"}
          </button>
        </div>
      </form>

      <hr className="admin-home-content__hr" />

      <h3 className="admin-home-content__h3">Слайды карусели</h3>
      <p className="admin-muted">
        Порядок слева направо совпадает с показом на сайте. Минимум один слайд
        желателен; если в базе не останется ни одного, на главной подставятся
        картинки по умолчанию из кода.
      </p>

      <div className="admin-home-content__slides">
        {slides.map((slide, index) => (
          <SlideRow
            key={slide.id}
            slide={slide}
            index={index}
            total={slides.length}
            onMove={moveSlide}
            onSaved={() => {
              setFormOk("Слайд обновлён.");
              invalidatePublicAndMeta(qc);
            }}
            onDeleted={() => {
              setFormOk("Слайд удалён.");
              invalidatePublicAndMeta(qc);
            }}
            onError={(msg) => {
              setFormOk("");
              setFormError(msg);
            }}
          />
        ))}
      </div>

      <div className="admin-home-content__add">
        <h4 className="admin-home-content__h4">Новый слайд</h4>
        <ImageUploadField
          label="Изображение слайда"
          value={newSlideUrl}
          onChange={setNewSlideUrl}
          disabled={addSlideMut.isPending}
          hint="Загрузите файл или вставьте URL (в т.ч. /uploads/…)"
        />
        <button
          type="button"
          className="btn"
          disabled={addSlideMut.isPending || !newSlideUrl.trim()}
          onClick={() => addSlideMut.mutate()}
        >
          {addSlideMut.isPending ? "Добавление…" : "Добавить слайд"}
        </button>
      </div>
    </section>
  );
}

function SlideRow({
  slide,
  index,
  total,
  onMove,
  onSaved,
  onDeleted,
  onError,
}) {
  const [url, setUrl] = useState(slide.imageUrl);
  useEffect(() => {
    setUrl(slide.imageUrl);
  }, [slide.id, slide.imageUrl]);

  const saveMut = useMutation({
    mutationFn: () => updateAdminCarouselSlide(slide.id, { imageUrl: url.trim() }),
    onSuccess: onSaved,
    onError: (e) => onError(e.message || "Ошибка сохранения"),
  });

  const delMut = useMutation({
    mutationFn: () => deleteAdminCarouselSlide(slide.id),
    onSuccess: onDeleted,
    onError: (e) => onError(e.message || "Ошибка удаления"),
  });

  const dirty = url.trim() !== slide.imageUrl;

  return (
    <div className="admin-home-content__slide-row">
      <div className="admin-home-content__slide-order">
        <button
          type="button"
          className="btn btn--ghost"
          aria-label="Выше"
          disabled={index === 0}
          onClick={() => onMove(index, -1)}
        >
          ↑
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          aria-label="Ниже"
          disabled={index >= total - 1}
          onClick={() => onMove(index, 1)}
        >
          ↓
        </button>
      </div>
      <div className="admin-home-content__slide-body">
        <ImageUploadField
          label={`Слайд ${index + 1}`}
          value={url}
          onChange={setUrl}
          disabled={saveMut.isPending || delMut.isPending}
        />
        <div className="admin-crud-toolbar">
          <button
            type="button"
            className="btn"
            disabled={!dirty || saveMut.isPending}
            onClick={() => saveMut.mutate()}
          >
            {saveMut.isPending ? "Сохранение…" : "Сохранить URL"}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={delMut.isPending}
            onClick={() => {
              if (window.confirm("Удалить этот слайд?")) delMut.mutate();
            }}
          >
            Удалить
          </button>
        </div>
      </div>
    </div>
  );
}
