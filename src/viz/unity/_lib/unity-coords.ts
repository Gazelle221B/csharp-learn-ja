import * as THREE from 'three';
import type { VizPalette } from './theme';

const DEG2RAD = Math.PI / 180;

/**
 * Convert Unity left-handed position (X right, Y up, Z forward)
 * to Three.js right-handed position (X right, Y up, -Z forward).
 */
export function unityPos(x: number, y: number, z: number): THREE.Vector3 {
  return new THREE.Vector3(x, y, -z);
}

export function setUnityPos(obj: THREE.Object3D, x: number, y: number, z: number): void {
  obj.position.set(x, y, -z);
}

/**
 * Convert Unity intrinsic Z-X-Y Euler angles (degrees, left-handed)
 * into equivalent Three.js Euler (right-handed) under Z-reflection M = diag(1, 1, -1).
 * M * Ry_L(ey) * Rx_L(ex) * Rz_L(ez) * M = Ry_R(-ey) * Rx_R(-ex) * Rz_R(+ez).
 */
export function unityEulerDeg(rx: number, ry: number, rz: number): THREE.Euler {
  return new THREE.Euler(-rx * DEG2RAD, -ry * DEG2RAD, rz * DEG2RAD, 'YXZ');
}

export function setUnityEulerDeg(obj: THREE.Object3D, rx: number, ry: number, rz: number): void {
  obj.rotation.set(-rx * DEG2RAD, -ry * DEG2RAD, rz * DEG2RAD, 'YXZ');
}

export function threeWorldToUnity(v: THREE.Vector3): [number, number, number] {
  return [v.x, v.y, -v.z];
}

export function createLabelSprite(
  text: string,
  textColor: string,
  bgColor: string,
  borderColor?: string,
  scale = 0.55,
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const w = 160;
  const h = 64;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bgColor;
    const r = 14;
    ctx.beginPath();
    ctx.moveTo(r, 4);
    ctx.lineTo(w - r, 4);
    ctx.quadraticCurveTo(w - 4, 4, w - 4, r);
    ctx.lineTo(w - 4, h - r);
    ctx.quadraticCurveTo(w - 4, h - 4, w - r, h - 4);
    ctx.lineTo(r, h - 4);
    ctx.quadraticCurveTo(4, h - 4, 4, h - r);
    ctx.lineTo(4, r);
    ctx.quadraticCurveTo(4, 4, r, 4);
    ctx.closePath();
    ctx.fill();
    if (borderColor) {
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = textColor;
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scale * (w / h), scale, 1);
  sprite.renderOrder = 10;
  return sprite;
}

export interface UnityAxesHandle {
  group: THREE.Group;
  updateTheme(palette: VizPalette): void;
}

/**
 * Draws Unity's left-handed coordinate axes:
 * +X right (Red), +Y up (Green), +Z forward / away from viewer (Blue).
 */
export function createUnityAxesGizmo(
  length: number,
  palette: VizPalette,
  labelPrefix = '',
): UnityAxesHandle {
  const group = new THREE.Group();

  const xArrow = new THREE.ArrowHelper(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 0, 0),
    length,
    palette.axisXHex,
    length * 0.2,
    length * 0.1,
  );
  const yArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 0, 0),
    length,
    palette.axisYHex,
    length * 0.2,
    length * 0.1,
  );
  const zArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 0, -1), // Unity +Z maps to Three -Z
    new THREE.Vector3(0, 0, 0),
    length,
    palette.axisZHex,
    length * 0.2,
    length * 0.1,
  );

  group.add(xArrow, yArrow, zArrow);

  const labelOffset = length + 0.16;
  const labelScale = Math.max(0.2, Math.min(0.26, length * 0.16));

  let xLabel = createLabelSprite(`${labelPrefix}+X`, palette.axisX, palette.bg, palette.axisX, labelScale);
  let yLabel = createLabelSprite(`${labelPrefix}+Y`, palette.axisY, palette.bg, palette.axisY, labelScale);
  let zLabel = createLabelSprite(`${labelPrefix}+Z`, palette.axisZ, palette.bg, palette.axisZ, labelScale);

  xLabel.position.set(labelOffset, 0, 0);
  yLabel.position.set(0, labelOffset, 0);
  zLabel.position.set(0, 0, -labelOffset);
  group.add(xLabel, yLabel, zLabel);

  function disposeSprite(sprite: THREE.Sprite): void {
    group.remove(sprite);
    sprite.material.map?.dispose();
    sprite.material.dispose();
  }

  return {
    group,
    updateTheme(nextPalette: VizPalette) {
      xArrow.setColor(nextPalette.axisXHex);
      yArrow.setColor(nextPalette.axisYHex);
      zArrow.setColor(nextPalette.axisZHex);

      disposeSprite(xLabel);
      disposeSprite(yLabel);
      disposeSprite(zLabel);

      xLabel = createLabelSprite(`${labelPrefix}+X`, nextPalette.axisX, nextPalette.bg, nextPalette.axisX, labelScale);
      yLabel = createLabelSprite(`${labelPrefix}+Y`, nextPalette.axisY, nextPalette.bg, nextPalette.axisY, labelScale);
      zLabel = createLabelSprite(`${labelPrefix}+Z`, nextPalette.axisZ, nextPalette.bg, nextPalette.axisZ, labelScale);

      xLabel.position.set(labelOffset, 0, 0);
      yLabel.position.set(0, labelOffset, 0);
      zLabel.position.set(0, 0, -labelOffset);
      group.add(xLabel, yLabel, zLabel);
    },
  };
}
