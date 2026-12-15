const COMMON_SENSE_API_URL =
  process.env.COMMON_SENSE_RATINGS_API_URL ||
  "https://commonsense-ratings-api.cyyz.workers.dev";

export function createCommonSenseError(status, message) {
  const error = new Error(message);
  error.name = "CommonSenseError";
  error.status = status;
  return error;
}

function isReview(value) {
  return (
    value &&
    typeof value === "object" &&
    typeof value.title === "string" &&
    value.ageRating &&
    typeof value.ageRating === "object" &&
    value.editorialRating &&
    typeof value.editorialRating === "object" &&
    Array.isArray(value.categories)
  );
}

function normalizeTitle(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    cache: "force-cache",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw createCommonSenseError(
      response.status,
      `Common Sense ratings request failed with status ${response.status}`,
    );
  }

  return response.json();
}

export async function fetchCommonSenseReview(title) {
  if (typeof window !== "undefined") {
    throw createCommonSenseError(
      500,
      "Common Sense ratings are only available on the server",
    );
  }

  if (!title || typeof title !== "string") {
    throw createCommonSenseError(400, "A title is required");
  }

  const baseUrl = new URL(COMMON_SENSE_API_URL);
  const ratingUrl = new URL(
    `/ratings/${encodeURIComponent(title)}`,
    baseUrl,
  );
  const payload = await fetchJson(ratingUrl);

  if (payload) {
    if (!isReview(payload.data)) {
      throw createCommonSenseError(
        502,
        "Common Sense ratings returned an invalid response",
      );
    }

    return payload.data;
  }

  const searchUrl = new URL("/search", baseUrl);
  searchUrl.searchParams.set("q", title);
  const searchPayload = await fetchJson(searchUrl);
  const normalizedTitle = normalizeTitle(title);
  const match = searchPayload?.data?.find(
    (result) =>
      typeof result.title === "string" &&
      normalizeTitle(result.title) === normalizedTitle,
  );

  if (!match) {
    return null;
  }

  const reviewPath = new URL(match.url).pathname.match(
    /^\/(movie-reviews|tv-reviews)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/,
  );
  if (!reviewPath) {
    return null;
  }

  const reviewPayload = await fetchJson(
    new URL(`/reviews/${reviewPath[1]}/${reviewPath[2]}`, baseUrl),
  );
  if (!isReview(reviewPayload?.data)) {
    throw createCommonSenseError(
      502,
      "Common Sense ratings returned an invalid response",
    );
  }

  return reviewPayload.data;
}

