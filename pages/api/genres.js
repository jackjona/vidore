import { fetchTMDBJson } from "@/lib/tmdb";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const type = req.query.type;
  if (!["movie", "tv"].includes(type)) {
    return res.status(400).json({ error: "A valid media type is required" });
  }

  try {
    const data = await fetchTMDBJson(`/genre/${type}/list`, {
      language: "en-US",
    });
    return res.status(200).json(data.genres || []);
  } catch (error) {
    console.error("TMDB genres request failed:", error);
    return res.status(502).json({ error: "Unable to load genres" });
  }
}
