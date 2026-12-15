import Link from "next/link";

function getTitle(item) {
  return (
    item.title ||
    item.name ||
    item.original_title ||
    item.original_name ||
    "Untitled"
  );
}

export default function MediaCard({ item, mediaType }) {
  const type = mediaType || item.media_type;
  const title = getTitle(item);
  const imagePath = item.poster_path || item.profile_path;
  const year =
    item.release_date?.slice(0, 4) || item.first_air_date?.slice(0, 4);

  return (
    <Link
      href={`/${type}/${item.id}`}
      className="group overflow-hidden rounded-lg bg-secondary transition-transform duration-300 hover:-translate-y-1 hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <img
        src={
          imagePath
            ? `https://image.tmdb.org/t/p/w500${imagePath}`
            : "/placeholder.png"
        }
        alt={title}
        loading="lazy"
        width="185"
        height="278"
        className="block aspect-[2/3] w-full bg-gray-800 object-cover object-center transition-opacity group-hover:opacity-80"
      />
      <div className="p-3">
        <h2 className="line-clamp-2 font-bold">{title}</h2>
        <p className="mt-1 text-sm text-gray-400">
          {year || item.character || (type === "person" ? "Person" : "—")}
        </p>
      </div>
    </Link>
  );
}
