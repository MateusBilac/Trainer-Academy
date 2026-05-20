const MAX_POKEMON = 649;

function getFavoritesStorageKey(userId) {
  return `trainer_academy_favorites_v1_${userId}`;
}

function getFavorites(userId) {
  const key = getFavoritesStorageKey(userId);
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setFavorites(userId, favoriteIds) {
  const key = getFavoritesStorageKey(userId);
  const safe = Array.from(new Set(favoriteIds))
    .map((x) => Number(x))
    .filter((x) => !Number.isNaN(x) && x >= 1 && x <= MAX_POKEMON);
  localStorage.setItem(key, JSON.stringify(safe));
}

function isFavorite(userId, pokemonId) {
  const favorites = getFavorites(userId);
  return favorites.includes(Number(pokemonId));
}

function toggleFavorite(userId, pokemonId) {
  const id = Number(pokemonId);
  if (Number.isNaN(id) || id < 1 || id > MAX_POKEMON) return false;

  const favorites = getFavorites(userId);
  const exists = favorites.includes(id);

  const next = exists ? favorites.filter((x) => x !== id) : favorites.concat(id);
  setFavorites(userId, next);
  return !exists;
}

