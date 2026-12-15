import { fetchTMDBJson } from "@/lib/tmdb";

function sendTMDBError(res, error) {
  if (error.name === "TMDBError") {
    const status = error.status === 404 ? 404 : 502;
    return res.status(status).json({ error: "TMDB request failed" });
  }

  console.error("TMDB search failed:", error);
  return res.status(500).json({ error: "Unable to search TMDB" });
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const query =
    typeof req.query.query === "string" ? req.query.query.trim() : "";
  const type = req.query.type || "multi";
  const page = Number(req.query.page || 1);

  if (!query || query.length > 100) {
    return res.status(400).json({ error: "A valid search query is required" });
  }

  if (!["multi", "movie", "tv", "person"].includes(type)) {
    return res.status(400).json({ error: "A valid media type is required" });
  }

  if (!Number.isInteger(page) || page < 1 || page > 500) {
    return res.status(400).json({ error: "A valid page is required" });
  }

  try {
    const data = await fetchTMDBJson(`/search/${type}`, {
      language: "en-US",
      query,
      page: String(page),
      include_adult: "false",
    });

    return res.status(200).json(data);
  } catch (error) {
    return sendTMDBError(res, error);
  }
}
