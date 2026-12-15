import * as THREE from 'three';
import type { ExperienceConfig } from '../config/experience';
import {
  createInnerCardTexture,
  createMiniLetterTexture,
  createOuterCoverTexture,
  createPaperBumpTexture,
  createSpineTexture,
  loadFlowerBoyCutoutTexture,
} from './paperTextures';

export const CARD_DIMS = {
  width: 2.05,
  height: 2.75,
  thickness: 0.055,
  spineWidth: 0.24,
  leftClosedAngle: 1.5,
  leftOpenAngle: 0.22,
  rightClosedAngle: -1.5,
  rightOpenAngle: -0.22,
} as const;

export class CardAssembly {
  public readonly root = new THREE.Group();
  public readonly leftHinge = new THREE.Group();
  public readonly rightHinge = new THREE.Group();

  public readonly leftHitMesh: THREE.Mesh;
  public readonly rightHitMesh: THREE.Mesh;
  public readonly bagHitMesh: THREE.Mesh;

  public readonly leftEdgeGlow: THREE.Mesh;
  public readonly rightEdgeGlow: THREE.Mesh;
  public readonly bagGroup = new THREE.Group();
  public readonly bagFlapPivot = new THREE.Group();
  public readonly bagGlowRing: THREE.Mesh;
  public readonly miniLetterMesh: THREE.Mesh;

  private readonly leftFreeEdgeMarker = new THREE.Object3D();
  private readonly rightFreeEdgeMarker = new THREE.Object3D();

  private readonly popUpRoot = new THREE.Group();
  private readonly boyLayer = new THREE.Group();
  private readonly leftStrut: THREE.Mesh;
  private readonly rightStrut: THREE.Mesh;
  private readonly sunBacklightPlane: THREE.Mesh;

  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(config: ExperienceConfig) {
    const bumpTex = createPaperBumpTexture();
    const leftOuterTex = createOuterCoverTexture('left', config);
    const rightOuterTex = createOuterCoverTexture('right', config);
    const leftInnerTex = createInnerCardTexture('left', config);
    const rightInnerTex = createInnerCardTexture('right', config);
    const spineTex = createSpineTexture();
    const cutoutTex = loadFlowerBoyCutoutTexture(config.assets.flowerBoyCutout);
    const miniLetterTex = createMiniLetterTexture();

    this.disposables.push(
      bumpTex,
      leftOuterTex,
      rightOuterTex,
      leftInnerTex,
      rightInnerTex,
      spineTex,
      cutoutTex,
      miniLetterTex
    );

    const edgePaperMat = new THREE.MeshStandardMaterial({
      color: '#521420',
      roughness: 0.86,
      bumpMap: bumpTex,
      bumpScale: 0.008,
    });
    this.disposables.push(edgePaperMat);

    // 1. Center Spine (wine maroon bookbinding)
    const spineGeo = new THREE.BoxGeometry(
      CARD_DIMS.spineWidth,
      CARD_DIMS.height,
      CARD_DIMS.thickness
    );
    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      roughness: 0.82,
      bumpMap: bumpTex,
      bumpScale: 0.01,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;

    const ribGeo = new THREE.CylinderGeometry(
      CARD_DIMS.thickness * 0.52,
      CARD_DIMS.thickness * 0.52,
      CARD_DIMS.height,
      12
    );
    const leftRib = new THREE.Mesh(ribGeo, spineMat);
    leftRib.position.x = -CARD_DIMS.spineWidth / 2;
    const rightRib = new THREE.Mesh(ribGeo, spineMat);
    rightRib.position.x = CARD_DIMS.spineWidth / 2;
    this.root.add(spineMesh, leftRib, rightRib);
    this.disposables.push(spineGeo, ribGeo, spineMat);

    // 2. Left & Right Covers around their own spine hinge axes
    this.leftHinge.position.set(-CARD_DIMS.spineWidth / 2, 0, 0);
    this.rightHinge.position.set(CARD_DIMS.spineWidth / 2, 0, 0);
    this.root.add(this.leftHinge, this.rightHinge);

    const buildWing = (
      side: 'left' | 'right',
      outerTex: THREE.Texture,
      innerTex: THREE.Texture
    ) => {
      const sign = side === 'left' ? -1 : 1;
      const wingGroup = new THREE.Group();
      wingGroup.position.x = sign * (CARD_DIMS.width / 2);

      const coreGeo = new THREE.BoxGeometry(
        CARD_DIMS.width,
        CARD_DIMS.height,
        CARD_DIMS.thickness
      );
      const coreMesh = new THREE.Mesh(coreGeo, edgePaperMat);
      coreMesh.castShadow = true;
      coreMesh.receiveShadow = true;

      const faceGeo = new THREE.PlaneGeometry(CARD_DIMS.width - 0.01, CARD_DIMS.height - 0.01);
      const outerMat = new THREE.MeshStandardMaterial({
        map: outerTex,
        roughness: 0.78,
        bumpMap: bumpTex,
        bumpScale: 0.008,
      });
      const outerMesh = new THREE.Mesh(faceGeo, outerMat);
      outerMesh.position.z = -CARD_DIMS.thickness / 2 - 0.002;
      outerMesh.rotation.y = Math.PI;
      outerMesh.castShadow = true;
      outerMesh.receiveShadow = true;

      const innerMat = new THREE.MeshStandardMaterial({
        map: innerTex,
        roughness: 0.85,
        bumpMap: bumpTex,
        bumpScale: 0.009,
      });
      const innerMesh = new THREE.Mesh(faceGeo, innerMat);
      innerMesh.position.z = CARD_DIMS.thickness / 2 + 0.002;
      innerMesh.receiveShadow = true;

      // Subtle antique-gold glowing edge bar inviting mouse drag
      const edgeGlowGeo = new THREE.BoxGeometry(
        0.055,
        CARD_DIMS.height * 0.88,
        CARD_DIMS.thickness + 0.018
      );
      const edgeGlowMat = new THREE.MeshBasicMaterial({
        color: config.palette.goldGlow,
        transparent: true,
        opacity: 0.28,
      });
      const edgeGlow = new THREE.Mesh(edgeGlowGeo, edgeGlowMat);
      edgeGlow.position.x = sign * (CARD_DIMS.width / 2 - 0.02);

      // Generous invisible hit box for smooth dragging
      const hitGeo = new THREE.BoxGeometry(
        CARD_DIMS.width + 0.25,
        CARD_DIMS.height + 0.22,
        CARD_DIMS.thickness + 0.22
      );
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.x = sign * 0.08;
      hitMesh.userData = { coverSide: side };

      const freeEdgeMarker = side === 'left' ? this.leftFreeEdgeMarker : this.rightFreeEdgeMarker;
      freeEdgeMarker.position.set(sign * (CARD_DIMS.width / 2), 0, 0);

      wingGroup.add(coreMesh, outerMesh, innerMesh, edgeGlow, hitMesh, freeEdgeMarker);
      this.disposables.push(
        coreGeo,
        faceGeo,
        outerMat,
        innerMat,
        edgeGlowGeo,
        edgeGlowMat,
        hitGeo,
        hitMat
      );

      return { wingGroup, hitMesh, edgeGlow };
    };

    const leftBuilt = buildWing('left', leftOuterTex, leftInnerTex);
    this.leftHinge.add(leftBuilt.wingGroup);
    this.leftHitMesh = leftBuilt.hitMesh;
    this.leftEdgeGlow = leftBuilt.edgeGlow;

    const rightBuilt = buildWing('right', rightOuterTex, rightInnerTex);
    this.rightHinge.add(rightBuilt.wingGroup);
    this.rightHitMesh = rightBuilt.hitMesh;
    this.rightEdgeGlow = rightBuilt.edgeGlow;

    // 3. Warm golden lamplight halo behind pop-up
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = 256;
    haloCanvas.height = 256;
    const hCtx = haloCanvas.getContext('2d')!;
    const hGrad = hCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
    hGrad.addColorStop(0, 'rgba(255, 232, 178, 0.85)');
    hGrad.addColorStop(0.5, 'rgba(242, 198, 148, 0.32)');
    hGrad.addColorStop(1, 'rgba(242, 198, 148, 0)');
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 256, 256);
    const haloTex = new THREE.CanvasTexture(haloCanvas);
    haloTex.colorSpace = THREE.SRGBColorSpace;
    const haloGeo = new THREE.PlaneGeometry(2.3, 2.3);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sunBacklightPlane = new THREE.Mesh(haloGeo, haloMat);
    // Placed cleanly in front of open pages and behind boyLayer (z = 0.56) so it never clips
    this.sunBacklightPlane.position.set(0, 0.25, 0.44);
    this.root.add(this.sunBacklightPlane);
    this.disposables.push(haloTex, haloGeo, haloMat);

    // 4. V-fold Paper Pop-Up Struts & Rigid Flower-Boy Cutout (from Video 01)
    this.root.add(this.popUpRoot);

    // White/antique-cream V-fold triangular pop-up tabs behind his waist matching Video 01
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(0.95, 0);
    wingShape.lineTo(0.24, 0.38);
    wingShape.closePath();
    const strutGeo = new THREE.ShapeGeometry(wingShape);
    const strutMat = new THREE.MeshStandardMaterial({
      color: '#f2e5cf',
      roughness: 0.86,
      side: THREE.DoubleSide,
    });
    this.leftStrut = new THREE.Mesh(strutGeo, strutMat);
    this.leftStrut.scale.x = -1;
    this.rightStrut = new THREE.Mesh(strutGeo, strutMat);
    this.leftStrut.castShadow = true;
    this.rightStrut.castShadow = true;
    this.popUpRoot.add(this.leftStrut, this.rightStrut);
    this.disposables.push(strutGeo, strutMat);

    this.popUpRoot.add(this.boyLayer);

    // Single rigid cut-paper illustration extracted directly from Video 01
    // Aspect ratio 425 : 434 (~0.979). Hands, arms, fingers, and bouquet stay 100% locked.
    const cutoutW = 2.02;
    const cutoutH = 2.06;
    const bodyPlaneGeo = new THREE.PlaneGeometry(cutoutW, cutoutH);
    const bodyMat = new THREE.MeshStandardMaterial({
      map: cutoutTex,
      transparent: true,
      alphaTest: 0.14,
      roughness: 0.74,
      side: THREE.DoubleSide,
      bumpMap: bumpTex,
      bumpScale: 0.004,
    });
    const bodyMesh = new THREE.Mesh(bodyPlaneGeo, bodyMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.boyLayer.add(bodyMesh);
    this.disposables.push(bodyPlaneGeo, bodyMat);

    // 5. Clickable Shoulder Bag Hotspot aligned precisely over the cream bag in flower-boy-cutout.png
    // Cream bag in 425x434 sits around x: 40..128 (left), y: 348..416 (bottom)
    this.bagGroup.position.set(-0.61, -0.76, 0.035);
    this.bagGroup.rotation.z = -0.14;

    const bagFlapMat = new THREE.MeshStandardMaterial({
      color: '#efe2cb',
      roughness: 0.8,
      transparent: true,
      opacity: 0,
    });
    const bagTrimMat = new THREE.MeshStandardMaterial({
      color: '#e0ccb0',
      roughness: 0.8,
      transparent: true,
      opacity: 0,
    });

    // Subtle hinged paper flap over the bag pocket (becomes visible during opening animation)
    this.bagFlapPivot.position.set(0, 0.14, 0.02);
    const flapGeo = new THREE.PlaneGeometry(0.34, 0.18);
    const flapMesh = new THREE.Mesh(flapGeo, bagFlapMat);
    flapMesh.position.set(0, -0.09, 0.01);
    this.bagFlapPivot.add(flapMesh);

    // Folded Bengali miniature envelope tucked inside the shoulder bag
    const miniGeo = new THREE.PlaneGeometry(0.32, 0.24);
    const miniMat = new THREE.MeshStandardMaterial({
      map: miniLetterTex,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    this.miniLetterMesh = new THREE.Mesh(miniGeo, miniMat);
    this.miniLetterMesh.position.set(0, 0.0, 0.025);
    this.miniLetterMesh.visible = false;

    // Warm antique-gold invitation highlight ring over the cream bag
    const glowRingGeo = new THREE.RingGeometry(0.19, 0.25, 32);
    const glowRingMat = new THREE.MeshBasicMaterial({
      color: config.palette.goldGlow,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.bagGlowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
    this.bagGlowRing.position.set(0, 0, 0.04);

    // Generous raycast hitbox for effortless bag clicking on desktop & mobile
    const bagHitGeo = new THREE.BoxGeometry(0.56, 0.54, 0.34);
    const bagHitMat = new THREE.MeshBasicMaterial({ visible: false });
    this.bagHitMesh = new THREE.Mesh(bagHitGeo, bagHitMat);
    this.bagHitMesh.userData = { isBag: true };

    this.bagGroup.add(
      this.miniLetterMesh,
      this.bagFlapPivot,
      this.bagGlowRing,
      this.bagHitMesh
    );
    this.boyLayer.add(this.bagGroup);

    this.disposables.push(
      bagFlapMat,
      bagTrimMat,
      flapGeo,
      miniGeo,
      miniMat,
      glowRingGeo,
      glowRingMat,
      bagHitGeo,
      bagHitMat
    );

    this.setCoverStates(0, 0, 0);
  }

  /**
   * Updates left/right cover rotations and the rigid ~5s V-fold pop-up emergence.
   * The entire boy + bouquet + shoulder bag assembly rises and settles as ONE rigid cutout
   * with zero independent hand, arm, finger, or head motion.
   */
  public setCoverStates(leftOpen: number, rightOpen: number, popProgress: number) {
    const l = THREE.MathUtils.clamp(leftOpen, 0, 1);
    const r = THREE.MathUtils.clamp(rightOpen, 0, 1);
    const p = THREE.MathUtils.clamp(popProgress, 0, 1);

    this.leftHinge.rotation.y = THREE.MathUtils.lerp(
      CARD_DIMS.leftClosedAngle,
      CARD_DIMS.leftOpenAngle,
      l
    );
    this.rightHinge.rotation.y = THREE.MathUtils.lerp(
      CARD_DIMS.rightClosedAngle,
      CARD_DIMS.rightOpenAngle,
      r
    );

    this.popUpRoot.visible = p > 0.02;
    if (p > 0.02) {
      // Smooth cubic ease-out matching the calm ~5s emergence in Video 01
      const ease = 1 - Math.pow(1 - p, 2.6);
      const sx = THREE.MathUtils.lerp(0.08, 1, ease);
      const sy = THREE.MathUtils.lerp(0.62, 1, ease);
      const sz = THREE.MathUtils.lerp(0.08, 1, ease);

      this.boyLayer.scale.set(sx, sy, sz);
      this.boyLayer.position.set(
        0,
        THREE.MathUtils.lerp(-0.42, 0.06, ease),
        THREE.MathUtils.lerp(0.12, 0.56, ease)
      );
      // Slight backward paper fold flattening cleanly upright as it settles
      this.boyLayer.rotation.x = THREE.MathUtils.lerp(-0.62, -0.02, ease);

      // V-fold paper support tabs at waist level
      const wingSpread = THREE.MathUtils.lerp(0.08, 1, ease);
      this.leftStrut.position.set(-0.14 * wingSpread, -0.58, THREE.MathUtils.lerp(0.06, 0.28, ease));
      this.leftStrut.rotation.y = THREE.MathUtils.lerp(1.25, 0.24, ease);
      this.rightStrut.position.set(0.14 * wingSpread, -0.58, THREE.MathUtils.lerp(0.06, 0.28, ease));
      this.rightStrut.rotation.y = THREE.MathUtils.lerp(-1.25, -0.24, ease);
    }

    const haloMat = this.sunBacklightPlane.material as THREE.MeshBasicMaterial;
    haloMat.opacity = Math.max(0, (p - 0.5) / 0.5) * 0.65;
  }

  /**
   * Subtle whole-body settle bob after pop-up finishes; keeps pose 100% rigid.
   */
  public applyGentleSettleBob(offsetY: number) {
    this.popUpRoot.position.y = offsetY;
  }

  public getScreenOpenDirection(
    side: 'left' | 'right',
    currentOpen: number,
    camera: THREE.Camera
  ): THREE.Vector2 {
    const hinge = side === 'left' ? this.leftHinge : this.rightHinge;
    const marker = side === 'left' ? this.leftFreeEdgeMarker : this.rightFreeEdgeMarker;
    const closedA = side === 'left' ? CARD_DIMS.leftClosedAngle : CARD_DIMS.rightClosedAngle;
    const openA = side === 'left' ? CARD_DIMS.leftOpenAngle : CARD_DIMS.rightOpenAngle;

    const savedRot = hinge.rotation.y;
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();

    hinge.rotation.y = THREE.MathUtils.lerp(
      closedA,
      openA,
      THREE.MathUtils.clamp(currentOpen, 0, 0.94)
    );
    hinge.updateMatrixWorld(true);
    marker.getWorldPosition(p1);
    p1.project(camera);

    hinge.rotation.y = THREE.MathUtils.lerp(
      closedA,
      openA,
      THREE.MathUtils.clamp(currentOpen + 0.06, 0.06, 1)
    );
    hinge.updateMatrixWorld(true);
    marker.getWorldPosition(p2);
    p2.project(camera);

    hinge.rotation.y = savedRot;
    hinge.updateMatrixWorld(true);

    const dir = new THREE.Vector2(p2.x - p1.x, p2.y - p1.y);
    if (dir.lengthSq() < 1e-6) {
      return new THREE.Vector2(side === 'left' ? -1 : 1, 0);
    }
    return dir.normalize();
  }

  public dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}
