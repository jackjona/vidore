import Link from "next/link";
import React from "react";
import { useRouter } from "next/router";

const links = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/about", label: "About" },
  { href: "/search", label: "Search" },
];

const Header = () => {
  const router = useRouter();

  return (
    <header className="sticky top-0 w-full z-50 bg-black/90 backdrop-blur-md shadow-md">
      <nav className="px-4 sm:px-6 lg:px-12 py-3 sm:py-4">
        <div className="flex flex-col gap-3 items-center sm:flex-row sm:justify-between max-w-screen-xl mx-auto">
          <Link
            href="/"
            className="flex items-center"
            aria-label="Click to go back home"
          >
            <img
              src="/logo.png"
              width="128"
              height="26"
              className="h-7 sm:h-8 w-auto"
              alt="Logo"
            />
          </Link>

          <ul className="flex w-full justify-between gap-2 text-xs sm:w-auto sm:justify-start sm:gap-6 md:gap-8 sm:text-base md:text-lg font-semibold text-white">
            {links.map((link) => {
              const isActive =
                link.href === "/"
                  ? router.pathname === "/"
                  : router.pathname.startsWith(link.href);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative group rounded-sm transition-colors duration-200 hover:text-primary focus-visible:outline-none focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-black ${
                      isActive ? "text-primary" : ""
                    }`}
                  >
                    <span
                      className={`pb-1 bg-left-bottom bg-gradient-to-r from-primary to-primary bg-no-repeat transition-all duration-300 ease-out ${
                        isActive
                          ? "bg-[length:100%_2px]"
                          : "bg-[length:0%_2px] group-hover:bg-[length:100%_2px]"
                      }`}
                    >
                      {link.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;
