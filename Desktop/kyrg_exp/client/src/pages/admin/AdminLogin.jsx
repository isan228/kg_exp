import { useState } from "react";
import { loginAdmin } from "../../api/auth.js";

export function AdminLogin({ onSuccess }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginAdmin(username.trim(), password);
      onSuccess();
    } catch {
      setError("Неверный логин или пароль.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login">
      <h1 className="admin-login__title">Вход в админ-панель</h1>
      <p className="admin-login__hint">
        Доступ только для сотрудников. Сессия сохраняется в cookie.
      </p>
      <form className="admin-form" onSubmit={onSubmit}>
        <label>
          Логин
          <input
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label>
          Пароль
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="admin-form__error">{error}</p> : null}
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Вход…" : "Войти"}
        </button>
      </form>
    </div>
  );
}
