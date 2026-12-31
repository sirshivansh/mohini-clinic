import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#111413',
          padding: '22px',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#D9532F',
            borderRadius: '36px',
            color: '#FAF9F5',
            fontSize: '110px',
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          +
        </div>
      </div>
    ),
    { ...size }
  );
}
