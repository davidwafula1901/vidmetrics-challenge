const KEY = "cstats_recent_searches";
const MAX = 5;

export type RecentSearch = {
  url: string;
  title: string;
  thumbnail: string;
  customUrl?: string;
  searchedAt: number;
};

export function loadRecentSearches(): RecentSearch[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveRecentSearch(entry: Omit<RecentSearch, "searchedAt">): RecentSearch[] {
  const existing = loadRecentSearches().filter(s => s.url !== entry.url);
  const updated = [{ ...entry, searchedAt: Date.now() }, ...existing].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(updated));
  return updated;
}
