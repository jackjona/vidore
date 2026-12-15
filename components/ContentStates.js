export function LoadingGrid({ count = 10 }) {
  return (
    <div
      aria-label="Loading results"
      role="status"
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-lg bg-secondary"
        >
          <div className="aspect-[2/3] bg-gray-700" />
          <div className="space-y-2 p-3">
            <div className="h-4 w-4/5 rounded bg-gray-700" />
            <div className="h-3 w-2/5 rounded bg-gray-700" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-white/10 bg-secondary px-6 py-12 text-center">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mt-3 text-gray-400">{description}</p>
      {action}
    </div>
  );
}
