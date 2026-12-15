const TMDB_API_URL = "https://api.themoviedb.org/3";

export function createTMDBError(status, message) {
  const error = new Error(message);
  error.name = "TMDBError";
  error.status = status;
  return error;
}

export async function fetchTMDBJson(path, searchParams = {}) {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    throw new Error("TMDB_API_KEY is not configured");
  }

  const url = new URL(`${TMDB_API_URL}${path}`);
  url.searchParams.set("api_key", apiKey);

  for (const [key, value] of Object.entries(searchParams)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: { "content-type": "application/json" },
  });

  if (!response.ok) {
    throw createTMDBError(
      response.status,
      `TMDB request failed with status ${response.status}`,
    );
  }

  return response.json();
}
