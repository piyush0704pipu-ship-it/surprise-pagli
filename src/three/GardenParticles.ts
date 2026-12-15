import * as THREE from 'three';
import type { ExperienceConfig } from '../config/experience';
import { createButterflyWingTexture } from './paperTextures';

interface BeeAgent {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  center: THREE.Vector3;
  radiusX: number;
  radiusY: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

interface ButterflyAgent {
  group: THREE.Group;
  leftWingPivot: THREE.Group;
  rightWingPivot: THREE.Group;
  anchor: THREE.Vector3;
  ampX: number;
  ampY: number;
  ampZ: number;
  speed: number;
  flapSpeed: number;
  phase: number;
}

interface PetalAgent {
  mesh: THREE.Mesh;
  startY: number;
  baseX: number;
  baseZ: number;
  fallSpeed: number;
  swayFreq: number;
  phase: number;
}

interface SparkleAgent {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  speed: number;
  phase: number;
}

export class GardenParticles {
  public readonly group = new THREE.Group();
  private readonly bees: BeeAgent[] = [];
  private readonly butterflies: ButterflyAgent[] = [];
  private readonly petals: PetalAgent[] = [];
  private readonly sparkles: SparkleAgent[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private visibility = 0;

  constructor(config: ExperienceConfig, isMobile: boolean, reducedMotion: boolean) {
    const scale = reducedMotion ? 0.35 : isMobile ? config.particles.mobileScaleFactor : 1;
    const beeCount = Math.max(2, Math.round(config.particles.beeCount * scale));
    const butterflyCount = Math.max(2, Math.round(config.particles.butterflyCount * scale));
    const petalCount = Math.max(4, Math.round(config.particles.petalCount * scale));
    const sparkleCount = Math.max(6, Math.round(config.particles.sparkleCount * scale));

    this.buildBees(beeCount);
    this.buildButterflies(butterflyCount);
    this.buildPetals(petalCount, config.palette.lotusPink);
    this.buildSparkles(sparkleCount, config.palette.goldGlow);

    this.group.visible = false;
  }

  private buildBees(count: number) {
    // Tiny realistic honey-bees (much smaller than the boy's face)
    const bodyGeo = new THREE.SphereGeometry(0.017, 10, 8);
    bodyGeo.scale(1.45, 0.88, 0.88);
    const stripeGeo = new THREE.SphereGeometry(0.013, 8, 8);
    stripeGeo.scale(0.85, 0.96, 0.96);
    const wingGeo = new THREE.PlaneGeometry(0.028, 0.014);
    wingGeo.translate(0.014, 0, 0);

    const amberMat = new THREE.MeshStandardMaterial({
      color: '#dfa034',
      roughness: 0.65,
      transparent: true,
      opacity: 0,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#2e1d12',
      roughness: 0.7,
      transparent: true,
      opacity: 0,
    });
    const wingMat = new THREE.MeshBasicMaterial({
      color: '#fff6e4',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    this.disposables.push(bodyGeo, stripeGeo, wingGeo, amberMat, darkMat, wingMat);

    // Keep bees orbiting cleanly in side margins without overlapping face or hands
    const centers = [
      new THREE.Vector3(-1.05, 0.35, 0.88),
      new THREE.Vector3(1.06, 0.42, 0.9),
      new THREE.Vector3(-1.18, -0.08, 0.84),
      new THREE.Vector3(1.14, -0.15, 0.86),
      new THREE.Vector3(-0.88, 0.78, 0.78),
      new THREE.Vector3(0.92, 0.76, 0.8),
    ];

    for (let i = 0; i < count; i++) {
      const beeGroup = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, amberMat);
      const stripe1 = new THREE.Mesh(stripeGeo, darkMat);
      stripe1.position.x = -0.008;
      const stripe2 = new THREE.Mesh(stripeGeo, darkMat);
      stripe2.position.x = 0.009;

      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.position.set(0.002, 0.012, 0.006);
      leftWing.rotation.set(0.35, 0.4, 0.5);

      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightWing.position.set(0.002, 0.012, -0.006);
      rightWing.rotation.set(-0.35, -0.4, 0.5);

      beeGroup.add(body, stripe1, stripe2, leftWing, rightWing);
      this.group.add(beeGroup);

      this.bees.push({
        group: beeGroup,
        leftWing,
        rightWing,
        center: centers[i % centers.length].clone(),
        radiusX: 0.16 + (i % 3) * 0.05,
        radiusY: 0.1 + (i % 2) * 0.05,
        radiusZ: 0.1 + (i % 3) * 0.04,
        speed: 0.82 + (i % 4) * 0.18,
        phase: i * 1.45,
      });
    }
  }

  private buildButterflies(count: number) {
    const leftTex = createButterflyWingTexture('left');
    const rightTex = createButterflyWingTexture('right');
    this.disposables.push(leftTex, rightTex);

    // Delicate small scale (smaller than boy's face, matching v.1.mp4)
    const wingGeo = new THREE.PlaneGeometry(0.088, 0.096);
    const leftGeo = wingGeo.clone();
    leftGeo.translate(-0.044, 0, 0);
    const rightGeo = wingGeo.clone();
    rightGeo.translate(0.044, 0, 0);
    wingGeo.dispose();

    const bodyGeo = new THREE.CylinderGeometry(0.0032, 0.0025, 0.06, 6);
    bodyGeo.rotateX(Math.PI / 2);

    const leftMat = new THREE.MeshBasicMaterial({
      map: leftTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
      opacity: 0,
      depthWrite: false,
    });
    const rightMat = new THREE.MeshBasicMaterial({
      map: rightTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
      opacity: 0,
      depthWrite: false,
    });
    const bodyMat = new THREE.MeshBasicMaterial({
      color: '#3a2216',
      transparent: true,
      opacity: 0,
    });

    this.disposables.push(leftGeo, rightGeo, bodyGeo, leftMat, rightMat, bodyMat);

    // Anchored at upper-left & upper-right sides like v.1.mp4
    const anchors = [
      new THREE.Vector3(-1.12, 0.36, 0.88),
      new THREE.Vector3(1.15, 0.52, 0.86),
      new THREE.Vector3(-0.88, 0.72, 0.78),
      new THREE.Vector3(0.92, 0.12, 0.9),
    ];

    for (let i = 0; i < count; i++) {
      const bfGroup = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, bodyMat);

      const leftWingPivot = new THREE.Group();
      const leftMesh = new THREE.Mesh(leftGeo, leftMat);
      leftWingPivot.add(leftMesh);

      const rightWingPivot = new THREE.Group();
      const rightMesh = new THREE.Mesh(rightGeo, rightMat);
      rightWingPivot.add(rightMesh);

      bfGroup.add(body, leftWingPivot, rightWingPivot);
      bfGroup.scale.setScalar(0.84 + (i % 2) * 0.14);
      this.group.add(bfGroup);

      const anchor = anchors[i % anchors.length].clone();
      this.butterflies.push({
        group: bfGroup,
        leftWingPivot,
        rightWingPivot,
        anchor,
        ampX: 0.18 + (i % 3) * 0.06,
        ampY: 0.14 + (i % 2) * 0.06,
        ampZ: 0.1 + (i % 2) * 0.04,
        speed: 0.45 + (i % 3) * 0.1,
        flapSpeed: 5.8 + (i % 3) * 1.1,
        phase: i * 1.85,
      });
    }
  }

  private buildPetals(count: number, petalColor: string) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(-0.024, 0.028, 0, 0.064);
    shape.quadraticCurveTo(0.024, 0.028, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(shape);

    const petalMat = new THREE.MeshStandardMaterial({
      color: petalColor,
      emissive: '#d87b9e',
      emissiveIntensity: 0.12,
      roughness: 0.65,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.disposables.push(petalGeo, petalMat);

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(petalGeo, petalMat);
      const baseX = -1.6 + (i / Math.max(1, count - 1)) * 3.2 + ((i % 3) - 1) * 0.12;
      const startY = 1.35 + (i % 5) * 0.3;
      const baseZ = 0.42 + (i % 5) * 0.14;
      mesh.position.set(baseX, startY, baseZ);
      mesh.scale.setScalar(0.72 + (i % 3) * 0.18);
      this.group.add(mesh);

      this.petals.push({
        mesh,
        startY,
        baseX,
        baseZ,
        fallSpeed: 0.16 + (i % 4) * 0.045,
        swayFreq: 0.85 + (i % 3) * 0.3,
        phase: i * 0.82,
      });
    }
  }

  private buildSparkles(count: number, goldColor: string) {
    const geo = new THREE.PlaneGeometry(0.032, 0.032);
    const mat = new THREE.MeshBasicMaterial({
      color: goldColor,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.disposables.push(geo, mat);

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat.clone());
      this.disposables.push(mesh.material as THREE.Material);
      const basePos = new THREE.Vector3(
        -1.45 + ((i * 41) % 290) / 100,
        -0.7 + ((i * 53) % 210) / 100,
        0.35 + ((i * 19) % 85) / 100
      );
      mesh.position.copy(basePos);
      this.group.add(mesh);
      this.sparkles.push({
        mesh,
        basePos,
        speed: 1.2 + (i % 5) * 0.4,
        phase: i * 1.15,
      });
    }
  }

  public setVisibility(targetVisibility: number) {
    this.visibility = THREE.MathUtils.clamp(targetVisibility, 0, 1);
    this.group.visible = this.visibility > 0.01;
  }

  public update(elapsed: number, dt: number, reducedMotion: boolean) {
    if (this.visibility <= 0.01) return;

    const motionScale = reducedMotion ? 0.25 : 1;
    const t = elapsed * motionScale;

    this.bees.forEach((b, idx) => {
      if (idx === 0) {
        b.group.children.forEach((c) => {
          const mat = (c as THREE.Mesh).material as THREE.Material & { opacity: number };
          if (mat) {
            mat.opacity =
              c === b.leftWing || c === b.rightWing ? 0.72 * this.visibility : 0.95 * this.visibility;
          }
        });
      }
      const u = t * b.speed + b.phase;
      const nx = b.center.x + Math.sin(u) * b.radiusX;
      const ny = b.center.y + Math.sin(u * 1.65 + 0.5) * b.radiusY;
      const nz = b.center.z + Math.cos(u * 0.9) * b.radiusZ;

      const dx = nx - b.group.position.x;
      const dz = nz - b.group.position.z;
      b.group.position.set(nx, ny, nz);
      if (dx * dx + dz * dz > 1e-7) {
        b.group.rotation.y = Math.atan2(-dz, dx);
      }

      const flap = Math.sin(elapsed * 38 + b.phase) * 0.72;
      b.leftWing.rotation.z = 0.45 + flap;
      b.rightWing.rotation.z = 0.45 - flap;
    });

    this.butterflies.forEach((bf, idx) => {
      if (idx === 0) {
        const leftMat = (bf.leftWingPivot.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
        const rightMat = (bf.rightWingPivot.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
        const bodyMat = (bf.group.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial;
        leftMat.opacity = 0.94 * this.visibility;
        rightMat.opacity = 0.94 * this.visibility;
        bodyMat.opacity = 0.92 * this.visibility;
      }

      const u = t * bf.speed + bf.phase;
      const nx = bf.anchor.x + Math.sin(u) * bf.ampX;
      const ny = bf.anchor.y + Math.sin(u * 1.6 + 0.7) * bf.ampY;
      const nz = bf.anchor.z + Math.cos(u * 0.85) * bf.ampZ;

      const vx = nx - bf.group.position.x;
      const vz = nz - bf.group.position.z;
      bf.group.position.set(nx, ny, nz);
      if (vx * vx + vz * vz > 1e-7) {
        bf.group.rotation.y = Math.atan2(vx, vz);
      }
      bf.group.rotation.x = 0.25 + Math.sin(u * 1.4) * 0.14;

      const flapAngle = 0.2 + Math.sin(elapsed * bf.flapSpeed + bf.phase) * 0.62;
      bf.leftWingPivot.rotation.y = flapAngle;
      bf.rightWingPivot.rotation.y = -flapAngle;
    });

    this.petals.forEach((p, idx) => {
      if (idx === 0) {
        const mat = p.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = 0.8 * this.visibility;
      }
      p.mesh.position.y -= p.fallSpeed * dt * motionScale;
      if (p.mesh.position.y < -1.45) {
        p.mesh.position.y = p.startY;
      }
      p.mesh.position.x = p.baseX + Math.sin(t * p.swayFreq + p.phase) * 0.18;
      p.mesh.position.z = p.baseZ + Math.cos(t * 0.7 + p.phase) * 0.08;
      p.mesh.rotation.x += dt * 0.65 * motionScale;
      p.mesh.rotation.z += dt * 0.5 * motionScale;
    });

    this.sparkles.forEach((s) => {
      const pulse = 0.3 + 0.7 * Math.max(0, Math.sin(elapsed * s.speed + s.phase));
      const mat = s.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = pulse * 0.55 * this.visibility;
      s.mesh.scale.setScalar(0.6 + pulse * 0.6);
      s.mesh.position.y = s.basePos.y + Math.sin(t * 0.8 + s.phase) * 0.05;
    });
  }

  public dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}
