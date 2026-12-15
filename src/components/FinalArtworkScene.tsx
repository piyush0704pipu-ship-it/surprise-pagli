import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { ExperienceConfig } from '../config/experience';

interface FinalArtworkSceneProps {
  config: ExperienceConfig;
  reducedMotion: boolean;
  onReplay: () => void;
}

export const FinalArtworkScene: React.FC<FinalArtworkSceneProps> = ({
  config,
  reducedMotion,
  onReplay,
}) => {
  const [visible, setVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setVisible(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = true;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Browser autoplay guard fallback if blocked
      });
    }
  }, []);

  const marginPetals = useMemo(() => {
    const count = config.particles.finalPetalCount;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: i % 2 === 0 ? `${5 + i * 3}%` : `${84 + (i % 3) * 4}%`,
      top: `${12 + (i * 15) % 68}%`,
      delay: `${(i * 0.9) % 4}s`,
      duration: `${5.6 + (i % 3) * 1.2}s`,
    }));
  }, [config.particles.finalPetalCount]);

  return (
    <section
      aria-label={config.finalArtworkCaption}
      className="final-stage-section"
      style={{
        background: `radial-gradient(ellipse at 50% 42%, #47111c 0%, ${config.palette.deepMaroon} 64%, #1d0409 100%)`,
        opacity: visible ? 1 : 0,
        transition: reducedMotion ? 'opacity 200ms ease' : 'opacity 950ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {/* Subtle drifting petals strictly in outer margin, never obscuring the video or parchments */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'hidden',
          }}
        >
          {marginPetals.map((p) => (
            <span
              key={p.id}
              style={{
                position: 'absolute',
                left: p.left,
                top: p.top,
                width: '9px',
                height: '13px',
                borderRadius: '65% 0 65% 0',
                background: 'rgba(236, 162, 186, 0.52)',
                animation: `gentlePetalDrift ${p.duration} ease-in-out ${p.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      <div className="final-stage-content">
        {/* Balanced triptych: Left parchment + Center video + Right parchment */}
        <div className="final-triptych-layout">
          <div className="final-panel-frame final-parchment-frame final-parchment-left">
            <img
              src={config.assets.leftParchmentPanel}
              alt="Vintage parchment decorative panel with lantern and pink lotus"
              className="final-parchment-img"
            />
          </div>

          <div className="final-panel-frame final-video-frame">
            <video
              ref={videoRef}
              src={config.assets.finalVideo}
              autoPlay
              muted
              playsInline
              loop
              controls
              preload="auto"
              aria-label={config.finalArtworkCaption}
              className="final-video-el"
            />
          </div>

          <div className="final-panel-frame final-parchment-frame final-parchment-right">
            <img
              src={config.assets.rightParchmentPanel}
              alt="Vintage parchment decorative panel with lantern and pink lotus"
              className="final-parchment-img"
            />
          </div>
        </div>

        {/* Subtle Bengali closing line & replay control placed cleanly BELOW the triptych */}
        <div
          style={{
            marginTop: 'clamp(14px, 2.4vh, 22px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
            textAlign: 'center',
            zIndex: 4,
          }}
        >
          <p
            className="bengali-display-text"
            style={{
              margin: 0,
              fontSize: 'clamp(1.14rem, 3vw, 1.42rem)',
              fontWeight: 600,
              color: config.palette.antiqueCream,
              textShadow: '0 2px 12px rgba(16, 2, 5, 0.8)',
            }}
          >
            {config.finalArtworkCaption}
          </p>

          <button
            type="button"
            onClick={onReplay}
            aria-label={config.replayButtonText}
            className="bengali-letter-text"
            style={{
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '8px 20px',
              borderRadius: '4px',
              border: '1px solid rgba(231, 194, 120, 0.55)',
              background: 'rgba(66, 15, 26, 0.85)',
              color: config.palette.antiqueCream,
              fontSize: '0.9rem',
              fontWeight: 600,
              transition: 'background 180ms ease, border-color 180ms ease, transform 180ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(92, 22, 37, 0.95)';
              e.currentTarget.style.borderColor = '#f2cf84';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(66, 15, 26, 0.85)';
              e.currentTarget.style.borderColor = 'rgba(231, 194, 120, 0.55)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <RotateCcw size={14} />
            <span>{config.replayButtonText}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
