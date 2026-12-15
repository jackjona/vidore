import { fetchTMDBJson } from "@/lib/tmdb";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { id, seasonNumber } = req.query;

  if (
    typeof id !== "string" ||
    !/^\d+$/.test(id) ||
    typeof seasonNumber !== "string" ||
    !/^\d+$/.test(seasonNumber)
  ) {
    return res
      .status(400)
      .json({ error: "Valid TV and season IDs are required" });
  }

  try {
    const data = await fetchTMDBJson(`/tv/${id}/season/${seasonNumber}`);
    return res.status(200).json(data);
  } catch (error) {
    if (error.name === "TMDBError") {
      const status = error.status === 404 ? 404 : 502;
      return res.status(status).json({ error: "TMDB request failed" });
    }

    console.error("TMDB season request failed:", error);
    return res.status(500).json({ error: "Unable to load season" });
  }
}
