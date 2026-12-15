import { useEffect, useState } from "react";
import Link from "next/link";

export default function NetworkSlider() {
  const [networks, setNetworks] = useState([]);
  const [requestError, setRequestError] = useState(false);

  useEffect(() => {
    async function fetchNetworks() {
      try {
        const res = await fetch("/api/networks");
        if (!res.ok) {
          throw new Error(`Network request failed with status ${res.status}`);
        }

        setNetworks(await res.json());
      } catch (error) {
        console.error("Unable to load networks:", error);
        setRequestError(true);
      }
    }
    fetchNetworks();
  }, []);

  return (
    <>
      {requestError && (
        <p role="alert" className="px-6 py-4 text-center text-gray-400">
          Networks are temporarily unavailable.
        </p>
      )}
      <div
        id="networkSlider"
        className="flex justify-center overflow-x-scroll overflow-y-auto no-scrollbar scrollbar-hide space-x-4 p-4 snap-x snap-mandatory scroll-smooth"
      >
        {networks.map(({ id, name, logo }) => (
          <Link
            href={`/discover/network/${id}`}
            key={id}
            aria-label={`Browse ${name}`}
            className="group flex flex-col items-center p-4 mt-6 bg-gray-900 rounded-lg hover:bg-gray-800 transition cursor-pointer flex-shrink-0 snap-center w-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <img
              src={logo}
              alt={name}
              className="h-16 w-full object-contain mb-2 group-hover:scale-110 transition-transform"
              loading="lazy"
            />
          </Link>
        ))}
      </div>
    </>
  );
}
