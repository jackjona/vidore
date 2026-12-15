import Meta from "@/components/Meta";
import MediaCard from "@/components/MediaCard";
import { EmptyState } from "@/components/ContentStates";
import { useWatchlist } from "@/lib/watchlist";
import Link from "next/link";

export default function WatchlistPage() {
  const { watchlist, toggleItem } = useWatchlist();

  return (
    <>
      <Meta title="Watchlist" />
      <main className="min-h-[70vh] bg-black px-4 py-12 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">My Watchlist</h1>
              <p className="mt-3 text-gray-400">
                Movies and TV shows saved on this device.
              </p>
            </div>
            {watchlist.length > 0 && (
              <span className="text-sm text-gray-400">
                {watchlist.length} {watchlist.length === 1 ? "title" : "titles"}
              </span>
            )}
          </div>

          {watchlist.length === 0 ? (
            <EmptyState
              title="Your watchlist is empty"
              description="Save titles from movie and TV pages to find them here later."
              action={
                <Link
                  href="/discover"
                  className="mt-6 rounded-lg bg-primary px-6 py-3 font-semibold transition-colors hover:bg-sky-500"
                >
                  Discover titles
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {watchlist.map((item) => (
                <div key={`${item.mediaType}-${item.id}`} className="relative">
                  <MediaCard item={item} mediaType={item.mediaType} />
                  <button
                    type="button"
                    onClick={() => toggleItem(item)}
                    aria-label={`Remove ${item.title} from watchlist`}
                    className="absolute right-2 top-2 rounded-full bg-black/80 px-3 py-1 text-sm font-semibold text-white transition-colors hover:bg-red-600"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
