export const BOOKS_BASE_PATH = "/books";
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "https://qokwavhqqqzjbmyshhfo.supabase.co").replace(/\/$/, "");

export function booksPath(path = "") {
  const suffix = path ? `/${path.replace(/^\/+/, "")}` : "";
  return `${BOOKS_BASE_PATH}${suffix}`;
}

export function booksApiPath(path = "") {
  if (path === "trpc") return `${SUPABASE_URL}/functions/v1/books-api`;
  const suffix = path ? `/${path.replace(/^\/+/, "")}` : "";
  return `${BOOKS_BASE_PATH}/api${suffix}`;
}
