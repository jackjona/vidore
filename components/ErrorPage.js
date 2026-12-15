import Link from "next/link";
import Meta from "@/components/Meta";

export default function ErrorPage({
  statusCode,
  title,
  description,
}) {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-black px-6 py-20 text-center text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(22,129,204,0.18),_transparent_55%)]"
      />
      <div className="relative z-10 flex max-w-xl flex-col items-center rounded-2xl border border-white/10 bg-secondary/90 px-6 py-12 shadow-2xl sm:px-12">
        <p className="text-7xl font-extrabold text-primary sm:text-8xl">
          {statusCode}
        </p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-4 max-w-md text-gray-300">{description}</p>
        <Link
          href="/"
          className="mt-8 rounded-lg bg-primary px-6 py-3 font-semibold transition-colors hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-secondary"
        >
          Back to Home
        </Link>
      </div>
      <Meta title={`${statusCode} - ${title}`} desc={description} />
    </main>
  );
}
