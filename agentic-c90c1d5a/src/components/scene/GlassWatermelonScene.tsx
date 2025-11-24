"use client";

import { useCallback } from "react";
import { Environment, OrbitControls, Stats } from "@react-three/drei";
import { GlassWatermelon } from "@/components/scene/GlassWatermelon";
import { WoodenBoard } from "@/components/scene/WoodenBoard";
import { KnifeHand } from "@/components/scene/KnifeHand";
import { SceneLighting } from "@/components/scene/SceneLighting";
import { Shards } from "@/components/scene/Shards";
import { CameraRig } from "@/components/scene/camera/CameraRig";
import { SliceSoundscape } from "@/components/scene/SliceSoundscape";

type GlassWatermelonSceneProps = {
  onAudioReady: () => void;
  audioReady: boolean;
};

export function GlassWatermelonScene({ onAudioReady, audioReady }: GlassWatermelonSceneProps) {
  const handlePointerDown = useCallback(() => {
    onAudioReady();
  }, [onAudioReady]);

  return (
    <group onPointerDown={handlePointerDown}>
      <color attach="background" args={["#040404"]} />
      <fog attach="fog" args={["#040404", 4.5, 10]} />
      <CameraRig />
      <SceneLighting />
      <WoodenBoard />
      <GlassWatermelon />
      <KnifeHand />
      <Shards />
      <SliceSoundscape audioReady={audioReady} />
      <Environment preset="studio" />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableRotate={false}
        target={[0, 0.2, 0]}
      />
      <Stats className="hidden" />
    </group>
  );
}
