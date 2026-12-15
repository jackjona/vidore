import Meta from "@/components/Meta";
import Link from "next/link";
import { useEffect, useState } from "react";

function Search() {
  const [inputValue, setInputValue] = useState("");
  const [validQuery, setValidQuery] = useState(true);
  const [isLoading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [requestError, setRequestError] = useState(false);

  const isValidQuery = (query) =>
    query.length > 0 && !/^(https?:\/\/|www\.)/i.test(query);

  useEffect(() => {
    const query = inputValue.trim();

    if (!isValidQuery(query)) {
      return undefined;
    }

    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(async () => {
      setLoading(true);
      setRequestError(false);

      try {
        const response = await fetch(
          `/api/search?query=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`Search request failed with status ${response.status}`);
        }

        setData(await response.json());
      } catch (error) {
        if (error.name !== "AbortError") {
          setRequestError(true);
          setData(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [inputValue]);

  const onSubmit = (e) => {
    e.preventDefault();
    const query = inputValue.trim();

    setValidQuery(isValidQuery(query));
  };

  return (
    <>
      <Meta />
      <div
        className={`text-white flex flex-col items-center ${
          inputValue === "" && data === null ? "h-[80vh]" : "h-full mt-20"
        }`}
      >
        <form onSubmit={onSubmit} className="w-full max-w-2xl px-6">
          <div className="flex flex-col items-center text-center">
            <h1 className="mb-3 text-2xl font-bold sm:text-4xl">
              Find Something to Watch
            </h1>
            <p className="mb-8 text-gray-400">
              Search for movies, TV shows, and people.
            </p>
            <div className="flex w-full flex-col gap-3 sm:flex-row">
              <input
                type="text"
                name="search"
                aria-label="Search"
                aria-invalid={!validQuery}
                aria-describedby="search-status"
                placeholder="Try John Wick"
                className="min-w-0 flex-1 rounded-lg border border-gray-600 bg-slate-800 px-4 py-3 text-gray-100 placeholder:text-gray-500 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                value={inputValue}
                onChange={(e) => {
                  const value = e.target.value;
                  setInputValue(value);
                  setValidQuery(isValidQuery(value));

                  if (!isValidQuery(value.trim())) {
                    setData(null);
                    setRequestError(false);
                    setLoading(false);
                  }
                }}
                required
              />
              <button
                type="submit"
                className="rounded-lg bg-primary px-8 py-3 font-semibold shadow-lg shadow-primary/20 transition-colors hover:bg-sky-500"
              >
                Search
              </button>
            </div>
            <div id="search-status" className="mt-3 min-h-8" aria-live="polite">
              {!validQuery && (
                <p role="alert" className="text-red-400">
                  Invalid Query. Please only search using words.
                </p>
              )}
              {requestError && (
                <p role="alert" className="text-red-400">
                  Search is temporarily unavailable. Please try again.
                </p>
              )}
            </div>
          </div>
        </form>

        <div className="mb-20 flex flex-wrap justify-center" aria-live="polite">
          {isLoading ? (
            <p className="m-10 h-[56vh] font-bold text-2xl">Searching...</p>
          ) : data != null && data.results.length != 0 ? (
            data.results.map((result) => (
              <div
                key={result.id}
                className="mx-1 mt-16 w-[185px] overflow-hidden rounded-lg bg-secondary pb-4 transition-all duration-300 ease-in-out hover:scale-[1.01] sm:mx-3"
              >
                <Link href={`/${result.media_type}/${result.id}`}>
                  <img
                    className="z-0 rounded drop-shadow-sm w-[185px] h-[278px] hover:opacity-70 transition-all duration-500 ease-in-out"
                    src={
                      result.profile_path || result.poster_path
                        ? `https://image.tmdb.org/t/p/w500${
                            result.profile_path
                              ? result.profile_path
                              : result.poster_path
                          }`
                        : "/placeholder.png"
                    }
                    alt={
                      result.name ||
                      result.title ||
                      result.original_name ||
                      result.original_title ||
                      "Search result"
                    }
                    loading="lazy"
                    width="185px"
                    height="278px"
                  />

                  <div className="px-3 pt-3">
                    <p className="text-xl font-bold break-words">
                      {result.name ||
                        result.title ||
                        result.original_name ||
                        result.original_title}
                    </p>
                    <p className="text-sm text-gray-400 font-normal italic pt-1">
                      {result.character}
                    </p>
                  </div>
                </Link>
              </div>
            ))
          ) : requestError || !validQuery ? null : (
            <p
              className={`${
                !inputValue && "hidden"
              } m-10 h-[56vh] font-bold text-2xl`}
            >
              No Results Found
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default Search;
