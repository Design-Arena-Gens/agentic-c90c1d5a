"use client";

import { useMemo } from "react";

export function SceneLighting() {
  const keyColor = useMemo(() => [1, 0.98, 0.9] as const, []);
  const rimColor = useMemo(() => [0.6, 0.8, 1] as const, []);

  return (
    <>
      <ambientLight intensity={0.2} />
      <spotLight
        color={keyColor}
        intensity={1.8}
        angle={0.7}
        penumbra={0.7}
        position={[2.1, 3.2, 3.5]}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <spotLight
        color={rimColor}
        intensity={1.4}
        angle={0.6}
        penumbra={0.4}
        position={[-3.2, 2.6, -1.5]}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <rectAreaLight
        intensity={15}
        width={2.4}
        height={1.4}
        position={[0, 1.8, 2.2]}
        lookAt={[0, 0.4, 0]}
      />
      <pointLight position={[0, 0.8, 1.2]} intensity={0.6} color={[1, 0.7, 0.5]} />
    </>
  );
}
