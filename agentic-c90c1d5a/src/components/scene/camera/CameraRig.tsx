"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MathUtils, Vector3 } from "three";
import { SLICE_ONE_START, SLICE_TWO_START, TOTAL_DURATION, eased, loopedTime } from "@/components/scene/timeline";

const basePosition = new Vector3(0, 0.6, 3.6);
const baseTarget = new Vector3(0, 0.2, 0);

export function CameraRig() {
  const { camera, clock } = useThree();
  const focus = useRef(baseTarget.clone());

  const sway = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const elapsed = loopedTime(clock.getElapsedTime());
    const sliceOneEase = eased(MathUtils.clamp((elapsed - SLICE_ONE_START) / 2.2, 0, 1));
    const sliceTwoEase = eased(MathUtils.clamp((elapsed - SLICE_TWO_START) / 2.1, 0, 1));

    const cinematicArc = Math.sin((elapsed / TOTAL_DURATION) * Math.PI * 2) * 0.2;

    sway.set(
      Math.sin(elapsed * 0.18) * 0.04 + cinematicArc * 0.08,
      Math.sin(elapsed * 0.12) * 0.02,
      0
    );

    const zoomIn = 0.35 * sliceOneEase + 0.45 * sliceTwoEase;

    camera.position.lerp(
      basePosition.clone().add(new Vector3(-0.18 * sliceOneEase, 0.05 * sliceTwoEase, -zoomIn)),
      0.05
    );

    camera.position.add(sway);

    focus.current.lerp(baseTarget.clone().add(new Vector3(0.05 * sliceTwoEase, 0.03 * sliceOneEase, 0)), 0.08);

    camera.lookAt(focus.current);
  });

  return null;
}
