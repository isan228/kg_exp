async function getJson(path) {
  const res = await fetch(path);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export function fetchMetaUpdated() {
  return getJson("/api/meta/updated");
}

export function fetchDestinations() {
  return getJson("/api/destinations");
}

export function fetchDestinationWithTours(slug) {
  return getJson(`/api/destinations/${encodeURIComponent(slug)}`);
}

export function fetchTours() {
  return getJson("/api/tours");
}

export function fetchTourBySlug(slug) {
  return getJson(`/api/tours/${encodeURIComponent(slug)}`);
}

/** Публичный контент главной. При 503 (нет сида в БД) возвращает null — клиент подставляет promo.js. */
export async function fetchHomeContent() {
  const res = await fetch("/api/home-content");
  if (res.status === 503) return null;
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export function fetchNews(limit = 10) {
  const q = `?limit=${encodeURIComponent(String(limit))}`;
  return getJson(`/api/news${q}`);
}

export function fetchNewsBySlug(slug) {
  return getJson(`/api/news/${encodeURIComponent(slug)}`);
}
