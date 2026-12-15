import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { RotateCcw } from 'lucide-react';
import type { ExperienceConfig } from '../config/experience';

interface LilyLetterSceneProps {
  config: ExperienceConfig;
  reducedMotion: boolean;
  onFinishReading: () => void;
  onReplay: () => void;
}

type CraftPhase = 'unfolding' | 'reading';

export const LilyLetterScene: React.FC<LilyLetterSceneProps> = ({
  config,
  reducedMotion,
  onFinishReading,
  onReplay,
}) => {
  const [phase, setPhase] = useState<CraftPhase>(reducedMotion ? 'reading' : 'unfolding');
  const [letterRevealed, setLetterRevealed] = useState(reducedMotion);
  const [scrollPos, setScrollPos] = useState(0);
  const [maxScroll, setMaxScroll] = useState(1);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  // Scene 5: Controlled origami envelope refs matching Video 03 (.2.mp4)
  const packetRef = useRef<HTMLDivElement | null>(null);
  const tuckFlapRef = useRef<HTMLDivElement | null>(null);
  const leftCornerRef = useRef<HTMLDivElement | null>(null);
  const rightCornerRef = useRef<HTMLDivElement | null>(null);
  const topPanelRef = useRef<HTMLDivElement | null>(null);
  const bottomPanelRef = useRef<HTMLDivElement | null>(null);
  const parchmentFadeRef = useRef<HTMLDivElement | null>(null);

  const targetScrollRef = useRef(0);
  const currentScrollRef = useRef(0);
  const maxScrollRef = useRef(1);
  const touchYRef = useRef<number | null>(null);

  const measureScrollRange = useCallback(() => {
    const vp = viewportRef.current;
    const ct = contentRef.current;
    if (!vp || !ct) return;
    const max = Math.max(0, ct.scrollHeight - vp.clientHeight);
    maxScrollRef.current = max;
    setMaxScroll(max);
    if (targetScrollRef.current > max) {
      targetScrollRef.current = max;
    }
  }, []);

  useEffect(() => {
    measureScrollRange();
    const ro = new ResizeObserver(measureScrollRange);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (contentRef.current) ro.observe(contentRef.current);
    document.fonts?.ready.then(measureScrollRange);
    return () => ro.disconnect();
  }, [measureScrollRange, letterRevealed]);

  // Scene 5: Symmetrical, controlled origami envelope unfolding matching Video 03 (.2.mp4)
  // Order:
  // 1. Folded packet arrives at center
  // 2. Front pointed tuck flap pulls down/open cleanly
  // 3. Top-left & top-right triangular corner flaps unfold outward
  // 4. Bottom panel folds down & top panel folds up along horizontal creases
  // 5. ONLY after folds lie flat, the Image 06 parchment & Bengali letter reveal cleanly
  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const dur = config.animationSpeed.letterUnfoldDuration;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay: 0.12,
        onComplete: () => {
          setPhase('reading');
          setLetterRevealed(true);
          window.requestAnimationFrame(measureScrollRange);
        },
      });

      // Step 1: Compact envelope settles into center
      tl.fromTo(
        packetRef.current,
        { scale: 0.68, y: 20, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: dur * 0.16, ease: 'power3.out' }
      )
        // Step 2: Front pointed tuck flap ("খোলো ↓") opens cleanly forward along top crease
        .fromTo(
          tuckFlapRef.current,
          { rotateX: 0 },
          { rotateX: 168, duration: dur * 0.24, ease: 'power2.inOut' },
          dur * 0.16
        )
        .to(
          tuckFlapRef.current,
          { opacity: 0, duration: dur * 0.08, ease: 'power1.out' },
          dur * 0.36
        )
        // Step 3: Left & right corner triangular flaps unfold symmetrically outward
        .fromTo(
          leftCornerRef.current,
          { rotateY: 0 },
          { rotateY: -172, duration: dur * 0.24, ease: 'power2.inOut' },
          dur * 0.34
        )
        .fromTo(
          rightCornerRef.current,
          { rotateY: 0 },
          { rotateY: 172, duration: dur * 0.24, ease: 'power2.inOut' },
          dur * 0.34
        )
        .to(
          [leftCornerRef.current, rightCornerRef.current],
          { opacity: 0, duration: dur * 0.08, ease: 'power1.out' },
          dur * 0.54
        )
        // Step 4: Top & bottom panels unfold symmetrically along horizontal creases into upright letter
        .fromTo(
          bottomPanelRef.current,
          { rotateX: 176 },
          { rotateX: 0, duration: dur * 0.32, ease: 'power2.inOut' },
          dur * 0.52
        )
        .fromTo(
          topPanelRef.current,
          { rotateX: -176 },
          { rotateX: 0, duration: dur * 0.32, ease: 'power2.inOut' },
          dur * 0.52
        )
        // Expand unfolded paper frame smoothly to full letter size
        .to(
          packetRef.current,
          {
            width: 'min(740px, 95vw)',
            height: 'min(700px, 88vh)',
            duration: dur * 0.3,
            ease: 'power2.inOut',
          },
          dur * 0.56
        )
        // Step 5: Reveal actual Image 06 parchment & Bengali letter ONLY after unfolding completes
        .fromTo(
          parchmentFadeRef.current,
          { opacity: 0 },
          { opacity: 1, duration: dur * 0.22, ease: 'power2.out' },
          dur * 0.84
        );
    }, stageRef);

    return () => ctx.revert();
  }, [config.animationSpeed.letterUnfoldDuration, measureScrollRange, reducedMotion]);

  // Smooth damped parchment scroll loop (moves letter + attached Image 06 upward inside frame)
  useEffect(() => {
    let rafId = 0;
    const smoothing = reducedMotion ? 0.5 : config.animationSpeed.scrollSmoothing;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const diff = targetScrollRef.current - currentScrollRef.current;
      if (Math.abs(diff) > 0.15) {
        currentScrollRef.current += diff * smoothing;
        setScrollPos(currentScrollRef.current);
      } else if (currentScrollRef.current !== targetScrollRef.current) {
        currentScrollRef.current = targetScrollRef.current;
        setScrollPos(currentScrollRef.current);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [config.animationSpeed.scrollSmoothing, reducedMotion]);

  const applyScrollDelta = useCallback(
    (deltaY: number) => {
      if (!letterRevealed) return;
      const next = Math.max(0, Math.min(maxScrollRef.current, targetScrollRef.current + deltaY));
      targetScrollRef.current = next;
    },
    [letterRevealed]
  );

  // Non-passive wheel listener anywhere over the letter (including lotus area) scrolls ONLY inside parchment
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const scale = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? 280 : 1;
      applyScrollDelta(e.deltaY * scale * 0.92);
    };

    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, [applyScrollDelta]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!letterRevealed) return;
    if (e.touches.length === 1) {
      touchYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!letterRevealed || touchYRef.current === null || e.touches.length !== 1) return;
    const currentY = e.touches[0].clientY;
    const delta = touchYRef.current - currentY;
    touchYRef.current = currentY;
    applyScrollDelta(delta * 1.25);
  };

  const handleTouchEnd = () => {
    touchYRef.current = null;
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!letterRevealed) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        applyScrollDelta(95);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        applyScrollDelta(-95);
      } else if (e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        applyScrollDelta(280);
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        applyScrollDelta(-280);
      } else if (e.key === 'Home') {
        e.preventDefault();
        targetScrollRef.current = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        targetScrollRef.current = maxScrollRef.current;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [applyScrollDelta, letterRevealed]);

  const scrollProgress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollPos / maxScroll)) : 0;
  const dividerAfterIndices = useMemo(() => new Set([3, 6, 10, 13]), []);

  return (
    <section
      ref={stageRef}
      aria-label={config.envelopeFrontTitle}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 25,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(10px, 2.5vw, 24px)',
        background: `radial-gradient(ellipse at 50% 40%, #521420 0%, ${config.palette.deepMaroon} 65%, #1c0409 100%)`,
        perspective: '1600px',
        overflow: 'hidden',
      }}
    >
      {/* Warm antique lamplight behind envelope / parchment */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 'min(760px, 95vw)',
          height: 'min(720px, 90vh)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(242, 207, 132, 0.24) 0%, rgba(184, 75, 113, 0.09) 55%, transparent 78%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Bengali opening hint while envelope unfolds */}
      {phase === 'unfolding' && (
        <div
          className="bengali-display-text"
          style={{
            position: 'absolute',
            top: 'clamp(10px, 2.2vh, 22px)',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '7px 18px',
            borderRadius: '4px',
            background: 'rgba(54, 11, 19, 0.88)',
            border: '1px solid rgba(201, 155, 77, 0.45)',
            color: config.palette.antiqueCream,
            fontSize: '0.96rem',
            zIndex: 30,
            pointerEvents: 'none',
          }}
        >
          {config.envelopeOpeningHint}
        </div>
      )}

      {/* Scene 5: Controlled Origami Envelope -> Expands cleanly into Scene 6 Parchment */}
      <div
        ref={packetRef}
        style={{
          position: 'relative',
          width: letterRevealed ? 'min(740px, 95vw)' : 'min(450px, 88vw)',
          height: letterRevealed ? 'min(700px, 88vh)' : 'min(300px, 46vh)',
          transformStyle: 'preserve-3d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Origami Envelope Layers (visible during Scene 5 unfolding; NO letter text inside folds) */}
        {phase === 'unfolding' && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              transformStyle: 'preserve-3d',
              zIndex: 12,
              pointerEvents: 'none',
            }}
          >
            {/* Middle base sheet (antique cream paper with maroon/gold Bengali border, no text yet) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '33%',
                height: '34%',
                background: 'linear-gradient(180deg, #efe0be 0%, #e7cea3 100%)',
                borderLeft: '2px solid rgba(109, 32, 48, 0.45)',
                borderRight: '2px solid rgba(109, 32, 48, 0.45)',
                boxShadow: '0 14px 36px rgba(14, 2, 5, 0.5)',
              }}
            />

            {/* Top unfolding panel (hinged along bottom edge of top third) */}
            <div
              ref={topPanelRef}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: '33.5%',
                transformOrigin: 'center bottom',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'visible',
                background: 'linear-gradient(180deg, #f3e4c5 0%, #ead2a7 100%)',
                borderTop: '2px solid rgba(109, 32, 48, 0.55)',
                borderLeft: '2px solid rgba(109, 32, 48, 0.45)',
                borderRight: '2px solid rgba(109, 32, 48, 0.45)',
                borderBottom: '1px dashed rgba(110, 68, 36, 0.35)',
                boxShadow: '0 -6px 20px rgba(32, 12, 6, 0.24)',
              }}
            >
              {/* Restrained Bengali antique-gold decorative inner frame (no text on folding faces) */}
              <div
                style={{
                  position: 'absolute',
                  inset: '8px',
                  border: '1px solid rgba(201, 155, 77, 0.55)',
                }}
              />
            </div>

            {/* Bottom unfolding panel (hinged along top edge of bottom third) */}
            <div
              ref={bottomPanelRef}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: '33.5%',
                transformOrigin: 'center top',
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'visible',
                background: 'linear-gradient(0deg, #ebd3a6 0%, #f4e6c9 100%)',
                borderBottom: '2px solid rgba(109, 32, 48, 0.55)',
                borderLeft: '2px solid rgba(109, 32, 48, 0.45)',
                borderRight: '2px solid rgba(109, 32, 48, 0.45)',
                borderTop: '1px dashed rgba(110, 68, 36, 0.35)',
                boxShadow: '0 8px 20px rgba(32, 12, 6, 0.24)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: '8px',
                  border: '1px solid rgba(201, 155, 77, 0.55)',
                }}
              />
            </div>

            {/* Top-left triangular corner flap matching Video 03 */}
            <div
              ref={leftCornerRef}
              style={{
                position: 'absolute',
                top: '33%',
                left: 0,
                width: '50%',
                height: '34%',
                transformOrigin: 'left center',
                backfaceVisibility: 'visible',
                background: 'linear-gradient(135deg, #6d2030 0%, #4b111d 100%)',
                clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                borderTop: '2px solid rgba(201, 155, 77, 0.65)',
                boxShadow: '4px 6px 18px rgba(18, 4, 7, 0.35)',
                zIndex: 3,
              }}
            />

            {/* Top-right triangular corner flap matching Video 03 */}
            <div
              ref={rightCornerRef}
              style={{
                position: 'absolute',
                top: '33%',
                right: 0,
                width: '50%',
                height: '34%',
                transformOrigin: 'right center',
                backfaceVisibility: 'visible',
                background: 'linear-gradient(225deg, #6d2030 0%, #4b111d 100%)',
                clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
                borderTop: '2px solid rgba(201, 155, 77, 0.65)',
                boxShadow: '-4px 6px 18px rgba(18, 4, 7, 0.35)',
                zIndex: 3,
              }}
            />

            {/* Front pointed tuck flap ("খোলো ↓" + wax seal) matching Video 03 */}
            <div
              ref={tuckFlapRef}
              style={{
                position: 'absolute',
                top: '33%',
                left: '10%',
                right: '10%',
                height: '32%',
                transformOrigin: 'center top',
                backfaceVisibility: 'visible',
                background: 'linear-gradient(180deg, #f4e6c9 0%, #e4c694 100%)',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                borderTop: '2px solid rgba(109, 32, 48, 0.6)',
                boxShadow: '0 10px 26px rgba(18, 4, 7, 0.38)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                paddingBottom: '12%',
                gap: '4px',
                zIndex: 5,
              }}
            >
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#6d2030',
                  border: '1.5px solid #e7c278',
                  color: '#fbf1df',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                }}
              >
                ♥
              </span>
              <span
                className="bengali-display-text"
                style={{
                  color: '#5a2218',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                }}
              >
                {config.envelopePullLabel}
              </span>
            </div>
          </div>
        )}

        {/* Scene 6: Actual Image 06 Parchment Sheet + Verbatim Bengali Letter (Revealed ONLY after unfolding finishes) */}
        <div
          ref={parchmentFadeRef}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            opacity: letterRevealed ? 1 : 0,
            borderRadius: '4px',
            border: '1.5px solid rgba(155, 113, 72, 0.55)',
            boxShadow:
              '0 28px 70px rgba(10, 2, 4, 0.72), inset 0 0 36px rgba(108, 66, 30, 0.34)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#e5c994',
          }}
        >
          {/* Subtle Bengali scroll cue at top-right */}
          {letterRevealed && (
            <div
              className="bengali-letter-text"
              style={{
                position: 'absolute',
                top: '12px',
                right: '24px',
                padding: '4px 12px',
                borderRadius: '4px',
                background: 'rgba(247, 232, 202, 0.9)',
                border: '1px solid rgba(155, 113, 72, 0.42)',
                color: config.palette.inkSepiaSoft,
                fontSize: '0.78rem',
                fontWeight: 600,
                opacity: scrollProgress > 0.16 ? 0.35 : 0.95,
                transition: 'opacity 360ms ease',
                pointerEvents: 'none',
                zIndex: 10,
              }}
            >
              {config.scrollHint}
            </div>
          )}

          {/* Custom Internal Parchment Scroll Viewport (scrolls ONLY inside letter, never whole page) */}
          <div
            ref={viewportRef}
            className="parchment-scroll-viewport"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            tabIndex={0}
            aria-label={config.scrollHint}
            style={{
              position: 'relative',
              flex: 1,
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              outline: 'none',
              touchAction: 'none',
              cursor: 'ns-resize',
            }}
          >
            {/* Scrollable Parchment Sheet combining exact Image 06 + seamless tall extension */}
            <div
              ref={contentRef}
              className="parchment-letter-content"
              style={{
                transform: `translate3d(0, -${scrollPos}px, 0)`,
                willChange: 'transform',
                position: 'relative',
                minHeight: '100%',
                backgroundImage: `url('${config.assets.parchmentExtensionTexture}')`,
                backgroundSize: '100% auto',
                backgroundRepeat: 'repeat-y',
                backgroundPosition: 'top center',
              }}
            >
              {/* Exact supplied Image 06 anchored to lower-left of initial parchment viewport so its golden-cream lotuses & green leaves appear right away and scroll naturally with the paper */}
              <img
                src={config.assets.parchmentTexture}
                alt=""
                aria-hidden="true"
                onLoad={measureScrollRange}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: 'min(700px, 88vh)',
                  objectFit: 'cover',
                  objectPosition: 'left bottom',
                  display: 'block',
                  pointerEvents: 'none',
                  userSelect: 'none',
                  zIndex: 1,
                }}
              />

              {/* Subtle warm parchment legibility veil over upper area without dulling Image 06 */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  boxShadow: 'inset 0 0 38px rgba(102, 62, 28, 0.28)',
                  zIndex: 2,
                }}
              />

              {/* Letter Content Layer sitting cleanly atop Image 06 */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 3,
                  paddingTop: 'clamp(34px, 5.5vh, 52px)',
                  paddingBottom: 'clamp(72px, 10vh, 104px)',
                  paddingLeft: 'clamp(24px, 5.5vw, 62px)',
                  paddingRight: 'clamp(28px, 6vw, 68px)',
                  maxWidth: '64ch',
                  margin: '0 auto',
                }}
              >
                {/* Opening Salutation */}
                <h2
                  className="bengali-display-text"
                  style={{
                    margin: '0 0 24px',
                    fontSize: 'clamp(1.48rem, 3.6vw, 2.02rem)',
                    fontWeight: 700,
                    lineHeight: 1.5,
                    color: config.palette.inkSepia,
                  }}
                >
                  {config.bengaliLetter.salutation}
                </h2>

                {/* Verbatim Bengali Letter Body with float-left clearance around Image 06's lower-left lotuses */}
                <div
                  className="bengali-letter-text"
                  style={{
                    fontSize: 'clamp(1.02rem, 2.25vw, 1.16rem)',
                    lineHeight: 2.02,
                    color: config.palette.inkSepia,
                    fontWeight: 500,
                  }}
                >
                  {config.bengaliLetter.paragraphs.map((para, idx) => (
                    <React.Fragment key={idx}>
                      {/* Reserve gentle lower-left clearance right where Image 06's lotus artwork sits */}
                      {idx === 2 && (
                        <div
                          aria-hidden="true"
                          className="lotus-clearance-float"
                          style={{
                            float: 'left',
                            width: 'clamp(145px, 41%, 285px)',
                            height: 'clamp(250px, 38vw, 370px)',
                            marginRight: '18px',
                            marginBottom: '14px',
                            pointerEvents: 'none',
                          }}
                        />
                      )}
                      <p
                        style={{
                          margin: '0 0 20px',
                          whiteSpace: 'pre-line',
                        }}
                      >
                        {para}
                      </p>
                      {dividerAfterIndices.has(idx) && (
                        <div
                          aria-hidden="true"
                          style={{
                            textAlign: 'center',
                            margin: '10px 0 22px',
                            color: 'rgba(136, 44, 68, 0.62)',
                            fontSize: '0.92rem',
                            letterSpacing: '0.45em',
                            clear: idx >= 6 ? 'both' : undefined,
                          }}
                        >
                          ✿ ♡ ✿
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Expressive Closing Signature (Verbatim) */}
                <div
                  style={{
                    marginTop: '34px',
                    textAlign: 'right',
                    paddingRight: '8px',
                    clear: 'both',
                  }}
                >
                  <p
                    className="bengali-display-text"
                    style={{
                      margin: '0 0 6px',
                      fontSize: 'clamp(1.12rem, 2.5vw, 1.32rem)',
                      color: config.palette.inkSepiaSoft,
                      fontWeight: 600,
                    }}
                  >
                    {config.bengaliLetter.closingWord}
                  </p>
                  <p
                    className="bengali-display-text"
                    style={{
                      margin: 0,
                      fontSize: 'clamp(1.36rem, 3.1vw, 1.72rem)',
                      color: config.palette.inkSepia,
                      fontWeight: 700,
                    }}
                  >
                    {config.bengaliLetter.signature}
                  </p>
                </div>

                {/* Gentle transition to Scene 7 Final Artwork (Image 05) + discreet Bengali Replay */}
                <div
                  style={{
                    marginTop: '38px',
                    paddingTop: '24px',
                    borderTop: '1px dashed rgba(120, 72, 38, 0.35)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '14px',
                  }}
                >
                  <button
                    type="button"
                    onClick={onFinishReading}
                    className="bengali-display-text"
                    style={{
                      cursor: 'pointer',
                      padding: '11px 26px',
                      borderRadius: '4px',
                      border: '1.5px solid rgba(201, 155, 77, 0.78)',
                      background: `linear-gradient(180deg, #681c2c 0%, ${config.palette.maroonRich} 100%)`,
                      color: config.palette.antiqueCream,
                      fontSize: '1.02rem',
                      fontWeight: 600,
                      boxShadow: '0 8px 20px rgba(48, 10, 18, 0.25)',
                      transition: 'transform 180ms ease, filter 180ms ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.filter = 'brightness(1.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.filter = 'brightness(1)';
                    }}
                  >
                    {config.finishReadingButtonText}
                  </button>

                  <button
                    type="button"
                    onClick={onReplay}
                    aria-label={config.replayButtonText}
                    className="bengali-letter-text"
                    style={{
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '9px 16px',
                      borderRadius: '4px',
                      border: '1px solid rgba(130, 82, 46, 0.42)',
                      background: 'rgba(250, 238, 214, 0.72)',
                      color: config.palette.inkSepiaSoft,
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    <RotateCcw size={13} />
                    <span>{config.replayButtonText}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Discreet right-edge parchment scroll track */}
          {letterRevealed && maxScroll > 20 && (
            <div
              aria-label={config.scrollProgressAria}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
                targetScrollRef.current = ratio * maxScrollRef.current;
              }}
              style={{
                position: 'absolute',
                right: '10px',
                top: '12%',
                bottom: '10%',
                width: '7px',
                borderRadius: '999px',
                background: 'rgba(120, 74, 38, 0.18)',
                cursor: 'pointer',
                zIndex: 12,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${scrollProgress * 82}%`,
                  height: '18%',
                  borderRadius: '999px',
                  background: 'rgba(109, 32, 48, 0.65)',
                  transition: 'top 60ms linear',
                }}
              />
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) {
          .lotus-clearance-float {
            width: 112px !important;
            height: 156px !important;
            margin-right: 12px !important;
          }
        }
      `}</style>
    </section>
  );
};
