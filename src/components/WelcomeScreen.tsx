import React, { useMemo, useState } from 'react';
import type { ExperienceConfig } from '../config/experience';

interface WelcomeScreenProps {
  config: ExperienceConfig;
  reducedMotion: boolean;
  onOpen: () => void;
}

interface FloatingPetal {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  rotate: number;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  config,
  reducedMotion,
  onOpen,
}) => {
  const [exiting, setExiting] = useState(false);

  const petals = useMemo<FloatingPetal[]>(() => {
    const count = config.particles.welcomePetalCount;
    const list: FloatingPetal[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        id: i,
        left: i % 2 === 0 ? `${8 + ((i * 7) % 18)}%` : `${74 + ((i * 7) % 18)}%`,
        top: `${16 + ((i * 19) % 64)}%`,
        size: 8 + (i % 3) * 3,
        delay: `${(i * 0.7) % 4}s`,
        duration: `${5.2 + (i % 4) * 1.1}s`,
        rotate: (i * 37) % 180,
      });
    }
    return list;
  }, [config.particles.welcomePetalCount]);

  const handleOpenClick = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onOpen();
    }, reducedMotion ? 160 : 620);
  };

  return (
    <section
      aria-label={config.welcomeCrest}
      className="welcome-stage"
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `radial-gradient(ellipse at 50% 44%, #45101b 0%, ${config.palette.deepMaroon} 62%, #1d0409 100%)`,
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.02)' : 'scale(1)',
        transition:
          'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
        zIndex: 20,
        overflow: 'hidden',
      }}
    >
      {/* Supplied Image 02: Maroon lotus floral artwork preserved at natural aspect ratio */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            height: '100%',
            width: '100%',
            maxWidth: 'min(100vw, 70vh)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src={config.assets.welcomeBackground}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
            }}
          />
        </div>
      </div>

      {/* Warm central lamplight vignette over the open maroon space for clear text contrast */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 'min(520px, 88vw)',
          height: 'min(420px, 64vh)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(56, 12, 21, 0.72) 0%, rgba(44, 9, 16, 0.45) 55%, rgba(44, 9, 16, 0) 80%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle drifting petals strictly along outer side margins so lotuses remain clear */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          {petals.map((p) => (
            <span
              key={p.id}
              style={{
                position: 'absolute',
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size * 1.45}px`,
                borderRadius: '65% 0 65% 0',
                background:
                  'linear-gradient(145deg, rgba(247, 198, 215, 0.78) 0%, rgba(212, 94, 140, 0.58) 100%)',
                transform: `rotate(${p.rotate}deg)`,
                animation: `gentlePetalDrift ${p.duration} ease-in-out ${p.delay} infinite`,
                opacity: 0.7,
              }}
            />
          ))}
        </div>
      )}

      {/* Central Bengali Handcrafted Invitation Content directly in the open maroon field */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          width: 'min(500px, 88vw)',
          padding: 'clamp(22px, 4vw, 38px) clamp(16px, 3.5vw, 32px)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'clamp(14px, 2.4vh, 22px)',
          borderTop: '1px solid rgba(201, 155, 77, 0.42)',
          borderBottom: '1px solid rgba(201, 155, 77, 0.42)',
          background:
            'radial-gradient(ellipse at center, rgba(48, 10, 18, 0.62) 0%, rgba(48, 10, 18, 0.18) 76%, transparent 100%)',
        }}
      >
        {/* Top traditional Bengali alpona / crest ornament */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: config.palette.goldGlow,
            fontFamily: 'var(--font-ui)',
            fontSize: 'clamp(0.8rem, 2vw, 0.94rem)',
            fontWeight: 600,
            letterSpacing: '0.06em',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(231, 194, 120, 0.85))',
            }}
          />
          <span>{config.welcomeCrest}</span>
          <span
            aria-hidden="true"
            style={{
              width: '26px',
              height: '1px',
              background: 'linear-gradient(90deg, rgba(231, 194, 120, 0.85), transparent)',
            }}
          />
        </div>

        {/* Small delicate lotus separator */}
        {config.assets.welcomeIllustration ? (
          <img
            src={config.assets.welcomeIllustration}
            alt=""
            style={{
              width: '72px',
              height: '72px',
              objectFit: 'contain',
            }}
          />
        ) : (
          <svg
            width="54"
            height="32"
            viewBox="0 0 64 38"
            fill="none"
            aria-hidden="true"
            style={{ opacity: 0.9 }}
          >
            <path
              d="M32 30 C22 25, 16 14, 22 8 C26 14, 30 22, 32 30Z"
              fill="#e79bb4"
              fillOpacity="0.88"
            />
            <path
              d="M32 30 C42 25, 48 14, 42 8 C38 14, 34 22, 32 30Z"
              fill="#e79bb4"
              fillOpacity="0.88"
            />
            <path
              d="M32 31 C25 22, 26 9, 32 3 C38 9, 39 22, 32 31Z"
              fill="#f8d8e3"
              stroke="#c99b4d"
              strokeWidth="0.9"
            />
            <path d="M10 31 Q32 36 54 31" stroke="#c99b4d" strokeWidth="1" strokeOpacity="0.7" />
          </svg>
        )}

        {/* Editable Bengali Welcome Title */}
        <h1
          className="bengali-display-text"
          style={{
            margin: 0,
            fontWeight: 700,
            fontSize: 'clamp(1.36rem, 3.8vw, 1.98rem)',
            lineHeight: 1.48,
            color: config.palette.antiqueCream,
            textShadow: '0 3px 16px rgba(18, 2, 5, 0.85)',
          }}
        >
          {config.welcomeHeading.split(' ').map((word, idx, arr) => (
            <React.Fragment key={idx}>
              <span style={word.includes('-') ? { whiteSpace: 'nowrap' } : undefined}>{word}</span>
              {idx < arr.length - 1 ? ' ' : ''}
            </React.Fragment>
          ))}
        </h1>

        {/* Bengali Subheading */}
        <p
          className="bengali-letter-text"
          style={{
            margin: 0,
            maxWidth: '30ch',
            fontSize: 'clamp(0.95rem, 2.4vw, 1.08rem)',
            lineHeight: 1.72,
            color: '#f1dcc2',
            fontWeight: 500,
            textShadow: '0 2px 10px rgba(18, 2, 5, 0.78)',
          }}
        >
          {config.welcomeSubheading}
        </p>

        {/* Traditional Bengali Handcrafted Invitation CTA */}
        <div style={{ marginTop: '6px' }}>
          <button
            type="button"
            onClick={handleOpenClick}
            className="cta-antique-pulse bengali-display-text"
            aria-label={config.invitationButtonText}
            style={{
              cursor: 'pointer',
              borderRadius: '4px',
              padding: '13px 32px',
              border: '1.5px solid rgba(231, 194, 120, 0.78)',
              outline: '1px solid rgba(231, 194, 120, 0.28)',
              outlineOffset: '4px',
              background: `linear-gradient(180deg, #681c2c 0%, ${config.palette.maroonRich} 100%)`,
              color: config.palette.antiqueCream,
              fontWeight: 600,
              fontSize: 'clamp(1.02rem, 2.5vw, 1.14rem)',
              letterSpacing: '0.03em',
              transition: 'transform 220ms ease, background 220ms ease, border-color 220ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.background = 'linear-gradient(180deg, #792234 0%, #581624 100%)';
              e.currentTarget.style.borderColor = '#f2cf84';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.background = `linear-gradient(180deg, #681c2c 0%, ${config.palette.maroonRich} 100%)`;
              e.currentTarget.style.borderColor = 'rgba(231, 194, 120, 0.78)';
            }}
          >
            {config.invitationButtonText}
          </button>
        </div>
      </div>
    </section>
  );
};
