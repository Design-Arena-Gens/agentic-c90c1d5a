"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Shape,
  Vector3,
} from "three";
import { SLICE_ONE_START, eased, loopedTime, sliceProgress } from "@/components/scene/timeline";

const bladeMaterial = new MeshStandardMaterial({
  color: new Color("#d8dde5"),
  metalness: 0.92,
  roughness: 0.12,
});

const handleMaterial = new MeshStandardMaterial({
  color: new Color("#1f1f24"),
  roughness: 0.35,
  metalness: 0.1,
});

const skinMaterial = new MeshStandardMaterial({
  color: new Color("#f7c7a3"),
  roughness: 0.55,
  metalness: 0.05,
});

function createBladeGeometry() {
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.04, 0.02);
  shape.lineTo(1.18, 0.04);
  shape.lineTo(1.25, 0);
  shape.lineTo(1.18, -0.04);
  shape.lineTo(0.04, -0.02);
  shape.lineTo(0, 0);

  return new ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.016,
    bevelSegments: 1,
  });
}

const bladeGeometry = createBladeGeometry();

export function KnifeHand() {
  const { clock } = useThree();

  const group = useRef<Group>(null!);
  const knife = useRef<Group>(null!);
  const wrist = useRef<Group>(null!);
  const fingers = useRef<Array<Mesh>>([]);

  const fingerSegments = useMemo(() => [0.12, 0.1, 0.09, 0.08], []);

  useFrame(() => {
    const elapsed = loopedTime(clock.getElapsedTime());
    const first = sliceProgress(elapsed, 1);
    const second = sliceProgress(elapsed, 2);

    const firstEase = eased(first);
    const secondEase = eased(second);

    const retreat = Math.max(0, Math.min(1, (elapsed - (SLICE_ONE_START + 2.5)) / 0.8));

    if (group.current) {
      const basePos = new Vector3(0.68, 1.2, 1.42);
      const downstroke = firstEase * 0.9 + Math.max(0, secondEase * 0.25 - retreat * 0.15);
      const depth = firstEase * 1.55 + Math.max(0, secondEase * 1.35);

      group.current.position.set(
        basePos.x - firstEase * 0.22 + secondEase * 0.15,
        basePos.y - downstroke,
        basePos.z - depth
      );

      const wristRoll = -0.9 + firstEase * 0.25 - secondEase * 0.22;
      group.current.rotation.set(
        wristRoll,
        Math.PI * 1.02,
        0.36 - firstEase * 0.4 + secondEase * 0.3
      );
    }

    if (knife.current) {
      const ripple = Math.sin(elapsed * 4) * 0.02;
      knife.current.rotation.set(-Math.PI / 2 + ripple, 0, 0);
    }

    if (wrist.current) {
      wrist.current.rotation.set(0.35 - firstEase * 0.18 + secondEase * 0.22, 0, 0);
    }

    fingers.current.forEach((finger, idx) => {
      const press = eased(first * (0.6 + idx * 0.1));
      const tension = eased(second * (0.4 + idx * 0.08));
      finger.rotation.x = -0.6 - press * 0.5 - tension * 0.35;
    });
  });

  return (
    <group ref={group}>
      <group ref={knife} position={[-0.15, -0.1, -0.05]}>
        <mesh geometry={bladeGeometry} material={bladeMaterial} castShadow />
        <mesh position={[0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <boxGeometry args={[0.22, 0.14, 0.16]} />
          <primitive object={handleMaterial} attach="material" />
        </mesh>
        <mesh position={[-0.05, 0, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.048, 0.26, 24]} />
          <primitive object={handleMaterial} attach="material" />
        </mesh>
      </group>

      <group ref={wrist} position={[0.08, -0.24, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.22, 0.18]} />
          <primitive object={skinMaterial} attach="material" />
        </mesh>

        <mesh position={[0, -0.16, 0]} castShadow>
          <boxGeometry args={[0.46, 0.32, 0.26]} />
          <primitive object={skinMaterial} attach="material" />
        </mesh>

        <group position={[0.24, -0.06, 0.08]} rotation={[0, 0.4, 0]}>
          {fingerSegments.map((length, idx) => (
            <mesh
              key={idx}
              ref={(node) => {
                if (node) {
                  fingers.current[idx] = node;
                }
              }}
              position={[idx * 0.07, -idx * 0.015, 0]}
              castShadow
            >
              <boxGeometry args={[length, 0.08, 0.12]} />
              <primitive object={skinMaterial} attach="material" />
            </mesh>
          ))}
        </group>

        <mesh position={[0.22, -0.12, -0.12]} rotation={[0, -0.45, 0]} castShadow>
          <boxGeometry args={[0.32, 0.1, 0.12]} />
          <primitive object={skinMaterial} attach="material" />
        </mesh>
      </group>
    </group>
  );
}
