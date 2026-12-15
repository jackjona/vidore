import Link from "next/link";
import { useState, useEffect } from "react";

const HomeHero = ({ data = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (data.length < 2 || isPaused) return undefined;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % data.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [data.length, isPaused]);

  if (data.length === 0) return null;

  return (
    <div
      id="hero"
      className="relative md:min-h-[80vh] mt-4 md:mt-8 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      {data.map((item, i) => {
        const isActive = i === currentIndex;
        const title = item.title || item.name || item.original_title || item.original_name || "Untitled";
        return (
          <div
            key={item.id}
            aria-hidden={!isActive}
            inert={!isActive}
            className={`${
              isActive
                ? "relative opacity-100 scale-100 z-10"
                : "absolute inset-0 opacity-0 scale-[1.02] pointer-events-none"
            } transition-all duration-1000 ease-in-out motion-reduce:transition-none`}
          >
            <div className="relative flex flex-col md:flex-row justify-center items-center min-h-[70vh] md:min-h-[80vh] text-center text-white md:text-left px-5 sm:px-8 md:px-12 py-10 md:py-12">
              {item.backdrop_path && (
                <img
                  className="absolute inset-0 w-full h-full object-cover opacity-50 blur-sm"
                  src={`https://image.tmdb.org/t/p/w1280/${item.backdrop_path}`}
                  alt=""
                  aria-hidden="true"
                />
              )}

              <Link
                href={`/${item.media_type}/${item.id}`}
                aria-label={`View ${title}`}
                className="relative z-10 shrink-0"
              >
                <img
                  className="block aspect-[2/3] w-40 rounded-lg bg-gray-800 object-cover object-center drop-shadow-2xl transition-transform duration-300 hover:scale-[1.02] md:w-72 lg:w-80"
                  src={item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : "/placeholder.png"}
                  alt={title}
                  loading="lazy"
                />
              </Link>

              <div className="relative z-10 md:ml-12 lg:ml-20 mt-8 md:mt-0 mx-2 md:pl-2 text-center md:text-left">
                <h1 className="max-w-full text-3xl md:text-5xl xl:text-6xl font-extrabold">
                  {title}
                </h1>

                <div className="flex flex-wrap justify-center md:justify-start items-center my-5 gap-y-2">
                  <div className="flex items-center font-normal">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M13.0621 1.65925L15.5435 6.67764C15.716 7.02667 16.0496 7.26852 16.4356 7.3244L21.9843 8.12919C22.9562 8.27027 23.344 9.46212 22.641 10.146L18.626 14.0522C18.3469 14.3239 18.2194 14.7155 18.2854 15.0989L19.2331 20.6147C19.3992 21.5807 18.3832 22.3173 17.514 21.8615L12.5514 19.2575C12.2063 19.0766 11.7937 19.0766 11.4486 19.2575L6.48598 21.8615C5.6168 22.3177 4.60078 21.5807 4.7669 20.6147L5.71455 15.0989C5.78064 14.7155 5.65306 14.3239 5.37404 14.0522L1.35905 10.146C0.655998 9.46166 1.04378 8.26982 2.01575 8.12919L7.56441 7.3244C7.95036 7.26852 8.28398 7.02667 8.45653 6.67764L10.9379 1.65925C11.372 0.780251 12.6276 0.780251 13.0621 1.65925Z"
                        fill="#ED8A19"
                      />
                    </svg>
                    <p className="pl-2 text-lg">
                      {Math.round(item.vote_average * 100) / 100}
                    </p>
                  </div>
                  <span className="bg-gray-400 w-[2px] h-5 mx-2"></span>
                  <p className="text-lg">
                    {item.vote_count}{" "}
                    {item.vote_count === 1 ? "Review" : "Reviews"}
                  </p>
                  <span className="bg-gray-400 w-[2px] h-5 mx-2"></span>
                  <p className="text-lg">
                    {item.first_air_date
                      ? item.first_air_date.split("-")[0]
                    : item.release_date?.split("-")[0]}
                  </p>
                </div>

                <p className="max-w-2xl md:max-w-xl text-base md:text-lg font-medium line-clamp-4">
                  {item.overview || "Discover more about this title."}
                </p>

                <Link
                  href={`/${item.media_type}/${item.id}`}
                  className="inline-flex mt-6 px-6 py-3 bg-primary rounded-lg hover:bg-sky-500 transition-colors font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        );
      })}

      <div
        role="group"
        aria-label="Featured slides"
        className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 gap-3 rounded-full bg-black/60 px-3 py-2"
      >
        {data.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            type="button"
            aria-label={`Show featured title ${i + 1}: ${
              data[i].title || data[i].name || data[i].original_title || "Untitled"
            }`}
            aria-current={i === currentIndex ? "true" : undefined}
            className={`h-3 w-3 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
              i === currentIndex
                ? "scale-125 bg-white"
                : "bg-gray-500 hover:bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HomeHero;
