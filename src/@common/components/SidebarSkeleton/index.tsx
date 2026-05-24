import { Skeleton } from '@/components/ui/skeleton';

/**
 * Placeholder shown in the sidebar while the user profile is still loading.
 * Prevents the "empty nav" flash when roles haven't arrived from the backend yet.
 */
const SidebarSkeleton = () => {
  return (
    <div className="space-y-2 px-3 py-4" aria-hidden>
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5"
        >
          <Skeleton className="h-5 w-5" />
          <Skeleton
            className="h-3"
            style={{ width: `${60 + (idx % 3) * 12}%` }}
          />
        </div>
      ))}
    </div>
  );
};

export default SidebarSkeleton;
