import Link from "next/link";
import { useEffect, useState } from "react";

const RatingScale = ({ score, label }) => (
  <div className="flex items-center gap-2">
    <span
      className="flex gap-1"
      aria-label={
        score == null ? "Not rated" : `${score} out of 5: ${label || "rated"}`
      }
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${
            score != null && index < score ? "bg-primary" : "bg-gray-600"
          }`}
        />
      ))}
    </span>
    <span className="text-sm font-medium text-gray-300">
      {label || "Not rated"}
    </span>
  </div>
);

const CommonSenseRatings = ({ title }) => {
  const [review, setReview] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(title));
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!title) {
      return;
    }

    const controller = new AbortController();

    fetch(`/api/common-sense/ratings/${encodeURIComponent(title)}`, {
      headers: { accept: "application/json" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 404) {
          return null;
        }
        if (!response.ok) {
          throw new Error(
            `Common Sense ratings request failed with status ${response.status}`,
          );
        }

        const payload = await response.json();
        return payload.data || null;
      })
      .then(setReview)
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Common Sense ratings request failed:", error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [title]);

  if (isLoading) {
    return (
      <section
        aria-label="Loading Common Sense ratings"
        className="mx-auto mt-12 max-w-5xl px-4 sm:px-6"
      >
        <div className="h-20 animate-pulse rounded-xl border border-white/10 bg-secondary" />
      </section>
    );
  }

  if (!review) {
    return null;
  }

  const ageLabel =
    review.ageRating.label ||
    (review.ageRating.age != null ? `Age ${review.ageRating.age}+` : null);

  return (
    <section
      aria-labelledby="common-sense-ratings-title"
      className="mx-auto mt-12 max-w-5xl px-4 text-white sm:px-6"
    >
      <div className="rounded-xl border border-white/10 bg-secondary p-4 shadow-lg shadow-black/10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="common-sense-ratings-title" className="text-lg font-bold">
              Parent Guide
            </h2>
            {review.summary && (
              <p className="mt-1 max-w-3xl text-sm leading-5 text-gray-400 line-clamp-2">
                {review.summary}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {ageLabel && (
              <span className="rounded-md border border-primary/40 bg-primary/10 px-2.5 py-1 text-sm font-bold text-primary">
                {ageLabel}
              </span>
            )}
            {review.editorialRating.score != null && (
              <span className="rounded-md border border-white/10 bg-black/20 px-2.5 py-1 text-sm font-semibold">
                {review.editorialRating.score}
                {review.editorialRating.outOf != null &&
                  `/${review.editorialRating.outOf}`}
              </span>
            )}
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls="common-sense-ratings-details"
              onClick={() => setIsExpanded((expanded) => !expanded)}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              {isExpanded ? "Hide details" : "Show details"}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className={`h-4 w-4 transition-transform ${
                  isExpanded ? "rotate-180" : ""
                }`}
              >
                <path d="M5.25 7.5 10 12.25l4.75-4.75" />
              </svg>
            </button>
          </div>
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
          Ratings and content guidance from
          <Link
            href="https://www.commonsensemedia.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-gray-300"
          >
            Common Sense Media
          </Link>
        </p>

        {isExpanded && (
          <div
            id="common-sense-ratings-details"
            className="mt-4 border-t border-white/10 pt-4"
          >
            {review.parentsNeedToKnow && (
              <div className="rounded-lg bg-black/20 p-4">
                <h3 className="font-semibold">Parents need to know</h3>
                <p className="mt-2 text-sm leading-6 text-gray-300">
                  {review.parentsNeedToKnow}
                </p>
              </div>
            )}

            {review.categories.length > 0 && (
              <div className="mt-4">
                <h3 className="text-lg font-bold">Content ratings</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {review.categories.map((category) => (
                    <article
                      key={category.name}
                      className="rounded-lg border border-white/10 bg-black/20 p-4"
                    >
                      <h4 className="font-semibold">{category.name}</h4>
                      <div className="mt-2">
                        <RatingScale
                          score={category.rating.score}
                          label={category.rating.label}
                        />
                      </div>
                      {category.explanation && (
                        <p className="mt-3 text-sm leading-6 text-gray-400">
                          {category.explanation}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            <Link
              href={review.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex text-sm font-semibold text-primary transition-colors hover:text-sky-400"
            >
              Read the full Common Sense Media review
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default CommonSenseRatings;
