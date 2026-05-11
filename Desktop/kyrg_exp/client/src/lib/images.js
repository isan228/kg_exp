const U = (id, params = "w=1200&q=80&auto=format&fit=crop") =>
  `https://images.unsplash.com/${id}?${params}`;

export const DEFAULT_HERO = U("photo-1464822759023-fed622ff2c3b");

export const TOUR_IMAGES = {
  "city-classic": U("photo-1551632811-561732d1e306"),
  "lake-ring": U("photo-1506905925346-21bda4d32df4"),
  "yurt-stay": U("photo-1469474968028-56623f02e42e"),
  sulaiman: U("photo-1504280390367-361c6d9f38f4"),
  "ridge-day": U("photo-1464822759023-fed622ff2c3b"),
  "yurt-evening": U("photo-1526304760382-3591de3a3855"),
  "golden-hour": U("photo-1470071459604-3b5ec3a7fe05"),
};

export const DESTINATION_COVERS = {
  bishkek: U("photo-1511593358241-7eea1f3c84e5"),
  "issyk-kul": U("photo-1501785888041-af3ef285b470"),
  "song-kul": U("photo-1469474968028-56623f02e42e"),
  osh: U("photo-1504280390367-361c6d9f38f4"),
  trekking: U("photo-1551632811-561732d1e306"),
  culture: U("photo-1506905925346-21bda4d32df4"),
  photo: U("photo-1519681393784-d120267936ba"),
};

export const HERO_MOSAIC = [
  U("photo-1464822759023-fed622ff2c3b"),
  U("photo-1439066615861-d1af74d74000"),
  U("photo-1469474968028-56623f02e42e"),
];

export function resolveTourImage(tour) {
  if (!tour) return DEFAULT_HERO;
  return tour.imageUrl || TOUR_IMAGES[tour.slug] || DEFAULT_HERO;
}

export function resolveDestinationCover(dest) {
  if (!dest) return DEFAULT_HERO;
  return dest.coverImageUrl || DESTINATION_COVERS[dest.slug] || DEFAULT_HERO;
}
