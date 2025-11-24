"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  Plane,
  SphereGeometry,
  Vector3,
} from "three";
import { SLICE_ONE_START, eased, loopedTime, sliceProgress } from "@/components/scene/timeline";

const RADIUS = 0.92;
const SLICE_ONE_THICKNESS = 0.22;
const SLICE_TWO_THICKNESS = 0.18;
const INTERNAL_GLOW = 0.45;

const sphereGeometry = new SphereGeometry(RADIUS, 96, 96);

export function GlassWatermelon() {
  const { clock } = useThree();

  const bodyMaterial = useRef<MeshPhysicalMaterial | null>(null);
  const sliceOneMaterial = useRef<MeshPhysicalMaterial | null>(null);
  const sliceTwoMaterial = useRef<MeshPhysicalMaterial | null>(null);

  const sliceOneGroup = useRef<Mesh>(null!);
  const sliceTwoGroup = useRef<Mesh>(null!);

  const fruitBody = useRef<Mesh>(null!);

  const planeBodyFront = useRef(new Plane(new Vector3(0, 0, 1), -RADIUS));
  const planeBodySecond = useRef(new Plane(new Vector3(0, 0, -1), RADIUS));

  const planeSliceOneFront = useRef(new Plane(new Vector3(0, 0, 1), -RADIUS));
  const planeSliceOneBack = useRef(new Plane(new Vector3(0, 0, -1), RADIUS - SLICE_ONE_THICKNESS));

  const planeSliceTwoFront = useRef(new Plane(new Vector3(0, 0, 1), -RADIUS + SLICE_ONE_THICKNESS));
  const planeSliceTwoBack = useRef(
    new Plane(new Vector3(0, 0, -1), RADIUS - SLICE_ONE_THICKNESS - SLICE_TWO_THICKNESS)
  );

  useEffect(() => {
    const materialRefs = [bodyMaterial, sliceOneMaterial, sliceTwoMaterial];
    materialRefs.forEach((ref) => {
      if (ref.current) {
        ref.current.clipShadows = true;
      }
    });
  }, []);

  useFrame(() => {
    const elapsed = loopedTime(clock.getElapsedTime());
    const progressOne = sliceProgress(elapsed, 1);
    const progressTwo = sliceProgress(elapsed, 2);

    const easedOne = eased(progressOne);
    const easedTwo = eased(progressTwo);

    const knifeOneDepth = MathUtils.lerp(RADIUS, RADIUS - 0.6, easedOne);
    const sliceOneBack = knifeOneDepth - SLICE_ONE_THICKNESS;

    const knifeTwoDepth = MathUtils.lerp(
      RADIUS - SLICE_ONE_THICKNESS,
      RADIUS - SLICE_ONE_THICKNESS - 0.52,
      easedTwo
    );
    const sliceTwoBack = knifeTwoDepth - SLICE_TWO_THICKNESS;

    planeSliceOneFront.current.constant = -knifeOneDepth;
    planeSliceOneBack.current.constant = sliceOneBack;
    planeBodyFront.current.constant = -sliceOneBack;

    planeSliceTwoFront.current.constant = -knifeTwoDepth;
    planeSliceTwoBack.current.constant = sliceTwoBack;
    planeBodySecond.current.constant = MathUtils.lerp(RADIUS, sliceTwoBack, easedTwo);

    if (bodyMaterial.current) {
      bodyMaterial.current.clippingPlanes = [planeBodyFront.current, planeBodySecond.current];
      bodyMaterial.current.needsUpdate = true;
    }
    if (sliceOneMaterial.current) {
      sliceOneMaterial.current.clippingPlanes = [
        planeSliceOneFront.current,
        planeSliceOneBack.current,
      ];
      sliceOneMaterial.current.clipIntersection = true;
      sliceOneMaterial.current.needsUpdate = true;
    }
    if (sliceTwoMaterial.current) {
      sliceTwoMaterial.current.clippingPlanes = [
        planeSliceTwoFront.current,
        planeSliceTwoBack.current,
      ];
      sliceTwoMaterial.current.clipIntersection = true;
      sliceTwoMaterial.current.needsUpdate = true;
    }

    const sliceOneRelease = Math.max(0, progressOne - 0.35);
    const sliceTwoRelease = Math.max(0, progressTwo - 0.28);

    if (sliceOneGroup.current) {
      sliceOneGroup.current.position.set(0, sliceOneRelease * 0.15, sliceOneRelease * 1.1);
      sliceOneGroup.current.rotation.set(
        -0.25 * sliceOneRelease,
        0.35 * eased(sliceOneRelease),
        0.1 * sliceOneRelease
      );
    }

    if (sliceTwoGroup.current) {
      sliceTwoGroup.current.position.set(0.08 * sliceTwoRelease, sliceTwoRelease * 0.1, sliceTwoRelease * 0.46);
      sliceTwoGroup.current.rotation.set(
        -0.15 * sliceTwoRelease,
        -0.25 * eased(sliceTwoRelease),
        -0.1 * sliceTwoRelease
      );
    }

    if (fruitBody.current) {
      const breathing = Math.sin((elapsed - SLICE_ONE_START * 0.3) * 0.8) * 0.003;
      fruitBody.current.scale.setScalar(1 + breathing);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <mesh ref={fruitBody} geometry={sphereGeometry} castShadow>
        <meshPhysicalMaterial
          ref={bodyMaterial}
          thickness={0.6}
          transmission={1}
          transparent
          roughness={0.18}
          metalness={0.05}
          reflectivity={0.95}
          ior={1.46}
          attenuationDistance={0.48}
          attenuationColor="#fbffe5"
          color="#e2ffcf"
        />
      </mesh>

      <mesh ref={sliceOneGroup} geometry={sphereGeometry} castShadow>
        <meshPhysicalMaterial
          ref={sliceOneMaterial}
          thickness={0.58}
          transmission={1}
          transparent
          roughness={0.2}
          metalness={0.03}
          ior={1.47}
          attenuationDistance={0.35}
          attenuationColor="#fbffe5"
          color="#f8ffda"
        />
      </mesh>

      <mesh ref={sliceTwoGroup} geometry={sphereGeometry} castShadow>
        <meshPhysicalMaterial
          ref={sliceTwoMaterial}
          thickness={0.55}
          transmission={1}
          transparent
          roughness={0.18}
          metalness={0.04}
          ior={1.47}
          attenuationDistance={0.4}
          attenuationColor="#f7ffe2"
          color="#f4ffc7"
        />
      </mesh>

      <mesh position={[0, -0.05, 0]} scale={[0.8, 0.8, 0.8]}>
        <sphereGeometry args={[RADIUS * 0.7, 64, 64]} />
        <meshPhongMaterial
          color="#f7ffd7"
          emissive="#c4ff74"
          emissiveIntensity={INTERNAL_GLOW}
          transparent
          opacity={0.08}
        />
      </mesh>
    </group>
  );
}
