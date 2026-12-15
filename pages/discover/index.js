import Meta from "@/components/Meta";
import MediaCard from "@/components/MediaCard";
import { EmptyState, LoadingGrid } from "@/components/ContentStates";
import { fetchTMDBJson } from "@/lib/tmdb";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

const sortOptions = {
  movie: [
    { value: "popularity.desc", label: "Most popular" },
    { value: "popularity.asc", label: "Least popular" },
    { value: "vote_average.desc", label: "Highest rated" },
    { value: "vote_average.asc", label: "Lowest rated" },
    { value: "primary_release_date.desc", label: "Newest" },
    { value: "primary_release_date.asc", label: "Oldest" },
  ],
  tv: [
    { value: "popularity.desc", label: "Most popular" },
    { value: "popularity.asc", label: "Least popular" },
    { value: "vote_average.desc", label: "Highest rated" },
    { value: "vote_average.asc", label: "Lowest rated" },
    { value: "first_air_date.desc", label: "Newest" },
    { value: "first_air_date.asc", label: "Oldest" },
  ],
};

function buildParams(filters) {
  const params = {
    language: "en-US",
    page: String(filters.page),
    sort_by: filters.sortBy,
    include_adult: "false",
    "vote_average.gte": String(filters.minRating),
  };

  if (filters.genre) params.with_genres = filters.genre;
  if (filters.year) {
    params[
      filters.type === "movie" ? "primary_release_year" : "first_air_date_year"
    ] = filters.year;
  }

  return params;
}

export default function Discover({
  initialFilters,
  initialData,
  initialGenres,
  initialKey,
  initialError,
}) {
  const router = useRouter();
  const [filters, setFilters] = useState(initialFilters);
  const [data, setData] = useState(initialData);
  const [genres, setGenres] = useState(initialGenres);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const currentKey = JSON.stringify(filters);

  useEffect(() => {
    if (currentKey === initialKey) return undefined;

    const controller = new AbortController();
    let active = true;

    async function fetchResults() {
      setLoading(true);
      setError(false);

      try {
        const params = new URLSearchParams({
          type: filters.type,
          page: String(filters.page),
          sortBy: filters.sortBy,
          minRating: String(filters.minRating),
        });
        if (filters.genre) params.set("genre", filters.genre);
        if (filters.year) params.set("year", filters.year);

        const response = await fetch(`/api/discover?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(
            `Discovery request failed with status ${response.status}`,
          );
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
  }, [currentKey, filters, initialKey]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchGenres() {
      try {
        const response = await fetch(`/api/genres?type=${filters.type}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(
            `Genre request failed with status ${response.status}`,
          );
        }

        const nextGenres = await response.json();
        if (active) setGenres(nextGenres);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError" && active) {
          setGenres([]);
        }
      }
    }

    fetchGenres();
    return () => {
      active = false;
      controller.abort();
    };
  }, [filters.type]);

  const updateFilters = (updates) => {
    const isTypeChange = updates.type && updates.type !== filters.type;
    const nextFilters = {
      ...filters,
      ...updates,
      sortBy: isTypeChange ? "popularity.desc" : filters.sortBy,
      genre: isTypeChange ? "" : updates.genre ?? filters.genre,
      page: 1,
    };
    setFilters(nextFilters);

    const query = {};
    if (nextFilters.type !== "movie") query.type = nextFilters.type;
    if (nextFilters.genre) query.genre = nextFilters.genre;
    if (nextFilters.year) query.year = nextFilters.year;
    if (nextFilters.sortBy !== "popularity.desc") {
      query.sort = nextFilters.sortBy;
    }
    if (nextFilters.minRating > 0) {
      query.rating = String(nextFilters.minRating);
    }

    router.replace({ pathname: "/discover", query }, undefined, {
      shallow: true,
    });
  };

  const resetFilters = () => {
    setFilters({
      type: "movie",
      page: 1,
      sortBy: "popularity.desc",
      genre: "",
      year: "",
      minRating: 0,
    });
    router.replace({ pathname: "/discover" }, undefined, { shallow: true });
  };

  const changePage = (page) => {
    setFilters((current) => ({ ...current, page }));
    const query = {
      type: filters.type,
      page: String(page),
    };
    if (filters.genre) query.genre = filters.genre;
    if (filters.year) query.year = filters.year;
    if (filters.sortBy !== "popularity.desc") query.sort = filters.sortBy;
    if (filters.minRating > 0) query.rating = String(filters.minRating);

    router.replace({ pathname: "/discover", query }, undefined, {
      shallow: true,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const results = data?.results || [];
  const currentYear = new Date().getFullYear();
  const activeFilterCount =
    Number(filters.type !== "movie") +
    Number(Boolean(filters.genre)) +
    Number(Boolean(filters.year)) +
    Number(filters.minRating > 0) +
    Number(filters.sortBy !== "popularity.desc");

  return (
    <>
      <Meta title="Discover" />
      <main className="min-h-[70vh] bg-black px-4 py-12 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold sm:text-4xl">Discover</h1>
            <p className="mt-3 text-gray-400">
              Find movies and TV shows by genre, year, rating, and popularity.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-secondary to-slate-950 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-5">
              <div>
                <h2 className="font-semibold text-white">Refine results</h2>
                <p className="mt-0.5 text-xs text-gray-400">
                  {activeFilterCount
                    ? `${activeFilterCount} active ${
                        activeFilterCount === 1 ? "filter" : "filters"
                      }`
                    : "Showing all titles"}
                </p>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                disabled={activeFilterCount === 0}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:text-gray-600 disabled:hover:bg-transparent"
              >
                Reset
              </button>
            </div>

            <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-12">
              <label className="block text-sm font-medium text-gray-300 lg:col-span-2">
                Type
                <select
                  value={filters.type}
                  onChange={(event) =>
                    updateFilters({ type: event.target.value })
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-gray-700 bg-slate-900 px-3 text-sm text-white outline-none transition-colors hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/30"
                >
                  <option value="movie">Movies</option>
                  <option value="tv">TV Shows</option>
                </select>
              </label>

              <label className="block text-sm font-medium text-gray-300 sm:col-span-2 lg:col-span-3">
                Genre
                <select
                  value={filters.genre}
                  onChange={(event) =>
                    updateFilters({ genre: event.target.value })
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-gray-700 bg-slate-900 px-3 text-sm text-white outline-none transition-colors hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/30"
                >
                  <option value="">All genres</option>
                  {genres.map((genre) => (
                    <option key={genre.id} value={String(genre.id)}>
                      {genre.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-gray-300 lg:col-span-2">
                Year
                <input
                  type="number"
                  min="1900"
                  max={currentYear}
                  value={filters.year}
                  onChange={(event) =>
                    updateFilters({ year: event.target.value })
                  }
                  placeholder="Any year"
                  className="mt-2 h-11 w-full rounded-lg border border-gray-700 bg-slate-900 px-3 text-sm text-white outline-none transition-colors placeholder:text-gray-500 hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/30"
                />
              </label>

              <label className="block text-sm font-medium text-gray-300 lg:col-span-2">
                Minimum rating
                <select
                  value={filters.minRating}
                  onChange={(event) =>
                    updateFilters({ minRating: Number(event.target.value) })
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-gray-700 bg-slate-900 px-3 text-sm text-white outline-none transition-colors hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/30"
                >
                  {[0, 5, 6, 7, 8, 9].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating === 0 ? "Any rating" : `${rating}+`}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-gray-300 sm:col-span-2 lg:col-span-3">
                Sort by
                <select
                  value={filters.sortBy}
                  onChange={(event) =>
                    updateFilters({ sortBy: event.target.value })
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-gray-700 bg-slate-900 px-3 text-sm text-white outline-none transition-colors hover:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/30"
                >
                  {sortOptions[filters.type].map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="mt-10" aria-live="polite">
            {loading ? (
              <LoadingGrid />
            ) : error ? (
              <EmptyState
                title="Discovery unavailable"
                description="We could not load these results. Adjust your filters or try again."
              />
            ) : results.length === 0 ? (
              <EmptyState
                title="No matching titles"
                description="Try lowering the minimum rating or choosing a broader genre."
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {results.map((item) => (
                  <MediaCard
                    key={item.id}
                    item={item}
                    mediaType={filters.type}
                  />
                ))}
              </div>
            )}
          </div>

          {data?.total_pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => changePage(filters.page - 1)}
                disabled={filters.page <= 1}
                className="rounded-lg bg-secondary px-5 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-gray-300">
                Page {filters.page} of {Math.min(data.total_pages, 500)}
              </span>
              <button
                type="button"
                onClick={() => changePage(filters.page + 1)}
                disabled={filters.page >= Math.min(data.total_pages, 500)}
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
  const type = query.type === "tv" ? "tv" : "movie";
  const page = Number(query.page || 1);
  const sortBy = sortOptions[type].some((option) => option.value === query.sort)
    ? query.sort
    : "popularity.desc";
  const genre = /^\d+$/.test(query.genre || "") ? query.genre : "";
  const year = /^\d{4}$/.test(query.year || "") ? query.year : "";
  const minRating = Number(query.rating || 0);
  const filters = {
    type,
    page: Number.isInteger(page) && page > 0 && page <= 500 ? page : 1,
    sortBy,
    genre,
    year,
    minRating:
      Number.isFinite(minRating) && minRating >= 0 && minRating <= 10
        ? minRating
        : 0,
  };

  try {
    const [data, genres] = await Promise.all([
      fetchTMDBJson(`/discover/${type}`, buildParams(filters)),
      fetchTMDBJson(`/genre/${type}/list`, { language: "en-US" }),
    ]);

    return {
      props: {
        initialFilters: filters,
        initialData: data,
        initialGenres: genres.genres || [],
        initialKey: JSON.stringify(filters),
        initialError: false,
      },
    };
  } catch (error) {
    console.error("Unable to load discovery page:", error);
    return {
      props: {
        initialFilters: filters,
        initialData: null,
        initialGenres: [],
        initialKey: JSON.stringify(filters),
        initialError: true,
      },
    };
  }
}
