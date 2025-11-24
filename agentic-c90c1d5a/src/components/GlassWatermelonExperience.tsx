"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useState } from "react";
import { GlassWatermelonScene } from "@/components/scene/GlassWatermelonScene";

export function GlassWatermelonExperience() {
  const [audioReady, setAudioReady] = useState(false);

  return (
    <div className="flex w-full max-w-5xl flex-col items-center gap-4">
      <div
        className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-neutral-900 shadow-[0_35px_120px_-35px_rgba(0,0,0,0.8)]"
        onClick={() => setAudioReady(true)}
        onPointerDown={() => setAudioReady(true)}
      >
        <Canvas
          frameloop="always"
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: false, toneMappingExposure: 1.1, localClippingEnabled: true }}
          camera={{ position: [0, 0.6, 3.6], fov: 38, near: 0.1, far: 20 }}
        >
          <Suspense fallback={null}>
            <GlassWatermelonScene
              onAudioReady={() => setAudioReady(true)}
              audioReady={audioReady}
            />
          </Suspense>
        </Canvas>
        {!audioReady && (
          <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/40 via-black/5 to-transparent pb-4">
            <span className="rounded-full border border-white/20 bg-black/60 px-5 py-2 text-xs font-semibold uppercase tracking-[0.35em] text-white/80">
              Tap To Enable ASMR Audio
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
