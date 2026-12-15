import React, { Suspense, lazy, useEffect, useState } from 'react';
import { EXPERIENCE_CONFIG } from './config/experience';
import { WelcomeScreen } from './components/WelcomeScreen';
import { FinalArtworkScene } from './components/FinalArtworkScene';

const CardStage3D = lazy(() =>
  import('./components/CardStage3D').then((m) => ({ default: m.CardStage3D }))
);

const LilyLetterScene = lazy(() =>
  import('./components/LilyLetterScene').then((m) => ({ default: m.LilyLetterScene }))
);

type ExperienceStage = 'welcome' | 'card3d' | 'letter' | 'final';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

const StageLoadingFallback: React.FC = () => (
  <div
    role="status"
    className="bengali-display-text"
    style={{
      position: 'fixed',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: EXPERIENCE_CONFIG.palette.deepMaroon,
      color: EXPERIENCE_CONFIG.palette.antiqueCream,
      fontSize: '1.2rem',
      zIndex: 25,
    }}
  >
    {EXPERIENCE_CONFIG.loadingStageText}
  </div>
);

export function App() {
  const [stage, setStage] = useState<ExperienceStage>('welcome');
  const [replayEpoch, setReplayEpoch] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    document.title = EXPERIENCE_CONFIG.pageTitle;
  }, []);

  const handleReplay = () => {
    setReplayEpoch((n) => n + 1);
    setStage('welcome');
  };

  return (
    <main
      key={replayEpoch}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {stage === 'welcome' && (
        <WelcomeScreen
          config={EXPERIENCE_CONFIG}
          reducedMotion={reducedMotion}
          onOpen={() => setStage('card3d')}
        />
      )}

      {stage === 'card3d' && (
        <Suspense fallback={<StageLoadingFallback />}>
          <CardStage3D
            config={EXPERIENCE_CONFIG}
            reducedMotion={reducedMotion}
            onLetterEmerged={() => setStage('letter')}
          />
        </Suspense>
      )}

      {stage === 'letter' && (
        <Suspense fallback={<StageLoadingFallback />}>
          <LilyLetterScene
            config={EXPERIENCE_CONFIG}
            reducedMotion={reducedMotion}
            onFinishReading={() => setStage('final')}
            onReplay={handleReplay}
          />
        </Suspense>
      )}

      {stage === 'final' && (
        <FinalArtworkScene
          config={EXPERIENCE_CONFIG}
          reducedMotion={reducedMotion}
          onReplay={handleReplay}
        />
      )}

      <div className="paper-grain-overlay" aria-hidden="true" />
    </main>
  );
}

export default App;
