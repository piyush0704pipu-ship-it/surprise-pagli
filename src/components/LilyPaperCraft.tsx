import React from 'react';

interface LilyPaperCraftProps {
  /** 0..1 scroll progress, subtly flexes the layered paper petals */
  scrollProgress: number;
  /** Whether the user is hovering over the lily flower area */
  hovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

/**
 * Multi-layered 3D cut-paper pink stargazer lily inspired by
 * 01-lily-pop-up-letter-making-reference.mp4.
 * Attached physically to the paper craft with lifted petals, shadows,
 * rose speckles, curved stamens, stem, and curled leaves.
 */
export const LilyPaperCraft: React.FC<LilyPaperCraftProps> = ({
  scrollProgress,
  hovered,
  onMouseEnter,
  onMouseLeave,
}) => {
  const petalFlex = Math.sin(scrollProgress * Math.PI * 3) * 4 + (hovered ? 4.5 : 0);

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="region"
      aria-label="Handmade paper lily flower — scroll here to read the letter"
      style={{
        position: 'relative',
        width: 'clamp(132px, 21vw, 186px)',
        height: 'clamp(172px, 27vw, 240px)',
        perspective: '700px',
        cursor: 'ns-resize',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {/* Back paper stem and curled leaves attached to parchment */}
      <svg
        viewBox="0 0 180 230"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          filter: 'drop-shadow(2px 4px 5px rgba(84, 52, 32, 0.24))',
        }}
      >
        {/* Cut-paper stem */}
        <path
          d="M92 104 C90 144, 86 184, 83 220"
          stroke="#5e7f58"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M92 104 C90 144, 86 184, 83 220"
          stroke="#8cad83"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Left & right curved paper leaves */}
        <path
          d="M87 156 C62 146, 36 164, 24 186 C48 184, 70 174, 86 164Z"
          fill="url(#leafGradA)"
          stroke="#4f6d4a"
          strokeWidth="1.2"
        />
        <path
          d="M87 148 C114 132, 144 146, 158 172 C132 172, 108 164, 88 156Z"
          fill="url(#leafGradB)"
          stroke="#4f6d4a"
          strokeWidth="1.2"
        />
        {/* Small unopened pink bud at top */}
        <path
          d="M89 56 C83 34, 87 16, 94 12 C100 18, 100 38, 93 56Z"
          fill="#f29ebb"
          stroke="#b8587b"
          strokeWidth="1.1"
        />
        <defs>
          <linearGradient id="leafGradA" x1="24" y1="186" x2="87" y2="156" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9ec093" />
            <stop offset="1" stopColor="#61825b" />
          </linearGradient>
          <linearGradient id="leafGradB" x1="158" y1="172" x2="87" y2="148" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9bc091" />
            <stop offset="1" stopColor="#5d7f57" />
          </linearGradient>
        </defs>
      </svg>

      {/* Lower layer of 3 back lily petals (lifted off the card with soft paper shadow) */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '2%',
          left: '0',
          width: '100%',
          height: '78%',
          transform: `rotateX(${8 + petalFlex * 0.6}deg) rotateY(${hovered ? -5 : 0}deg) translateZ(6px)`,
          transition: 'transform 260ms ease-out',
          filter: 'drop-shadow(2px 6px 7px rgba(84, 52, 32, 0.28))',
        }}
      >
        {/* Top-left petal */}
        <path
          d="M90 88 C66 64, 34 38, 36 20 C56 24, 78 52, 92 84Z"
          fill="url(#lilyPetalBase)"
          stroke="#a94d72"
          strokeWidth="1.2"
        />
        {/* Top-right petal */}
        <path
          d="M90 88 C108 58, 134 26, 152 26 C150 48, 126 72, 94 88Z"
          fill="url(#lilyPetalBase)"
          stroke="#a94d72"
          strokeWidth="1.2"
        />
        {/* Bottom petal */}
        <path
          d="M90 92 C72 118, 62 152, 74 166 C92 156, 102 126, 94 92Z"
          fill="url(#lilyPetalBase)"
          stroke="#a94d72"
          strokeWidth="1.2"
        />
        <defs>
          <linearGradient id="lilyPetalBase" x1="40" y1="20" x2="140" y2="155" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff3f6" />
            <stop offset="0.42" stopColor="#f39dbb" />
            <stop offset="1" stopColor="#cf5b87" />
          </linearGradient>
        </defs>
      </svg>

      {/* Upper 3D curved front lily petals + speckles + curved protruding stamens */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '2%',
          left: '0',
          width: '100%',
          height: '78%',
          transform: `rotateX(${16 + petalFlex}deg) rotateZ(${petalFlex * 0.35}deg) translateZ(16px) scale(${hovered ? 1.03 : 1})`,
          transition: 'transform 260ms ease-out',
          filter: 'drop-shadow(3px 8px 8px rgba(72, 42, 26, 0.32))',
        }}
      >
        {/* Left wide petal */}
        <path
          d="M88 88 C58 84, 22 86, 12 68 C28 54, 62 60, 88 82Z"
          fill="url(#lilyFrontGrad)"
          stroke="#fff6f8"
          strokeWidth="1.4"
        />
        {/* Right wide petal */}
        <path
          d="M92 86 C120 74, 154 74, 168 88 C154 106, 122 104, 92 90Z"
          fill="url(#lilyFrontGrad)"
          stroke="#fff6f8"
          strokeWidth="1.4"
        />
        {/* Center-lower curved petal */}
        <path
          d="M90 90 C106 112, 134 134, 124 156 C104 150, 88 124, 88 92Z"
          fill="url(#lilyFrontGrad)"
          stroke="#fff6f8"
          strokeWidth="1.4"
        />
        {/* Upper center petal */}
        <path
          d="M90 86 C80 56, 90 26, 108 18 C114 38, 106 66, 92 86Z"
          fill="url(#lilyFrontGrad)"
          stroke="#fff6f8"
          strokeWidth="1.4"
        />

        {/* Stargazer crimson speckles & midribs */}
        <g fill="#9e345c" fillOpacity="0.65">
          <circle cx="68" cy="76" r="1.7" />
          <circle cx="58" cy="72" r="1.4" />
          <circle cx="74" cy="82" r="1.5" />
          <circle cx="114" cy="86" r="1.7" />
          <circle cx="126" cy="89" r="1.4" />
          <circle cx="96" cy="64" r="1.6" />
          <circle cx="101" cy="54" r="1.3" />
          <circle cx="102" cy="112" r="1.7" />
          <circle cx="109" cy="122" r="1.4" />
        </g>

        {/* Green-gold throat */}
        <circle cx="90" cy="87" r="7" fill="#b7c67e" />

        {/* Protruding curved stamens with brown anthers */}
        <g stroke="#d8c39b" strokeWidth="1.6" strokeLinecap="round">
          <path d="M90 86 C104 72, 120 58, 132 54" />
          <path d="M90 86 C108 78, 128 72, 140 70" />
          <path d="M90 87 C104 88, 122 92, 134 98" />
          <path d="M89 87 C76 74, 62 66, 52 62" />
        </g>
        <g fill="#6d432e">
          <ellipse cx="133" cy="53" rx="4.2" ry="2" transform="rotate(-20 133 53)" />
          <ellipse cx="141" cy="70" rx="4.2" ry="2" transform="rotate(-6 141 70)" />
          <ellipse cx="135" cy="98" rx="4.2" ry="2" transform="rotate(22 135 98)" />
          <ellipse cx="51" cy="61" rx="4" ry="1.9" transform="rotate(24 51 61)" />
        </g>

        <defs>
          <linearGradient id="lilyFrontGrad" x1="25" y1="30" x2="155" y2="145" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff7f9" />
            <stop offset="0.35" stopColor="#f6b4cc" />
            <stop offset="0.82" stopColor="#dd6c97" />
            <stop offset="1" stopColor="#f9dce6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};

/**
 * Little white daisy-like flowers and green leaves near the lower-left edge
 * of the vintage parchment, inspired by 04-vintage-parchment-letter-reference.jpg.
 */
export const LowerLeftParchmentDaisies: React.FC = () => (
  <svg
    width="124"
    height="112"
    viewBox="0 0 124 112"
    fill="none"
    aria-hidden="true"
    style={{
      filter: 'drop-shadow(1px 2px 3px rgba(84, 56, 36, 0.22))',
      pointerEvents: 'none',
    }}
  >
    {/* Tiny sage stems & leaves */}
    <path d="M18 96 C32 82, 48 68, 66 56" stroke="#647f5a" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M24 98 C44 92, 68 88, 88 86" stroke="#6d8862" strokeWidth="2" strokeLinecap="round" />
    <ellipse cx="42" cy="84" rx="13" ry="5" transform="rotate(-34 42 84)" fill="#7d9a72" />
    <ellipse cx="64" cy="90" rx="12" ry="4.5" transform="rotate(-12 64 90)" fill="#8aa67e" />
    <ellipse cx="28" cy="70" rx="11" ry="4.5" transform="rotate(-54 28 70)" fill="#75926a" />

    {/* Little white daisy 1 */}
    <g transform="translate(36 62)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-9"
          rx="3.3"
          ry="7.5"
          transform={`rotate(${deg})`}
          fill="#fbf6ec"
          stroke="#d7c4a5"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="0" cy="0" r="4.2" fill="#e5b85c" />
    </g>

    {/* Little white daisy 2 */}
    <g transform="translate(66 54) scale(0.86)">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-9"
          rx="3.2"
          ry="7.2"
          transform={`rotate(${deg})`}
          fill="#fdf9f1"
          stroke="#d7c4a5"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="0" cy="0" r="4" fill="#e3b458" />
    </g>

    {/* Little white daisy 3 */}
    <g transform="translate(86 84) scale(0.76)">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-8.5"
          rx="3.5"
          ry="7"
          transform={`rotate(${deg})`}
          fill="#fbf5ea"
          stroke="#d7c4a5"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="0" cy="0" r="3.8" fill="#dfb056" />
    </g>
  </svg>
);
