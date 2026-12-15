import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/about", label: "About" },
  { href: "/search", label: "Search" },
];

export default function Footer() {
  return (
    <footer className="relative z-10 mt-24 bg-secondary px-4 py-6 lg:px-6">
      <div className="mx-auto flex max-w-screen-xl flex-col items-center gap-4 sm:flex-row sm:justify-between">
        <Link
          href="/"
          className="flex items-center"
          aria-label="Go to the home page"
        >
          <img
            src="/logo.png"
            width="128"
            height="26"
            className="h-7 w-auto"
            alt=""
          />
        </Link>
        <nav aria-label="Footer navigation">
          <ul className="flex flex-row gap-3 sm:gap-6 font-medium">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="block rounded-sm py-2 text-white transition-colors hover:text-primary focus-visible:text-primary"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
