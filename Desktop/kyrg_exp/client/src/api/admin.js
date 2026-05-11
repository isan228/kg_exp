async function adminJson(path, options = {}) {
  const { headers: optHeaders, ...rest } = options;
  const res = await fetch(path, {
    credentials: "include",
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(optHeaders || {}),
    },
  });
  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { raw: text };
    }
  }
  if (!res.ok) {
    const err = new Error(body?.error || body?.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

export function fetchAdminDestinations() {
  return adminJson("/api/admin/destinations");
}

export function createAdminDestination(data) {
  return adminJson("/api/admin/destinations", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminDestination(id, data) {
  return adminJson(`/api/admin/destinations/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminDestination(id) {
  return adminJson(`/api/admin/destinations/${id}`, { method: "DELETE" });
}

export function fetchAdminTours() {
  return adminJson("/api/admin/tours");
}

export function createAdminTour(data) {
  return adminJson("/api/admin/tours", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateAdminTour(id, data) {
  return adminJson(`/api/admin/tours/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteAdminTour(id) {
  return adminJson(`/api/admin/tours/${id}`, { method: "DELETE" });
}

export function fetchAdminHomeContent() {
  return adminJson("/api/admin/site/home");
}

export function updateAdminGreeting(body) {
  return adminJson("/api/admin/site/greeting", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function createAdminCarouselSlide(imageUrl, sortOrder) {
  return adminJson("/api/admin/site/carousel", {
    method: "POST",
    body: JSON.stringify({ imageUrl, sortOrder }),
  });
}

export function updateAdminCarouselSlide(id, body) {
  return adminJson(`/api/admin/site/carousel/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function deleteAdminCarouselSlide(id) {
  return adminJson(`/api/admin/site/carousel/${id}`, { method: "DELETE" });
}

export function reorderAdminCarouselSlides(orderedIds) {
  return adminJson("/api/admin/site/carousel/reorder", {
    method: "PUT",
    body: JSON.stringify({ orderedIds }),
  });
}

export async function uploadAdminImage(file) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", {
    method: "POST",
    credentials: "include",
    body: fd,
  });
  const text = await res.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = {};
    }
  }
  if (!res.ok) {
    const err = new Error(body?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}
