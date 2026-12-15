import { fetchTMDBJson } from "@/lib/tmdb";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = req.query.id;

  if (typeof id !== "string" || !/^\d+$/.test(id)) {
    return res.status(400).json({ error: "A valid network ID is required" });
  }

  try {
    const [network, shows] = await Promise.all([
      fetchTMDBJson(`/network/${id}`, { language: "en-US" }),
      fetchTMDBJson("/discover/tv", {
        with_networks: id,
        language: "en-US",
        sort_by: "popularity.desc",
      }),
    ]);

    return res.status(200).json({ network, shows: shows.results || [] });
  } catch (error) {
    if (error.name === "TMDBError") {
      const status = error.status === 404 ? 404 : 502;
      return res.status(status).json({ error: "TMDB request failed" });
    }

    console.error("TMDB network request failed:", error);
    return res.status(500).json({ error: "Unable to load network" });
  }
}
