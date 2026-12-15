import { fetchTMDBJson } from "@/lib/tmdb";

const sortOptions = {
  movie: [
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "primary_release_date.desc",
    "primary_release_date.asc",
  ],
  tv: [
    "popularity.desc",
    "popularity.asc",
    "vote_average.desc",
    "vote_average.asc",
    "first_air_date.desc",
    "first_air_date.asc",
  ],
};

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const type = req.query.type;
  const page = Number(req.query.page || 1);
  const sortBy = req.query.sortBy || "popularity.desc";
  const genre = req.query.genre;
  const year = req.query.year;
  const minRating = Number(req.query.minRating || 0);

  if (!["movie", "tv"].includes(type)) {
    return res.status(400).json({ error: "A valid media type is required" });
  }

  if (!Number.isInteger(page) || page < 1 || page > 500) {
    return res.status(400).json({ error: "A valid page is required" });
  }

  if (!sortOptions[type].includes(sortBy)) {
    return res.status(400).json({ error: "A valid sort option is required" });
  }

  if (genre && !/^\d+$/.test(genre)) {
    return res.status(400).json({ error: "A valid genre is required" });
  }

  if (year && !/^\d{4}$/.test(year)) {
    return res.status(400).json({ error: "A valid year is required" });
  }

  if (!Number.isFinite(minRating) || minRating < 0 || minRating > 10) {
    return res.status(400).json({ error: "A valid rating is required" });
  }

  const params = {
    language: "en-US",
    page: String(page),
    sort_by: sortBy,
    include_adult: "false",
    "vote_average.gte": String(minRating),
  };

  if (genre) params.with_genres = genre;
  if (year) {
    params[type === "movie" ? "primary_release_year" : "first_air_date_year"] =
      year;
  }

  try {
    const data = await fetchTMDBJson(`/discover/${type}`, params);
    return res.status(200).json(data);
  } catch (error) {
    console.error("TMDB discover request failed:", error);
    return res.status(502).json({ error: "Unable to load discovery results" });
  }
}
