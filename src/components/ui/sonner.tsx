'use client';

import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';

/** Global toast container styled to match GaIA's base-nova theme. */
const Toaster = (props: ToasterProps) => {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      expand={false}
      visibleToasts={4}
      toastOptions={{
        classNames: {
          toast:
            'rounded-2xl border-2 shadow-lg font-sans text-sm',
          title: 'font-semibold text-gray-900',
          description: 'text-gray-700',
        },
      }}
      {...props}
    />
  );
};

export default Toaster;
