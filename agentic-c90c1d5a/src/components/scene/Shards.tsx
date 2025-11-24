"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Color, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { eased, loopedTime, sliceProgress } from "@/components/scene/timeline";

function createRng(seed: number) {
  let t = seed + 0x6d2b79f5;
  return () => {
    t |= 0;
    t = t + 0x6d2b79f5 | 0;
    let x = t ^ (t >>> 15);
    x = Math.imul(x, 1 | x);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

type Shard = {
  slice: 1 | 2;
  spawnDelay: number;
  origin: Vector3;
  velocity: Vector3;
  rotation: Vector3;
  spin: Vector3;
  activeAt: number | null;
  position: Vector3;
  rotationState: Euler;
  quaternion: Quaternion;
  scale: Vector3;
};

const shardCount = 140;
const boardHeight = -0.35;

export function Shards() {
  const { clock } = useThree();
  const mesh = useRef<InstancedMesh>(null!);

  const shards = useMemo<Shard[]>(
    () =>
      Array.from({ length: shardCount }, (_, index) => {
        const slice = index % 2 === 0 ? 1 : 2;
        const spread = slice === 1 ? 0.55 : 0.35;
        const rand = createRng(index * 1391 + 17);
        const centered = () => rand() - 0.5;

        return {
          slice: slice as 1 | 2,
          spawnDelay: rand() * 0.35,
          origin: new Vector3(
            centered() * 0.32,
            0.12 + rand() * 0.1,
            slice === 1 ? 0.4 + rand() * spread : 0.1 + rand() * spread
          ),
          velocity: new Vector3(
            centered() * (slice === 1 ? 0.8 : 0.6),
            0.6 + rand() * 0.4,
            centered() * (slice === 1 ? 1.2 : 0.8)
          ),
          rotation: new Vector3(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI),
          spin: new Vector3(
            centered() * 6,
            centered() * 8,
            centered() * 5
          ),
          activeAt: null,
          position: new Vector3(),
          rotationState: new Euler(),
          quaternion: new Quaternion(),
          scale: new Vector3(
            0.045 + rand() * 0.035,
            0.012 + rand() * 0.02,
            0.015 + rand() * 0.03
          ),
        };
      }),
    []
  );

  const dummy = useMemo(() => new Matrix4(), []);

  useFrame(() => {
    const elapsed = loopedTime(clock.getElapsedTime());
    const progressOne = sliceProgress(elapsed, 1);
    const progressTwo = sliceProgress(elapsed, 2);

    shards.forEach((shard, index) => {
      if (shard.slice === 1) {
        const trigger = eased(progressOne);
        if (trigger > 0.6 && shard.activeAt === null) {
          shard.activeAt = elapsed + shard.spawnDelay - 0.2;
        }
      } else {
        const trigger = eased(progressTwo);
        if (trigger > 0.55 && shard.activeAt === null) {
          shard.activeAt = elapsed + shard.spawnDelay - 0.15;
        }
      }

      if (shard.activeAt === null) {
        return;
      }

      const age = Math.max(0, elapsed - shard.activeAt);
      const gravity = 4.8;

      shard.position.set(
        shard.origin.x + shard.velocity.x * age,
        shard.origin.y + shard.velocity.y * age - 0.5 * gravity * age * age,
        shard.origin.z + shard.velocity.z * age
      );

      if (shard.position.y <= boardHeight) {
        shard.position.y = boardHeight;
        shard.velocity.set(0, 0, 0);
        shard.spin.multiplyScalar(0.2);
      }

      shard.rotationState.set(
        shard.rotation.x + shard.spin.x * age,
        shard.rotation.y + shard.spin.y * age,
        shard.rotation.z + shard.spin.z * age,
        "XYZ"
      );
      shard.quaternion.setFromEuler(shard.rotationState);

      dummy.compose(shard.position, shard.quaternion, shard.scale);

      mesh.current.setMatrixAt(index, dummy);
    });

    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, shardCount]} castShadow receiveShadow>
      <boxGeometry args={[1, 0.6, 0.2]} />
      <meshPhysicalMaterial
        color={new Color("#f9fffb")}
        roughness={0.05}
        metalness={0.2}
        transmission={0.9}
        transparent
        opacity={0.6}
      />
    </instancedMesh>
  );
}
