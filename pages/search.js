import Meta from "@/components/Meta";
import MediaCard from "@/components/MediaCard";
import { EmptyState, LoadingGrid } from "@/components/ContentStates";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const tabs = [
  { value: "multi", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "tv", label: "TV Shows" },
  { value: "person", label: "People" },
];

function isValidQuery(query) {
  return query.length > 0 && !/^(https?:\/\/|www\.)/i.test(query);
}

export default function Search({ initialQuery, initialType, initialPage }) {
  const router = useRouter();
  const [draft, setDraft] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);
  const [page, setPage] = useState(initialPage);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialQuery));
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!query) return undefined;

    const controller = new AbortController();
    let active = true;

    async function fetchResults() {
      setLoading(true);
      setError(false);

      try {
        const params = new URLSearchParams({
          query,
          type,
          page: String(page),
        });
        const response = await fetch(`/api/search?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Search request failed with status ${response.status}`);
        }

        const nextData = await response.json();
        if (active) setData(nextData);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError" && active) {
          setError(true);
          setData(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchResults();
    return () => {
      active = false;
      controller.abort();
    };
  }, [query, type, page]);

  const updateUrl = (nextQuery, nextType, nextPage) => {
    const params = {};
    if (nextQuery) params.q = nextQuery;
    if (nextType !== "multi") params.type = nextType;
    if (nextPage > 1) params.page = String(nextPage);

    router.replace({ pathname: "/search", query: params }, undefined, {
      shallow: true,
    });
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const nextQuery = draft.trim();
    if (!isValidQuery(nextQuery)) return;

    setQuery(nextQuery);
    setPage(1);
    updateUrl(nextQuery, type, 1);
  };

  const changeType = (nextType) => {
    setType(nextType);
    setPage(1);
    updateUrl(query, nextType, 1);
  };

  const changePage = (nextPage) => {
    setPage(nextPage);
    updateUrl(query, type, nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validQuery = isValidQuery(draft);
  const results = data?.results || [];

  return (
    <>
      <Meta title="Search" />
      <main className="min-h-[70vh] bg-black px-4 py-12 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold sm:text-4xl">
              Find Something to Watch
            </h1>
            <p className="mt-3 text-gray-400">
              Search movies, TV shows, and people.
            </p>
            <form onSubmit={submitSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                aria-label="Search"
                aria-invalid={!validQuery}
                placeholder="Try John Wick"
                className="min-w-0 flex-1 rounded-lg border border-gray-600 bg-slate-800 px-4 py-3 text-gray-100 placeholder:text-gray-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={!validQuery}
                className="rounded-lg bg-primary px-8 py-3 font-semibold transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Search
              </button>
            </form>
            {!validQuery && draft && (
              <p role="alert" className="mt-3 text-red-400">
                Enter a search term without a URL.
              </p>
            )}
          </div>

          {query && (
            <div className="mt-10 flex flex-wrap justify-center gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => changeType(tab.value)}
                  aria-pressed={type === tab.value}
                  className={`rounded-full px-5 py-2 font-semibold transition-colors ${
                    type === tab.value
                      ? "bg-primary text-white"
                      : "bg-secondary text-gray-300 hover:bg-gray-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          <div className="mt-10" aria-live="polite">
            {loading ? (
              <LoadingGrid />
            ) : error ? (
              <EmptyState
                title="Search unavailable"
                description="We could not complete your search. Please try again."
              />
            ) : query && results.length === 0 ? (
              <EmptyState
                title="No results found"
                description={`We could not find anything matching "${query}". Try a broader search.`}
              />
            ) : !query ? (
              <EmptyState
                title="Start your search"
                description="Search for a title or person to discover something new."
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {results.map((item) => (
                  <MediaCard
                    key={`${item.media_type || type}-${item.id}`}
                    item={item}
                    mediaType={item.media_type || (type === "multi" ? undefined : type)}
                  />
                ))}
              </div>
            )}
          </div>

          {data && data.total_pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => changePage(page - 1)}
                disabled={page <= 1}
                className="rounded-lg bg-secondary px-5 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-gray-300">
                Page {page} of {Math.min(data.total_pages, 500)}
              </span>
              <button
                type="button"
                onClick={() => changePage(page + 1)}
                disabled={page >= Math.min(data.total_pages, 500)}
                className="rounded-lg bg-secondary px-5 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export async function getServerSideProps({ query }) {
  const initialQuery =
    typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const initialType = ["multi", "movie", "tv", "person"].includes(query.type)
    ? query.type
    : "multi";
  const parsedPage = Number(query.page || 1);
  const initialPage =
    Number.isInteger(parsedPage) && parsedPage > 0 && parsedPage <= 500
      ? parsedPage
      : 1;

  return {
    props: { initialQuery, initialType, initialPage },
  };
}
