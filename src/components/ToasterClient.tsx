'use client';

import { Toaster } from 'sonner';

export function ToasterClient() {
  return (
    <Toaster
      position="top-center"
      closeButton
      toastOptions={{
        style: {
          background: '#FFFFFF',
          color: '#111413',
          border: '1.5px solid #111413',
          boxShadow: '3px 3px 0px #111413',
          borderRadius: '14px',
        },
      }}
    />
  );
}
