export function validateAdminCredentials(username, password) {
  const u = process.env.ADMIN_USER || "admin";
  const p = process.env.ADMIN_PASSWORD || "admin123";
  return username === u && password === p;
}

export function requireAdminSession(req, res, next) {
  if (!req.session?.adminUser) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }
  next();
}
