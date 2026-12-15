import { fetchTMDBJson } from "@/lib/tmdb";

export default async function handler(req, res) {
  const ids = [
    213, // Netflix
    2739, // Disney+
    49, // HBO
    1024, // Amazon Prime Video
    2552, // Apple TV+
    453, // Hulu
    4330, // Paramount+
    3353, // Peacock
    318, // Starz
    67, // Showtime
    4353, // Discovery+
    3897, // TVing
  ];

  try {
    const networks = await Promise.all(
      ids.map((id) => fetchTMDBJson(`/network/${id}`)),
    );

    const results = networks.map((data) => ({
      id: data.id,
      name: data.name,
      logo: `https://image.tmdb.org/t/p/w500${data.logo_path}`,
    }));

    return res.status(200).json(results);
  } catch (error) {
    if (error.name === "TMDBError") {
      return res.status(502).json({ error: "TMDB request failed" });
    }

    console.error("TMDB networks request failed:", error);
    return res.status(500).json({ error: "Unable to load networks" });
  }
}
