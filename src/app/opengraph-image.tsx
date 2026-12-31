import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Mohini Clinic — Dr. Sangita Mishra | Jaunpur';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#F3F2EC',
          padding: '36px',
          gap: '24px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Left Masthead Bento Tile */}
        <div
          style={{
            flex: 7,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF',
            border: '3px solid #111413',
            borderRadius: '28px',
            padding: '48px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#D9532F',
                border: '2px solid #111413',
                color: '#FAF9F5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                fontWeight: 700,
              }}
            >
              +
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: '#111413',
              }}
            >
              JAUNPUR, UP • FAMILY CLINIC
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                fontSize: '78px',
                fontWeight: 700,
                color: '#111413',
                lineHeight: 1.02,
                fontFamily: 'serif',
              }}
            >
              Mohini Clinic
            </div>
            <div
              style={{
                fontSize: '34px',
                fontWeight: 600,
                color: '#0E6B58',
              }}
            >
              Dr. Sangita Mishra
            </div>
            <div
              style={{
                fontSize: '20px',
                color: '#111413',
                opacity: 0.78,
              }}
            >
              B.A.M.S. • C.G.O. • C.C.H. • D. Pharma • 25+ Years Experience
            </div>
          </div>

          <div
            style={{
              fontSize: '19px',
              color: '#111413',
              borderTop: '2px solid rgba(17,20,19,0.14)',
              paddingTop: '20px',
            }}
          >
            Mirzapur Road, Ruhatta, Olandganj, Jaunpur 222002
          </div>
        </div>

        {/* Right Obsidian Anchor Column */}
        <div
          style={{
            flex: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          <div
            style={{
              flex: 2,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: '#111413',
              color: '#FAF9F5',
              borderRadius: '28px',
              padding: '36px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="#D9532F"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span style={{ fontSize: '30px', fontWeight: 700 }}>5.0</span>
              <span style={{ fontSize: '18px', opacity: 0.7 }}>Google Maps</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '18px', color: '#86E6C6', fontWeight: 600 }}>
                OPD • MON – SAT
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700 }}>
                10:00 – 14:00
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700 }}>
                18:00 – 19:00
              </div>
              <div style={{ fontSize: '16px', color: '#FFB4A0', marginTop: '6px' }}>
                SUNDAY CLOSED
              </div>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              backgroundColor: '#DDF3EB',
              border: '3px solid #111413',
              borderRadius: '28px',
              padding: '28px 36px',
              gap: '6px',
            }}
          >
            <div style={{ fontSize: '16px', color: '#0A5243', fontWeight: 700 }}>
              CALL & WHATSAPP
            </div>
            <div style={{ fontSize: '28px', color: '#111413', fontWeight: 700 }}>
              +91 96486 56667
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
