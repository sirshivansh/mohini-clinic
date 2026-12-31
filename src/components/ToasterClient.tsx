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
          color: '#132624',
          border: '1.5px solid #0B4F4A',
          boxShadow: '3px 3px 0px #0B4F4A',
          borderRadius: '14px',
        },
      }}
    />
  );
}
