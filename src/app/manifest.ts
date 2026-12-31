import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mohini Clinic — Dr. Sangita Mishra',
    short_name: 'Mohini Clinic',
    description:
      'Trusted family healthcare in Jaunpur by Dr. Sangita Mishra (25+ years experience; B.A.M.S., C.G.O., C.C.H., D. Pharma).',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F5F0',
    theme_color: '#0B4F4A',
    orientation: 'portrait',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
