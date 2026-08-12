const JobCardSkeleton = () => (
  <div className="animate-pulse rounded-lg border border-gray-200 bg-white p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="w-2/3 space-y-2">
        <div className="h-4 rounded bg-gray-200" />
        <div className="h-3 w-1/2 rounded bg-gray-100" />
      </div>
      <div className="h-5 w-16 rounded-full bg-gray-100" />
    </div>

    <div className="mt-4 flex gap-4">
      <div className="h-3 w-20 rounded bg-gray-100" />
      <div className="h-3 w-24 rounded bg-gray-100" />
    </div>

    <div className="mt-3 flex gap-1.5">
      <div className="h-4 w-12 rounded bg-gray-100" />
      <div className="h-4 w-14 rounded bg-gray-100" />
      <div className="h-4 w-10 rounded bg-gray-100" />
    </div>
  </div>
);

/** Renders `count` skeleton cards in the same grid the real list uses. */
export const JobCardSkeletonGrid = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    {Array.from({ length: count }).map((_, i) => (
      <JobCardSkeleton key={i} />
    ))}
  </div>
);

export default JobCardSkeleton;
