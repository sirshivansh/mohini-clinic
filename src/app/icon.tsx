import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#D9532F',
          border: '2px solid #111413',
          borderRadius: '9px',
          color: '#FAF9F5',
          fontSize: '22px',
          fontWeight: 800,
          lineHeight: 1,
        }}
      >
        +
      </div>
    ),
    { ...size }
  );
}
