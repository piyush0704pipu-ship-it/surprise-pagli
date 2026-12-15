import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import type { ExperienceConfig } from '../config/experience';
import { CardAssembly } from '../three/CardAssembly';
import { GardenParticles } from '../three/GardenParticles';

interface CardStage3DProps {
  config: ExperienceConfig;
  reducedMotion: boolean;
  onLetterEmerged: () => void;
}

interface CoverSpringState {
  current: number;
  target: number;
  velocity: number;
}

export const CardStage3D: React.FC<CardStage3DProps> = ({
  config,
  reducedMotion,
  onLetterEmerged,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [leftOpenUI, setLeftOpenUI] = useState(0);
  const [rightOpenUI, setRightOpenUI] = useState(0);
  const [bagReady, setBagReady] = useState(false);
  const [bagHovered, setBagHovered] = useState(false);
  const [bagClicked, setBagClicked] = useState(false);
  const [bagScreenPos, setBagScreenPos] = useState<{ x: number; y: number }>({
    x: 38,
    y: 66,
  });
  const [cursorMode, setCursorMode] = useState<'default' | 'grab' | 'grabbing' | 'pointer'>('default');
  const [transitioningOut, setTransitioningOut] = useState(false);

  const coversRef = useRef<{ left: CoverSpringState; right: CoverSpringState }>({
    left: { current: 0, target: 0, velocity: 0 },
    right: { current: 0, target: 0, velocity: 0 },
  });
  const bagReadyRef = useRef(false);
  const bagClickedRef = useRef(false);
  const triggerBagRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );

    const updateCameraFraming = (openMix: number) => {
      const aspect = container.clientWidth / Math.max(1, container.clientHeight);
      const portraitBoost = aspect < 0.85 ? (0.85 - aspect) * 3.5 : 0;
      const baseDist = (aspect < 1.15 ? 6.8 : 5.9) + portraitBoost;
      camera.position.set(
        THREE.MathUtils.lerp(1.42, 0, openMix),
        THREE.MathUtils.lerp(0.62, 0.25, openMix),
        baseDist + THREE.MathUtils.lerp(0.32, 0.22, openMix)
      );
      camera.lookAt(
        0,
        THREE.MathUtils.lerp(0.05, 0.08, openMix),
        THREE.MathUtils.lerp(0.55, 0.45, openMix)
      );
    };
    updateCameraFraming(0);

    // Warm Bengaliana lamplight lighting
    const hemiLight = new THREE.HemisphereLight('#fff2df', '#5a1e2a', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffefd8', 1.55);
    keyLight.position.set(2.6, 4.1, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const warmLampLight = new THREE.PointLight('#ffd594', 1.3, 10);
    warmLampLight.position.set(-1.3, 2.1, 2.0);
    scene.add(warmLampLight);

    const roseRimLight = new THREE.PointLight('#df8aa6', 0.55, 9);
    roseRimLight.position.set(-2.5, -0.3, 3.0);
    scene.add(roseRimLight);

    const card = new CardAssembly(config);
    scene.add(card.root);

    const garden = new GardenParticles(config, isMobile, reducedMotion);
    card.root.add(garden.group);

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let activeDragSide: 'left' | 'right' | null = null;
    let hoveredSide: 'left' | 'right' | null = null;
    let lastClientX = 0;
    let lastClientY = 0;
    let openMix = 0;
    let popProgress = 0;
    let gardenVis = 0;
    let bagTimerAccum = 0;
    let bagTriggered = false;
    let lastUiSync = 0;

    const toNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * 2 - 1,
        y: -((clientY - rect.top) / rect.height) * 2 + 1,
      };
    };

    const runBagSequence = () => {
      if (bagTriggered || !bagReadyRef.current) return;
      bagTriggered = true;
      bagClickedRef.current = true;
      setBagClicked(true);
      setCursorMode('default');

      const dur = reducedMotion ? 0.65 : config.animationSpeed.bagDuration;
      const bagWorldPos = new THREE.Vector3();
      card.bagGroup.getWorldPosition(bagWorldPos);

      // Reveal subtle flap briefly and slide folded letter from bag to center stage
      card.bagFlapPivot.children.forEach((ch) => {
        const m = (ch as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (m) m.opacity = 0.92;
      });
      card.miniLetterMesh.visible = true;
      scene.attach(card.miniLetterMesh);

      const tl = gsap.timeline({
        onComplete: () => {
          setTransitioningOut(true);
          window.setTimeout(() => {
            onLetterEmerged();
          }, reducedMotion ? 160 : 480);
        },
      });

      tl.to(card.bagFlapPivot.rotation, {
        x: -2.0,
        duration: dur * 0.28,
        ease: 'back.out(1.3)',
      })
        .to(
          card.miniLetterMesh.position,
          {
            y: bagWorldPos.y + 0.56,
            z: bagWorldPos.z + 0.36,
            duration: dur * 0.34,
            ease: 'power2.out',
          },
          dur * 0.16
        )
        .to(
          card.miniLetterMesh.position,
          {
            x: 0,
            y: 0.15,
            z: camera.position.z - 1.55,
            duration: dur * 0.52,
            ease: 'power3.inOut',
          },
          dur * 0.48
        )
        .to(
          card.miniLetterMesh.rotation,
          {
            x: 0,
            y: 0,
            z: 0,
            duration: dur * 0.48,
            ease: 'power2.inOut',
          },
          dur * 0.48
        )
        .to(
          card.miniLetterMesh.scale,
          {
            x: 2.9,
            y: 2.9,
            z: 2.9,
            duration: dur * 0.5,
            ease: 'power2.inOut',
          },
          dur * 0.5
        );
    };
    triggerBagRef.current = runBagSequence;

    const onPointerDown = (e: PointerEvent) => {
      if (bagTriggered) return;
      const ndc = toNDC(e.clientX, e.clientY);
      pointerNDC.set(ndc.x, ndc.y);
      raycaster.setFromCamera(pointerNDC, camera);

      if (bagReadyRef.current) {
        const bagHits = raycaster.intersectObject(card.bagHitMesh, false);
        if (bagHits.length > 0) {
          runBagSequence();
          return;
        }
      }

      const coverHits = raycaster.intersectObjects([card.leftHitMesh, card.rightHitMesh], false);
      if (coverHits.length > 0) {
        const side = coverHits[0].object.userData.coverSide as 'left' | 'right';
        activeDragSide = side;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        renderer.domElement.setPointerCapture(e.pointerId);
        setCursorMode('grabbing');
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (bagTriggered) return;
      const ndc = toNDC(e.clientX, e.clientY);

      if (activeDragSide) {
        const rect = renderer.domElement.getBoundingClientRect();
        const dxNDC = ((e.clientX - lastClientX) / Math.max(1, rect.width)) * 2;
        const dyNDC = -((e.clientY - lastClientY) / Math.max(1, rect.height)) * 2;
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        const spring = coversRef.current[activeDragSide];
        const openDir = card.getScreenOpenDirection(activeDragSide, spring.current, camera);
        const projected = dxNDC * openDir.x + dyNDC * openDir.y;
        const fallback = activeDragSide === 'left' ? -dxNDC : dxNDC;
        const delta = Math.abs(projected) > 0.0005 ? projected : fallback;

        spring.target = THREE.MathUtils.clamp(spring.target + delta * 1.45, 0, 1);
        return;
      }

      pointerNDC.set(ndc.x, ndc.y);
      raycaster.setFromCamera(pointerNDC, camera);

      if (bagReadyRef.current) {
        const bagHits = raycaster.intersectObject(card.bagHitMesh, false);
        const overBag = bagHits.length > 0;
        setBagHovered(overBag);
        if (overBag) {
          hoveredSide = null;
          setCursorMode('pointer');
          return;
        }
      } else {
        setBagHovered(false);
      }

      const coverHits = raycaster.intersectObjects([card.leftHitMesh, card.rightHitMesh], false);
      if (coverHits.length > 0) {
        hoveredSide = coverHits[0].object.userData.coverSide as 'left' | 'right';
        setCursorMode('grab');
      } else {
        hoveredSide = null;
        setCursorMode('default');
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!activeDragSide) return;
      const spring = coversRef.current[activeDragSide];
      if (spring.target > 0.56) {
        spring.target = 1;
      } else if (spring.target < 0.28) {
        spring.target = 0;
      }
      activeDragSide = null;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
      setCursorMode(hoveredSide ? 'grab' : 'default');
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;
    const bagProj = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const realDt = Math.min(0.25, (now - lastTime) / 1000);
      const dt = Math.min(0.05, realDt);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Spring-damper physics on both card covers
      const stiffness = config.animationSpeed.cardSpringStiffness;
      const damping = config.animationSpeed.cardSpringDamping;
      (['left', 'right'] as const).forEach((side) => {
        const s = coversRef.current[side];
        const force = (s.target - s.current) * stiffness;
        s.velocity = (s.velocity + force) * damping;
        s.current = THREE.MathUtils.clamp(s.current + s.velocity, 0, 1);
      });

      const leftVal = coversRef.current.left.current;
      const rightVal = coversRef.current.right.current;
      const avgOpen = (leftVal + rightVal) * 0.5;
      const minOpen = Math.min(leftVal, rightVal);

      const targetOpenMix = THREE.MathUtils.clamp((avgOpen - 0.08) / 0.72, 0, 1);
      openMix = THREE.MathUtils.lerp(openMix, targetOpenMix, 0.075);
      card.root.rotation.y = THREE.MathUtils.lerp(-0.62, 0, openMix);
      card.root.rotation.x = THREE.MathUtils.lerp(0.08, 0.02, openMix);
      if (!reducedMotion && !bagTriggered) {
        card.root.position.y = Math.sin(elapsed * 1.15) * 0.014;
      }
      updateCameraFraming(openMix);

      // ~5-second controlled pop-up rise & upright settle (matching Video 01)
      const rawPop = THREE.MathUtils.clamp((minOpen - 0.18) / 0.75, 0, 1);
      const popDuration = reducedMotion ? 0.8 : config.animationSpeed.popUpDuration;
      const maxStep = realDt / Math.max(0.6, popDuration);
      if (popProgress < rawPop) {
        popProgress = Math.min(rawPop, popProgress + maxStep);
      } else if (popProgress > rawPop) {
        popProgress = Math.max(rawPop, popProgress - maxStep * 1.6);
      }
      card.setCoverStates(leftVal, rightVal, popProgress);

      // Gentle whole-body settle bob ONLY after pop-up finishes; zero hand/arm/bouquet motion
      if (!reducedMotion && !bagTriggered && popProgress > 0.96) {
        card.applyGentleSettleBob(Math.sin(elapsed * 1.35) * 0.008);
      } else {
        card.applyGentleSettleBob(0);
      }

      // Edge glow feedback
      const leftGlowMat = card.leftEdgeGlow.material as THREE.MeshBasicMaterial;
      const rightGlowMat = card.rightEdgeGlow.material as THREE.MeshBasicMaterial;
      leftGlowMat.opacity =
        leftVal < 0.85
          ? hoveredSide === 'left'
            ? 0.72
            : 0.28 + 0.15 * Math.sin(elapsed * 2.8)
          : hoveredSide === 'left'
            ? 0.35
            : 0.06;
      rightGlowMat.opacity =
        rightVal < 0.85
          ? hoveredSide === 'right'
            ? 0.72
            : 0.28 + 0.15 * Math.sin(elapsed * 2.8 + 1)
          : hoveredSide === 'right'
            ? 0.35
            : 0.06;

      // Tiny garden bees & butterflies appear gently as pop-up settles
      const gardenTarget = popProgress > 0.84 ? 1 : 0;
      gardenVis = THREE.MathUtils.lerp(gardenVis, gardenTarget, 0.05);
      garden.setVisibility(gardenVis);
      garden.update(elapsed, dt, reducedMotion);

      // Activate bag hotspot after flower boy settles
      if (popProgress > 0.94 && leftVal > 0.86 && rightVal > 0.86 && !bagTriggered) {
        bagTimerAccum += realDt;
        if (bagTimerAccum > 0.45 && !bagReadyRef.current) {
          bagReadyRef.current = true;
          setBagReady(true);
        }
      } else if (popProgress < 0.75 && !bagTriggered) {
        bagTimerAccum = 0;
        if (bagReadyRef.current) {
          bagReadyRef.current = false;
          setBagReady(false);
        }
      }

      // Warm highlight glow on the shoulder bag (without moving the boy's arms/pose)
      if (bagReadyRef.current && !bagTriggered) {
        const glowMat = card.bagGlowRing.material as THREE.MeshBasicMaterial;
        const pulse = 0.45 + 0.38 * Math.sin(elapsed * 3.1);
        glowMat.opacity = bagHovered ? 0.9 : pulse * 0.55;
        card.bagGlowRing.scale.setScalar(
          bagHovered ? 1.18 : 0.96 + 0.09 * Math.sin(elapsed * 3.1)
        );

        card.bagGroup.getWorldPosition(bagProj);
        bagProj.project(camera);
        setBagScreenPos({
          x: THREE.MathUtils.clamp((bagProj.x * 0.5 + 0.5) * 100, 18, 82),
          y: THREE.MathUtils.clamp((-bagProj.y * 0.5 + 0.5) * 100, 22, 80),
        });
      } else if (!bagTriggered) {
        const glowMat = card.bagGlowRing.material as THREE.MeshBasicMaterial;
        glowMat.opacity = 0;
      }

      if (now - lastUiSync > 90) {
        lastUiSync = now;
        setLeftOpenUI(leftVal);
        setRightOpenUI(rightVal);
      }

      renderer.render(scene, camera);
      if (!sceneReady) {
        setSceneReady(true);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      card.dispose();
      garden.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (bagClickedRef.current) return;
      if (e.key === 'ArrowLeft') {
        coversRef.current.left.target = coversRef.current.left.target > 0.5 ? 0 : 1;
      } else if (e.key === 'ArrowRight') {
        coversRef.current.right.target = coversRef.current.right.target > 0.5 ? 0 : 1;
      } else if ((e.key === 'Enter' || e.key === ' ') && bagReadyRef.current) {
        e.preventDefault();
        triggerBagRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const bothOpen = leftOpenUI > 0.85 && rightOpenUI > 0.85;

  const toggleCover = (side: 'left' | 'right') => {
    if (bagClicked) return;
    const s = coversRef.current[side];
    s.target = s.target > 0.5 ? 0 : 1;
  };

  return (
    <section
      aria-label={config.cardHint}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 15,
        background: `radial-gradient(ellipse at 50% 34%, #571724 0%, ${config.palette.maroonRich} 44%, ${config.palette.deepMaroon} 82%, #1d0409 100%)`,
        opacity: transitioningOut ? 0 : 1,
        transition: 'opacity 480ms ease',
      }}
    >
      {/* Warm golden lamplight behind open card */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: bothOpen ? 0.92 : 0.35,
          transition: 'opacity 1100ms ease',
          background:
            'radial-gradient(circle at 50% 42%, rgba(242, 207, 132, 0.24) 0%, rgba(201, 155, 77, 0.08) 40%, transparent 72%)',
        }}
      />

      {/* Bengali loading state while WebGL textures warm up */}
      {!sceneReady && (
        <div
          role="status"
          className="bengali-display-text"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: config.palette.deepMaroon,
            zIndex: 30,
            fontSize: '1.2rem',
            color: config.palette.antiqueCream,
          }}
        >
          {config.loadingCardText}
        </div>
      )}

      {/* Three.js Canvas Mount */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          cursor: cursorMode,
          touchAction: 'none',
        }}
      />

      {/* Bengali drag instruction before both covers are open */}
      {!bothOpen && !bagClicked && (
        <div
          style={{
            position: 'absolute',
            top: 'clamp(10px, 2vh, 20px)',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 22px',
            borderRadius: '4px',
            background: 'rgba(54, 11, 19, 0.92)',
            border: '1px solid rgba(201, 155, 77, 0.52)',
            boxShadow: '0 8px 24px rgba(12, 2, 4, 0.45)',
            textAlign: 'center',
            pointerEvents: 'none',
            maxWidth: '90vw',
          }}
        >
          <p
            className="bengali-display-text"
            style={{
              margin: 0,
              fontSize: 'clamp(0.95rem, 2.4vw, 1.15rem)',
              fontWeight: 600,
              color: config.palette.antiqueCream,
            }}
          >
            {leftOpenUI > 0.5 || rightOpenUI > 0.5
              ? config.cardOpenProgressHint
              : config.cardHint}
          </p>
        </div>
      )}

      {/* Interactive Shoulder Bag Bengali Prompt */}
      {bagReady && !bagClicked && (
        <button
          type="button"
          onClick={() => triggerBagRef.current?.()}
          aria-label={config.bagHint}
          className="bengali-letter-text"
          style={{
            position: 'absolute',
            left: `${bagScreenPos.x}%`,
            top: `${Math.min(82, bagScreenPos.y + 10)}%`,
            transform: 'translate(-50%, -50%)',
            cursor: 'pointer',
            padding: '9px 18px',
            borderRadius: '4px',
            border: '1.5px solid rgba(201, 155, 77, 0.72)',
            background: 'rgba(251, 241, 223, 0.96)',
            color: config.palette.inkSepia,
            fontWeight: 700,
            fontSize: '0.9rem',
            boxShadow: '0 10px 26px rgba(18, 4, 7, 0.45)',
            whiteSpace: 'nowrap',
            transition: 'transform 180ms ease, box-shadow 180ms ease',
            zIndex: 18,
          }}
        >
          {config.bagHint}
        </button>
      )}

      {/* Discreet Bengali accessibility cover controls (mouse dragging remains primary) */}
      {!bagClicked && (
        <div
          style={{
            position: 'absolute',
            bottom: 'clamp(14px, 3vh, 24px)',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '10px',
            zIndex: 18,
          }}
        >
          <button
            type="button"
            onClick={() => toggleCover('left')}
            aria-label={
              leftOpenUI > 0.5 ? config.leftCoverCloseLabel : config.leftCoverOpenLabel
            }
            className="bengali-letter-text"
            style={{
              cursor: 'pointer',
              padding: '7px 15px',
              borderRadius: '4px',
              border: '1px solid rgba(201, 155, 77, 0.45)',
              background: 'rgba(54, 11, 19, 0.88)',
              color: config.palette.antiqueCream,
              fontSize: '0.82rem',
              fontWeight: 600,
            }}
          >
            {leftOpenUI > 0.5 ? config.leftCoverCloseLabel : config.leftCoverOpenLabel}
          </button>
          <button
            type="button"
            onClick={() => toggleCover('right')}
            aria-label={
              rightOpenUI > 0.5 ? config.rightCoverCloseLabel : config.rightCoverOpenLabel
            }
            className="bengali-letter-text"
            style={{
              cursor: 'pointer',
              padding: '7px 15px',
              borderRadius: '4px',
              border: '1px solid rgba(201, 155, 77, 0.45)',
              background: 'rgba(54, 11, 19, 0.88)',
              color: config.palette.antiqueCream,
              fontSize: '0.82rem',
              fontWeight: 600,
            }}
          >
            {rightOpenUI > 0.5 ? config.rightCoverCloseLabel : config.rightCoverOpenLabel}
          </button>
        </div>
      )}
    </section>
  );
};
