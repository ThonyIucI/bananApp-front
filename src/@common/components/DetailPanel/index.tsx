'use client';

import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface DetailPanelProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  isLoading?: boolean;
  onClose: () => void;
  /**
   * Arbitrary action elements rendered in the panel header to the right of the title.
   * Use Button with variant="ghost" size="icon-sm" for consistency.
   */
  headerActions?: React.ReactNode;
}

const BodySkeleton = () => (
  <div className="animate-pulse space-y-4">
    <Skeleton className="h-32 w-full rounded-2xl" />
    <div className="divide-y divide-gray-50 rounded-2xl border border-gray-100">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between px-4 py-3">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3.5 w-32" />
        </div>
      ))}
    </div>
  </div>
);

/** Reusable slide-in detail panel with backdrop, header, and scrollable body. */
export const DetailPanel = ({ title, subtitle, children, onClose, headerActions, isLoading }: DetailPanelProps) => (
  <div
    className="fixed inset-0 z-40 flex items-stretch justify-end"
    style={{ background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(2px)' }}
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
  >
    <div className="animate-panel-in flex h-full w-full flex-col bg-white shadow-2xl sm:max-w-sm">
      <div className="flex items-center gap-1 border-b border-gray-100 px-4 py-4">
        <Button type="button" variant="ghost" size="icon-sm" onClick={onClose}>
          <ChevronLeft className="h-8 w-8" />
        </Button>
        <div className="min-w-0 flex-1 pl-1">
          {isLoading ? (
            <>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-1.5 h-3 w-24" />
            </>
          ) : (
            <>
              <p className="truncate text-2xl font-semibold text-gray-900">{title}</p>
              {subtitle && <p className="truncate text-xs text-gray-400">{subtitle}</p>}
            </>
          )}
        </div>
        {!isLoading && headerActions}
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading ? <BodySkeleton /> : <div className="animate-content-in">{children}</div>}
      </div>
    </div>
  </div>
);
