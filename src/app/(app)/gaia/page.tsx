'use client';

import { useRouter } from 'next/navigation';
import { GaiaChat } from '@/modules/gaia/components/GaiaChat';

export default function GaiaPage() {
  const router = useRouter();

  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col">
      <GaiaChat plan="free" onBack={() => router.back()} />
    </div>
  );
}
