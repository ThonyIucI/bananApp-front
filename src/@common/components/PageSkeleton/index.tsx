import { Skeleton } from '@/components/ui/skeleton';

interface PageSkeletonProps {
  variant?: 'list' | 'detail' | 'chat' | 'form' | 'dashboard';
}

/**
 * Reusable skeleton page shown via Next.js loading.tsx files
 * while a route segment is loading.
 */
const PageSkeleton = ({ variant = 'list' }: PageSkeletonProps) => {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 md:px-0">
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>

      {variant === 'dashboard' && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      )}

      {(variant === 'list' || variant === 'dashboard') && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      )}

      {variant === 'detail' && (
        <div className="space-y-4 rounded-2xl border-2 border-gray-200 p-6">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      )}

      {variant === 'chat' && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              className={`h-16 rounded-2xl ${i % 2 === 0 ? 'ml-12' : 'mr-12'}`}
            />
          ))}
        </div>
      )}

      {variant === 'form' && (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-11 rounded-xl" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PageSkeleton;
