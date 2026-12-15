import { useState } from "react";

export default function ShareButton({ title }) {
  const [status, setStatus] = useState("");

  const share = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setStatus("Shared");
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        setStatus("Unable to share");
      }
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-2 rounded-lg px-4 py-3 font-semibold text-gray-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label={`Share ${title}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
        </svg>
        Share
      </button>
      {status && (
        <span
          role="status"
          className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-800 px-3 py-1 text-xs text-gray-200"
        >
          {status}
        </span>
      )}
    </div>
  );
}
