export async function fetchAuthMe() {
  const res = await fetch("/api/auth/me", { credentials: "include" });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`me ${res.status}`);
  return res.json();
}

export async function loginAdmin(username, password) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = new Error("login_failed");
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export async function logoutAdmin() {
  const res = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) throw new Error("logout failed");
}

export async function fetchAdminSummary() {
  const res = await fetch("/api/admin/summary", { credentials: "include" });
  if (!res.ok) {
    const err = new Error("summary");
    err.status = res.status;
    throw err;
  }
  return res.json();
}
