"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAPABILITY_NODE_POSITIONS } from "./LaboratoryArchitecture";
import { universeState } from "./universe-state";
import type { UniverseSectionId } from "./universe-state";

type CameraShot = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
};

const SHOTS: Record<UniverseSectionId, CameraShot> = {
  hero: { pos: [-2.35, 2.55, 7.25], look: [-1.45, 2.25, 0], fov: 38 },
  identity: { pos: [2.45, 2.85, 6.4], look: [1.15, 2.35, 0], fov: 37 },
  industries: { pos: [1.4, 2.6, 5.2], look: [4.6, 1.6, -2.8], fov: 42 },
  projects: { pos: [0.6, 2.9, 2.4], look: [0.0, 2.4, -7.8], fov: 44 },
  capabilities: { pos: [-2.4, 2.8, 5.8], look: [-7.2, 2.4, 0.8], fov: 42 },
  growth: { pos: [-1.2, 2.7, 1.8], look: [-4.4, 1.8, -6.5], fov: 41 },
  knowledge: { pos: [1.6, 2.6, 6.4], look: [5.5, 2.2, 2.6], fov: 40 },
  experience: { pos: [3.2, 2.5, 4.8], look: [0.4, 2.3, -1.2], fov: 39 },
  contact: { pos: [2.35, 2.55, 7.8], look: [1.2, 2.25, 0], fov: 39 },
};

export function CinematicCamera({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const desiredPos = useRef(new THREE.Vector3(-1.45, 2.75, 7.6));
  const desiredLook = useRef(new THREE.Vector3(-0.85, 2.35, 0));
  const currentLook = useRef(new THREE.Vector3(-0.85, 2.35, 0));

  useFrame((state, delta) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const section = universeState.activeSection;
    const baseShot = SHOTS[section] ?? SHOTS.hero;

    let tx = baseShot.pos[0];
    let ty = baseShot.pos[1];
    let tz = baseShot.pos[2];
    let lx = baseShot.look[0];
    let ly = baseShot.look[1];
    let lz = baseShot.look[2];
    let fov = baseShot.fov;

    if (mobile && section === "hero") {
      tx = -0.85;
      ty = 2.65;
      tz = 8.7;
      lx = -0.25;
      ly = 2.2;
      lz = 0;
      fov = 42;
    }

    if (section === "capabilities" && universeState.activeDisciplineIndex !== null) {
      const node = CAPABILITY_NODE_POSITIONS[universeState.activeDisciplineIndex];
      if (node) {
        lx = node[0];
        ly = node[1];
        lz = node[2];
        tx = node[0] + 3.4;
        ty = node[1] + 0.55;
        tz = node[2] + 3.4;
        fov = 36;
      }
    }

    if (!reduced && !mobile) {
      tx += universeState.pointerSmooth.x * 0.34;
      ty += -universeState.pointerSmooth.y * 0.22 + Math.sin(state.clock.elapsedTime * 0.28) * 0.06;
    }

    desiredPos.current.set(tx, ty, tz);
    desiredLook.current.set(lx, ly, lz);

    const speed = reduced ? 18 : 2.6;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, desiredPos.current.x, speed, delta);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, desiredPos.current.y, speed, delta);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, desiredPos.current.z, speed, delta);

    currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, desiredLook.current.x, speed * 1.15, delta);
    currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, desiredLook.current.y, speed * 1.15, delta);
    currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, desiredLook.current.z, speed * 1.15, delta);

    cam.fov = THREE.MathUtils.damp(cam.fov, fov, speed, delta);
    cam.updateProjectionMatrix();
    cam.lookAt(currentLook.current);
  });

  return null;
}
