import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  createAdminDestination,
  deleteAdminDestination,
  fetchAdminDestinations,
  updateAdminDestination,
} from "../../api/admin.js";
import { ImageUploadField } from "../../components/admin/ImageUploadField.jsx";

const emptyForm = {
  slug: "",
  nameRu: "",
  shortText: "",
  coverImageUrl: "",
};

export function AdminDestinationsCrud() {
  const qc = useQueryClient();
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["admin", "destinations"],
    queryFn: fetchAdminDestinations,
  });

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "destinations"] });
    qc.invalidateQueries({ queryKey: ["destinations"] });
    qc.invalidateQueries({ queryKey: ["tours"] });
    qc.invalidateQueries({ queryKey: ["admin", "tours"] });
    qc.invalidateQueries({ queryKey: ["admin", "summary"] });
    qc.invalidateQueries({ queryKey: ["meta", "updated"] });
  };

  const createMut = useMutation({
    mutationFn: () => createAdminDestination({ ...form, coverImageUrl: form.coverImageUrl || null }),
    onSuccess: () => {
      setForm(emptyForm);
      setFormError("");
      invalidate();
    },
    onError: (e) => {
      setFormError(
        e.status === 409 ? "Такой slug уже занят." : e.message || "Ошибка сохранения"
      );
    },
  });

  const updateMut = useMutation({
    mutationFn: () =>
      updateAdminDestination(editingId, {
        ...form,
        coverImageUrl: form.coverImageUrl || null,
      }),
    onSuccess: () => {
      setEditingId(null);
      setForm(emptyForm);
      setFormError("");
      invalidate();
    },
    onError: (e) => {
      setFormError(
        e.status === 409 ? "Такой slug уже занят." : e.message || "Ошибка сохранения"
      );
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteAdminDestination(id),
    onSuccess: () => {
      if (editingId) {
        setEditingId(null);
        setForm(emptyForm);
      }
      invalidate();
    },
  });

  function startEdit(row) {
    setEditingId(row.id);
    setForm({
      slug: row.slug,
      nameRu: row.nameRu,
      shortText: row.shortText,
      coverImageUrl: row.coverImageUrl || "",
    });
    setFormError("");
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  }

  function submit(e) {
    e.preventDefault();
    setFormError("");
    if (editingId) updateMut.mutate();
    else createMut.mutate();
  }

  const busy = createMut.isPending || updateMut.isPending;

  return (
    <section className="admin-section admin-crud">
      <p className="admin-muted">
        Создание, редактирование и удаление видов туров. Фото сохраняются на
        сервере в папке <code className="admin-code">uploads</code>. Туры могут
        быть привязаны к виду тура или остаться без привязки.
      </p>

      <form className="admin-crud-form" onSubmit={submit}>
        <div className="admin-crud-form__grid">
          <label>
            Slug (латиница, уникальный)
            <input
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              required
              disabled={busy}
              placeholder="issyk-kul"
            />
          </label>
          <label className="admin-crud-form__span2">
            Название
            <input
              value={form.nameRu}
              onChange={(e) => setForm((f) => ({ ...f, nameRu: e.target.value }))}
              required
              disabled={busy}
            />
          </label>
          <label className="admin-crud-form__full">
            Краткое описание
            <textarea
              value={form.shortText}
              onChange={(e) =>
                setForm((f) => ({ ...f, shortText: e.target.value }))
              }
              required
              disabled={busy}
              rows={3}
            />
          </label>
          <ImageUploadField
            label="Обложка вида тура"
            hint="Загрузите файл или укажите внешнюю ссылку. В БД хранится путь вида /uploads/…"
            value={form.coverImageUrl}
            onChange={(url) => setForm((f) => ({ ...f, coverImageUrl: url }))}
            disabled={busy}
          />
        </div>
        {formError ? <p className="admin-form__error">{formError}</p> : null}
        <div className="admin-crud-toolbar">
          <button type="submit" className="btn" disabled={busy}>
            {editingId ? "Сохранить изменения" : "Добавить вид тура"}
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

      {isLoading && <p className="admin-muted">Загрузка…</p>}
      {isError && (
        <p className="admin-form__error">Не удалось загрузить виды туров.</p>
      )}
      {!isLoading && !isError && (
        <div className="admin-table-wrap admin-table-wrap--mt">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Slug</th>
                <th>Название</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.id}>
                  <td>
                    <code className="admin-code">{d.slug}</code>
                  </td>
                  <td>{d.nameRu}</td>
                  <td className="admin-table__actions">
                    <button
                      type="button"
                      className="admin-inline-btn"
                      onClick={() => startEdit(d)}
                      disabled={busy || deleteMut.isPending}
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      className="admin-inline-btn admin-inline-btn--danger"
                      disabled={busy || deleteMut.isPending}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Удалить вид тура «${d.nameRu}»? Туры останутся, связь обнулится.`
                          )
                        ) {
                          deleteMut.mutate(d.id);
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
