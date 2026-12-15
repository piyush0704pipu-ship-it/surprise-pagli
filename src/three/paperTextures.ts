import * as THREE from 'three';
import type { ExperienceConfig } from '../config/experience';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not create 2D canvas context');
  }
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function drawPaperFibers(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  density = 1800,
  alpha = 0.04
) {
  for (let i = 0; i < density; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const len = 3 + Math.random() * 14;
    const ang = Math.random() * Math.PI * 2;
    ctx.strokeStyle =
      i % 2 === 0
        ? `rgba(110, 74, 48, ${alpha * (0.4 + Math.random() * 0.6)})`
        : `rgba(255, 246, 232, ${alpha * 1.15})`;
    ctx.lineWidth = 0.6 + Math.random() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
}

export function createPaperBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  const img = ctx.getImageData(0, 0, 512, 512);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = 128 + (Math.random() - 0.5) * 30;
    data[i] = n;
    data[i + 1] = n;
    data[i + 2] = n;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  drawPaperFibers(ctx, 512, 512, 1500, 0.13);
  return toTexture(canvas, false);
}

/**
 * Outer cover textures built directly from supplied Image 04
 * (`04_maroon_lotus_card_cover_design.jpg`) without stretching or cropping
 * away its top-left buds, top-right mandala, or bottom-right lotuses.
 */
export function createOuterCoverTexture(
  side: 'left' | 'right',
  config: ExperienceConfig
): THREE.CanvasTexture {
  const w = 768;
  const h = 1024;
  const [canvas, ctx] = makeCanvas(w, h);
  const tex = toTexture(canvas);

  const paintCover = (img?: HTMLImageElement) => {
    // Deep maroon base matching Image 04
    const baseGrad = ctx.createLinearGradient(0, 0, w, h);
    baseGrad.addColorStop(0, '#440c14');
    baseGrad.addColorStop(0.5, '#3b0a12');
    baseGrad.addColorStop(1, '#2c060c');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    if (img && img.width > 0 && img.height > 0) {
      // Image 04 is 9:16 portrait. Preserve natural aspect ratio cleanly:
      // 1) Draw a subtly darkened mirrored texture band on left/right so 768px width is seamlessly maroon-textured
      const drawW = (h / img.height) * img.width; // ~576px
      const padX = (w - drawW) / 2;

      // Mirror center strip gently into side margins so no hard vertical seam exists
      ctx.save();
      ctx.globalAlpha = 0.86;
      ctx.drawImage(img, 0, 0, img.width * 0.25, img.height, 0, 0, padX + 36, h);
      ctx.drawImage(
        img,
        img.width * 0.75,
        0,
        img.width * 0.25,
        img.height,
        w - padX - 36,
        0,
        padX + 36,
        h
      );
      ctx.restore();

      // 2) Draw the full original Image 04 artwork unstretched at exact aspect ratio
      //    anchored so left buds + right mandala/lotuses stay cleanly framed
      ctx.drawImage(img, 0, 0, img.width * 0.48, img.height, 0, 0, drawW * 0.48, h);
      ctx.drawImage(
        img,
        img.width * 0.48,
        0,
        img.width * 0.52,
        img.height,
        w - drawW * 0.52,
        0,
        drawW * 0.52,
        h
      );
      // Fill narrow central maroon seam seamlessly from middle of Image 04
      const seamX = drawW * 0.48 - 2;
      const seamW = w - drawW + 4;
      if (seamW > 0) {
        ctx.drawImage(img, img.width * 0.42, 0, img.width * 0.16, img.height, seamX, 0, seamW, h);
      }
    }

    drawPaperFibers(ctx, w, h, 1400, 0.03);

    // Restrained antique-gold Bengali double frame inside margins
    ctx.strokeStyle = 'rgba(220, 182, 110, 0.48)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(34, 34, w - 68, h - 68);
    ctx.strokeStyle = 'rgba(220, 182, 110, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(46, 46, w - 92, h - 92);

    // Traditional Bengali inscription placed cleanly in open maroon center
    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(18, 2, 5, 0.85)';
    ctx.shadowBlur = 14;

    if (side === 'right') {
      // Subtle lotus dot divider
      ctx.fillStyle = 'rgba(231, 194, 120, 0.88)';
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.46, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = config.palette.antiqueCream;
      ctx.font = '600 46px "Tiro Bangla", "Noto Serif Bengali", serif';
      ctx.fillText(config.coverRightTitle, w / 2, h * 0.53);

      ctx.fillStyle = '#efd6b4';
      ctx.font = '500 25px "Noto Serif Bengali", "Hind Siliguri", serif';
      ctx.fillText(config.coverRightSubtitle, w / 2, h * 0.59);
    } else {
      ctx.fillStyle = 'rgba(251, 241, 223, 0.86)';
      ctx.font = '500 32px "Tiro Bangla", "Noto Serif Bengali", serif';
      ctx.fillText(config.coverLeftSubtitle, w / 2, h * 0.52);
    }
    ctx.restore();

    // Spine edge crease shadow
    const spineSideX = side === 'left' ? w : 0;
    const spineGrad = ctx.createLinearGradient(
      spineSideX,
      0,
      side === 'left' ? w - 42 : 42,
      0
    );
    spineGrad.addColorStop(0, 'rgba(15, 2, 5, 0.45)');
    spineGrad.addColorStop(1, 'rgba(15, 2, 5, 0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(side === 'left' ? w - 42 : 0, 0, 42, h);

    tex.needsUpdate = true;
  };

  paintCover();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => paintCover(img);
  img.src = config.assets.cardCoverTexture;

  return tex;
}

/**
 * Inside cover panels surrounding the flower boy pop-up, using the two
 * supplied vintage parchment designs at their original aspect ratio without
 * mirroring or cropping decorative elements (lanterns, pink lotuses, borders).
 */
export function createInnerCardTexture(
  side: 'left' | 'right',
  config: ExperienceConfig
): THREE.CanvasTexture {
  const w = 768;
  const h = 1024;
  const [canvas, ctx] = makeCanvas(w, h);
  const tex = toTexture(canvas);

  const paintInner = (img?: HTMLImageElement) => {
    // Deep wine-maroon card base matching the romantic vintage aesthetic
    const maroonGrad = ctx.createLinearGradient(0, 0, w, h);
    maroonGrad.addColorStop(0, '#4d111d');
    maroonGrad.addColorStop(0.5, '#3b0b14');
    maroonGrad.addColorStop(1, '#2f0710');
    ctx.fillStyle = maroonGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle outer antique-gold hairline border on the card wing
    ctx.strokeStyle = 'rgba(201, 155, 77, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    if (img && img.width > 0 && img.height > 0) {
      // Fit the entire parchment design cleanly inside the panel preserving exact aspect ratio
      const padY = 28;
      const padOuter = 44;
      const availH = h - padY * 2;
      const availW = w - padOuter * 2;
      const scale = Math.min(availW / img.width, availH / img.height);
      const drawW = Math.round(img.width * scale);
      const drawH = Math.round(img.height * scale);

      // Anchor slightly toward outer wing edge so spine-side lotus stays clear of pop-up boy
      const drawX = side === 'left' ? padOuter : w - padOuter - drawW;
      const drawY = Math.round((h - drawH) / 2);

      // Soft physical paper drop shadow on the maroon card wing
      ctx.save();
      ctx.shadowColor = 'rgba(12, 2, 5, 0.58)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = side === 'left' ? 4 : -4;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#3b0b14';
      ctx.fillRect(drawX, drawY, drawW, drawH);
      ctx.restore();

      // Draw original uploaded parchment image uncropped and unmirrored
      ctx.drawImage(img, 0, 0, img.width, img.height, drawX, drawY, drawW, drawH);

      // Crisp antique-gold inset border framing the parchment panel
      ctx.strokeStyle = 'rgba(201, 155, 77, 0.62)';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX - 1, drawY - 1, drawW + 2, drawH + 2);
    }

    drawPaperFibers(ctx, w, h, 900, 0.025);

    // Gentle spine crease shadow strictly near the spine edge
    const spineX = side === 'left' ? w : 0;
    const crease = ctx.createLinearGradient(spineX, 0, side === 'left' ? w - 46 : 46, 0);
    crease.addColorStop(0, 'rgba(18, 4, 7, 0.36)');
    crease.addColorStop(1, 'rgba(18, 4, 7, 0)');
    ctx.fillStyle = crease;
    ctx.fillRect(side === 'left' ? w - 46 : 0, 0, 46, h);

    tex.needsUpdate = true;
  };

  paintInner();

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => paintInner(img);
  img.src =
    side === 'left' ? config.assets.leftParchmentPanel : config.assets.rightParchmentPanel;

  return tex;
}

/**
 * Deep wine-maroon bookbinding spine texture with subtle gold fillets.
 */
export function createSpineTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 1024);
  const grad = ctx.createLinearGradient(0, 0, 128, 0);
  grad.addColorStop(0, '#360912');
  grad.addColorStop(0.5, '#541522');
  grad.addColorStop(1, '#360912');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 1024);

  // Subtle gold embossed spine bands
  ctx.fillStyle = 'rgba(201, 155, 77, 0.55)';
  ctx.fillRect(14, 48, 100, 4);
  ctx.fillRect(14, 972, 100, 4);

  drawPaperFibers(ctx, 128, 1024, 500, 0.04);
  return toTexture(canvas);
}

/**
 * Loads the derived transparent cutout of the actual flower boy from Video 01.
 */
export function loadFlowerBoyCutoutTexture(
  url: string,
  onReady?: () => void
): THREE.Texture {
  const loader = new THREE.TextureLoader();
  const tex = loader.load(url, () => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    onReady?.();
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Delicate golden-amber & dark-ink butterfly wing texture matching Video 01 (`v.1.mp4`).
 */
export function createButterflyWingTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.save();
  if (side === 'left') {
    ctx.translate(256, 0);
    ctx.scale(-1, 1);
  }

  // Forewing
  const foreGrad = ctx.createRadialGradient(35, 118, 10, 120, 92, 145);
  foreGrad.addColorStop(0, 'rgba(232, 166, 56, 0.96)');
  foreGrad.addColorStop(0.65, 'rgba(246, 198, 92, 0.92)');
  foreGrad.addColorStop(1, 'rgba(62, 38, 22, 0.94)');
  ctx.fillStyle = foreGrad;
  ctx.beginPath();
  ctx.moveTo(10, 124);
  ctx.bezierCurveTo(32, 34, 152, 8, 224, 34);
  ctx.bezierCurveTo(244, 72, 206, 134, 132, 142);
  ctx.lineTo(10, 124);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c1910';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Hindwing
  const hindGrad = ctx.createRadialGradient(32, 140, 8, 105, 175, 125);
  hindGrad.addColorStop(0, 'rgba(228, 156, 48, 0.95)');
  hindGrad.addColorStop(0.7, 'rgba(244, 192, 86, 0.9)');
  hindGrad.addColorStop(1, 'rgba(54, 32, 18, 0.92)');
  ctx.fillStyle = hindGrad;
  ctx.beginPath();
  ctx.moveTo(10, 128);
  ctx.bezierCurveTo(90, 132, 200, 148, 208, 198);
  ctx.bezierCurveTo(192, 238, 92, 236, 36, 188);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Delicate veins
  ctx.strokeStyle = 'rgba(42, 24, 14, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, 122);
  ctx.quadraticCurveTo(105, 78, 184, 54);
  ctx.moveTo(14, 124);
  ctx.quadraticCurveTo(100, 108, 178, 102);
  ctx.moveTo(14, 132);
  ctx.quadraticCurveTo(96, 162, 164, 192);
  ctx.stroke();

  ctx.restore();
  return toTexture(canvas);
}

/**
 * Folded antique-cream & maroon Bengali envelope texture emerging from the shoulder bag.
 */
export function createMiniLetterTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(280, 210);
  const grad = ctx.createLinearGradient(0, 0, 280, 210);
  grad.addColorStop(0, '#f7ebd4');
  grad.addColorStop(1, '#e8cfa4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 280, 210);

  // Traditional maroon floral border
  ctx.strokeStyle = '#6d2030';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 268, 198);
  ctx.strokeStyle = '#c99b4d';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, 256, 186);

  // Diagonal origami corner folds matching Video 03
  ctx.strokeStyle = 'rgba(94, 60, 40, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(12, 12);
  ctx.lineTo(140, 118);
  ctx.lineTo(268, 12);
  ctx.moveTo(12, 198);
  ctx.lineTo(106, 92);
  ctx.moveTo(268, 198);
  ctx.lineTo(174, 92);
  ctx.stroke();

  // Front triangular tuck flap
  ctx.fillStyle = '#f3e3c6';
  ctx.beginPath();
  ctx.moveTo(46, 12);
  ctx.lineTo(234, 12);
  ctx.lineTo(140, 128);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6d2030';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Maroon wax seal
  ctx.fillStyle = '#6d2030';
  ctx.beginPath();
  ctx.arc(140, 118, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e7c278';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#fbf1df';
  ctx.font = 'bold 16px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('♥', 140, 119);

  return toTexture(canvas);
}
