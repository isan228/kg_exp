import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchAuthMe, logoutAdmin } from "../../api/auth.js";
import { AdminDashboard } from "./AdminDashboard.jsx";
import { AdminLogin } from "./AdminLogin.jsx";

export function AdminPage() {
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchAuthMe,
    staleTime: 60_000,
  });

  async function handleLogout() {
    await logoutAdmin();
    await qc.invalidateQueries({ queryKey: ["auth", "me"] });
    await qc.removeQueries({ queryKey: ["admin"] });
  }

  return (
    <div className="admin-shell">
      <div className="admin-shell__inner">
        {me.isLoading ? (
          <p className="admin-muted admin-center">Проверка сессии…</p>
        ) : me.isError ? (
          <p className="admin-form__error admin-center">
            Не удалось связаться с сервером. Запущен ли API?
          </p>
        ) : me.data?.user ? (
          <AdminDashboard user={me.data.user} onLogout={handleLogout} />
        ) : (
          <AdminLogin
            onSuccess={() => qc.invalidateQueries({ queryKey: ["auth", "me"] })}
          />
        )}
      </div>
    </div>
  );
}
