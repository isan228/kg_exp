import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  createAdminTour,
  deleteAdminTour,
  fetchAdminDestinations,
  fetchAdminTours,
  updateAdminTour,
} from "../../api/admin.js";
import { ImageUploadField } from "../../components/admin/ImageUploadField.jsx";

const emptyTour = {
  slug: "",
  titleRu: "",
  descriptionRu: "",
  durationDays: 3,
  priceFrom: 0,
  currency: "USD",
  highlight: false,
  imageUrl: "",
  destinationId: "",
};

export function AdminToursCrud() {
  const qc = useQueryClient();
  const toursQ = useQuery({
    queryKey: ["admin", "tours"],
    queryFn: fetchAdminTours,
  });
  const destQ = useQuery({
    queryKey: ["admin", "destinations"],
    queryFn: fetchAdminDestinations,
  });

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTour);
  const [formError, setFormError] = useState("");

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "tours"] });
    qc.invalidateQueries({ queryKey: ["tours"] });
    qc.invalidateQueries({ queryKey: ["tour"] });
    qc.invalidateQueries({ queryKey: ["admin", "summary"] });
    qc.invalidateQueries({ queryKey: ["meta", "updated"] });
  };

  const createMut = useMutation({
    mutationFn: () =>
      createAdminTour({
        ...form,
        destinationId: form.destinationId === "" ? null : Number(form.destinationId),
        imageUrl: form.imageUrl || null,
      }),
    onSuccess: () => {
      setForm(emptyTour);
      setFormError("");
      invalidate();
    },
    onError: (e) => {
      if (e.status === 409) setFormError("Такой slug тура уже занят.");
      else if (e.body?.error === "invalid_destination")
        setFormError("Выберите существующий вид тура или оставьте пустым.");
      else setFormError(e.message || "Ошибка сохранения");
    },
  });

  const updateMut = useMutation({
    mutationFn: () =>
      updateAdminTour(editingId, {
        ...form,
        destinationId: form.destinationId === "" ? null : Number(form.destinationId),
        imageUrl: form.imageUrl || null,
      }),
    onSuccess: () => {
      setEditingId(null);
      setForm(emptyTour);
      setFormError("");
      invalidate();
    },
    onError: (e) => {
      if (e.status === 409) setFormError("Такой slug тура уже занят.");
      else if (e.body?.error === "invalid_destination")
        setFormError("Неверный вид тура.");
      else setFormError(e.message || "Ошибка сохранения");
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteAdminTour(id),
    onSuccess: () => {
      if (editingId) {
        setEditingId(null);
        setForm(emptyTour);
      }
      invalidate();
    },
  });

  function startEdit(t) {
    setEditingId(t.id);
    setForm({
      slug: t.slug,
      titleRu: t.titleRu,
      descriptionRu: t.descriptionRu,
      durationDays: t.durationDays,
      priceFrom: t.priceFrom,
      currency: t.currency || "USD",
      highlight: Boolean(t.highlight),
      imageUrl: t.imageUrl || "",
      destinationId: t.destinationId ?? "",
    });
    setFormError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyTour);
    setFormError("");
  }

  function submit(e) {
    e.preventDefault();
    setFormError("");
    if (editingId) updateMut.mutate();
    else createMut.mutate();
  }

  const busy = createMut.isPending || updateMut.isPending;
  const destinations = destQ.data ?? [];

  return (
    <section className="admin-section admin-crud">
      <p className="admin-muted">
        Полный CRUD туров. Slug — в URL сайта{" "}
        <code className="admin-code">/tours/slug</code>. Фото тура можно
        загрузить на сервер или указать ссылку.
      </p>

      <form className="admin-crud-form" onSubmit={submit}>
        <div className="admin-crud-form__grid">
          <label>
            Slug
            <input
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              required
              disabled={busy}
            />
          </label>
          <label>
            Вид тура
            <select
              value={form.destinationId === "" ? "" : String(form.destinationId)}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  destinationId: e.target.value,
                }))
              }
              disabled={busy || destQ.isLoading}
            >
              <option value="">— не выбрано —</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nameRu} ({d.slug})
                </option>
              ))}
            </select>
          </label>
          <label className="admin-crud-form__span2">
            Название
            <input
              value={form.titleRu}
              onChange={(e) =>
                setForm((f) => ({ ...f, titleRu: e.target.value }))
              }
              required
              disabled={busy}
            />
          </label>
          <label className="admin-crud-form__full">
            Описание
            <textarea
              value={form.descriptionRu}
              onChange={(e) =>
                setForm((f) => ({ ...f, descriptionRu: e.target.value }))
              }
              required
              disabled={busy}
              rows={4}
            />
          </label>
          <label>
            Дней
            <input
              type="number"
              min={1}
              value={form.durationDays}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  durationDays: Number(e.target.value),
                }))
              }
              required
              disabled={busy}
            />
          </label>
          <label>
            Цена от
            <input
              type="number"
              min={0}
              value={form.priceFrom}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  priceFrom: Number(e.target.value),
                }))
              }
              required
              disabled={busy}
            />
          </label>
          <label>
            Валюта
            <input
              value={form.currency}
              onChange={(e) =>
                setForm((f) => ({ ...f, currency: e.target.value }))
              }
              disabled={busy}
              maxLength={8}
            />
          </label>
          <label className="admin-crud-form__checkbox">
            <input
              type="checkbox"
              checked={form.highlight}
              onChange={(e) =>
                setForm((f) => ({ ...f, highlight: e.target.checked }))
              }
              disabled={busy}
            />
            Избранный тур
          </label>
          <ImageUploadField
            label="Фото тура"
            value={form.imageUrl}
            onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
            disabled={busy}
          />
        </div>
        {formError ? <p className="admin-form__error">{formError}</p> : null}
        <div className="admin-crud-toolbar">
          <button type="submit" className="btn" disabled={busy}>
            {editingId ? "Сохранить тур" : "Добавить тур"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={cancelEdit}
              disabled={busy}
            >
              Отмена
            </button>
          ) : null}
        </div>
      </form>

      {toursQ.isLoading && <p className="admin-muted">Загрузка туров…</p>}
      {toursQ.isError && (
        <p className="admin-form__error">Ошибка загрузки туров.</p>
      )}
      {toursQ.isSuccess && (
        <div className="admin-table-wrap admin-table-wrap--mt">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Вид тура</th>
                <th>Дни</th>
                <th>Цена</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {toursQ.data.map((t) => (
                <tr key={t.id}>
                  <td>
                    {t.titleRu}
                    {t.highlight ? (
                      <span className="admin-badge">★</span>
                    ) : null}
                  </td>
                  <td>{t.destinationName ?? "—"}</td>
                  <td>{t.durationDays}</td>
                  <td>
                    {t.priceFrom} {t.currency}
                  </td>
                  <td className="admin-table__actions">
                    <button
                      type="button"
                      className="admin-inline-btn"
                      onClick={() => startEdit(t)}
                      disabled={busy || deleteMut.isPending}
                    >
                      Изменить
                    </button>
                    <Link
                      to={`/tours/${t.slug}`}
                      className="admin-inline-btn admin-inline-link"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Сайт
                    </Link>
                    <button
                      type="button"
                      className="admin-inline-btn admin-inline-btn--danger"
                      disabled={busy || deleteMut.isPending}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Удалить тур «${t.titleRu}»? Это действие необратимо.`
                          )
                        ) {
                          deleteMut.mutate(t.id);
                        }
                      }}
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
