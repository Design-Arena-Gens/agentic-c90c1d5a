"use client";

import { useMemo } from "react";
import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace } from "three";

function createWoodTexture() {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, "#5c3b1f");
  gradient.addColorStop(0.3, "#7a5231");
  gradient.addColorStop(0.6, "#5a3a1d");
  gradient.addColorStop(1, "#8a5f3a");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(0,0,0,0.2)";
  ctx.lineWidth = 6;
  for (let i = 0; i < 10; i += 1) {
    const y = (i / 10) * canvas.height + Math.sin(i * 0.8) * 12;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      canvas.width * 0.25,
      y + Math.sin(i * 0.3) * 24,
      canvas.width * 0.75,
      y - Math.cos(i * 0.4) * 18,
      canvas.width,
      y + Math.sin(i * 0.2) * 10
    );
    ctx.stroke();
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function WoodenBoard() {
  const texture = useMemo(() => createWoodTexture(), []);

  return (
    <mesh position={[0, -0.42, 0]} castShadow receiveShadow>
      <boxGeometry args={[3.2, 0.14, 1.9]} />
      <meshStandardMaterial
        map={texture ?? undefined}
        color={texture ? undefined : new Color("#6f4a2c")}
        roughness={0.65}
        metalness={0.05}
      />
    </mesh>
  );
}
