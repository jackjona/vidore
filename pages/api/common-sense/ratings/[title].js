import { fetchCommonSenseReview } from "@/lib/common-sense";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const title =
    typeof req.query.title === "string" ? req.query.title.trim() : "";

  if (!title || title.length > 100) {
    return res.status(400).json({ error: "A valid title is required" });
  }

  try {
    const review = await fetchCommonSenseReview(title);

    if (!review) {
      return res.status(404).json({ error: "Common Sense review not found" });
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=86400, stale-while-revalidate=604800",
    );
    return res.status(200).json({ data: review });
  } catch (error) {
    console.error("Common Sense ratings proxy failed:", error);
    return res.status(502).json({ error: "Unable to load Common Sense ratings" });
  }
}
