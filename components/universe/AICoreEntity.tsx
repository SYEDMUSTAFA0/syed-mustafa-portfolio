"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  createTelemetryDiscMaterial,
  createVolumetricConeMaterial,
} from "./QuantumShaders";
import { universeState } from "./universe-state";

const TITANIUM = new THREE.MeshPhysicalMaterial({
  color: "#1b2633",
  metalness: 0.92,
  roughness: 0.24,
  clearcoat: 0.6,
  clearcoatRoughness: 0.22,
});

const SILVER_TRIM = new THREE.MeshStandardMaterial({
  color: "#a8bac9",
  metalness: 0.88,
  roughness: 0.2,
});

const OBSIDIAN_MATTE = new THREE.MeshStandardMaterial({
  color: "#070d14",
  metalness: 0.55,
  roughness: 0.42,
});

const CYAN_OPTIC = new THREE.MeshStandardMaterial({
  color: "#4deeff",
  emissive: "#1fcbe6",
  emissiveIntensity: 1.35,
  metalness: 0.3,
  roughness: 0.15,
});

const VIOLET_OPTIC = new THREE.MeshStandardMaterial({
  color: "#9d8cff",
  emissive: "#6b55f5",
  emissiveIntensity: 1.1,
  metalness: 0.35,
  roughness: 0.2,
});

export function AICoreEntity({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const humanoidRef = useRef<THREE.Group>(null);
  const outerGimbalRef = useRef<THREE.Group>(null);
  const innerGimbalRef = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const coneMeshRef = useRef<THREE.Mesh>(null);
  const discMeshRef = useRef<THREE.Mesh>(null);

  const { scene } = useGLTF("/models/humanoid-lab.glb");

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = !mobile;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.envMapIntensity = 1.45;
          mat.roughness = Math.min(0.65, Math.max(0.2, mat.roughness ?? 0.45));
          mesh.material = mat;
        }
      }
    });
    return clone;
  }, [scene, mobile]);

  const coneMat = useMemo(() => createVolumetricConeMaterial(), []);
  const discMat = useMemo(() => createTelemetryDiscMaterial(), []);

  const plinthProfile = useMemo(() => {
    return [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(2.6, 0),
      new THREE.Vector2(2.52, 0.12),
      new THREE.Vector2(2.05, 0.14),
      new THREE.Vector2(1.98, 0.28),
      new THREE.Vector2(1.52, 0.3),
      new THREE.Vector2(1.45, 0.44),
      new THREE.Vector2(0, 0.44),
    ];
  }, []);

  useEffect(() => {
    return () => {
      coneMat.dispose();
      discMat.dispose();
    };
  }, [coneMat, discMat]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const coneShader = coneMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    const discShader = discMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (coneShader?.uniforms?.uTime) coneShader.uniforms.uTime.value = t;
    if (discShader?.uniforms?.uTime) discShader.uniforms.uTime.value = t;

    const px = universeState.pointerSmooth.x;
    const py = universeState.pointerSmooth.y;

    if (humanoidRef.current) {
      const targetRotY = reduced ? -0.18 : -0.18 + px * 0.22 + Math.sin(t * 0.35) * 0.04;
      const targetRotX = reduced ? 0 : -py * 0.07;
      const targetY = reduced ? 2.42 : 2.42 + Math.sin(t * 0.85) * 0.035;
      humanoidRef.current.rotation.y = THREE.MathUtils.damp(humanoidRef.current.rotation.y, targetRotY, 4, delta);
      humanoidRef.current.rotation.x = THREE.MathUtils.damp(humanoidRef.current.rotation.x, targetRotX, 4, delta);
      humanoidRef.current.position.y = THREE.MathUtils.damp(humanoidRef.current.position.y, targetY, 5, delta);
    }

    if (!reduced) {
      if (outerGimbalRef.current) {
        outerGimbalRef.current.rotation.y = t * 0.12 + px * 0.15;
        outerGimbalRef.current.rotation.z = Math.sin(t * 0.22) * 0.08 + 0.22;
      }
      if (innerGimbalRef.current) {
        innerGimbalRef.current.rotation.y = -t * 0.19 - px * 0.1;
        innerGimbalRef.current.rotation.x = Math.cos(t * 0.26) * 0.12 - 0.18;
      }
      if (crownRef.current) {
        crownRef.current.rotation.z = t * 0.14;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      <mesh position={[0, 0, 0]} receiveShadow castShadow={!mobile}>
        <latheGeometry args={[plinthProfile, 64]} />
        <primitive object={OBSIDIAN_MATTE} attach="material" />
      </mesh>

      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.48, 0.035, 16, 80]} />
        <primitive object={SILVER_TRIM} attach="material" />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.99, 0.018, 12, 80]} />
        <primitive object={CYAN_OPTIC} attach="material" />
      </mesh>

      <mesh ref={discMeshRef} position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.4, 5.4]} />
        <primitive object={discMat} attach="material" />
      </mesh>

      <mesh ref={coneMeshRef} position={[0, 2.35, 0]}>
        <cylinderGeometry args={[1.85, 1.25, 3.8, 48, 1, true]} />
        <primitive object={coneMat} attach="material" />
      </mesh>

      <group ref={humanoidRef} position={[0, 2.42, 0]} scale={2.1}>
        <primitive object={clonedScene} />
        <mesh position={[0, 0.24, 0.165]}>
          <ringGeometry args={[0.025, 0.042, 24]} />
          <primitive object={CYAN_OPTIC} attach="material" />
        </mesh>
      </group>

      <group ref={outerGimbalRef} position={[0, 2.55, 0]}>
        <mesh rotation={[Math.PI / 2.25, 0, 0]}>
          <torusGeometry args={[2.15, 0.028, 16, 110]} />
          <primitive object={TITANIUM} attach="material" />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const angle = (i * Math.PI) / 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 2.15, Math.sin(angle) * 0.36, Math.sin(angle) * 2.12]}
              rotation={[0, -angle, 0]}
            >
              <boxGeometry args={[0.14, 0.08, 0.22]} />
              <primitive object={SILVER_TRIM} attach="material" />
            </mesh>
          );
        })}
      </group>

      <group ref={innerGimbalRef} position={[0, 2.55, 0]}>
        <mesh rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.68, 0.018, 14, 96]} />
          <primitive object={SILVER_TRIM} attach="material" />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.73, 0.008, 8, 96]} />
          <primitive object={CYAN_OPTIC} attach="material" />
        </mesh>
      </group>

      <group ref={crownRef} position={[0, 3.65, -0.45]}>
        <mesh>
          <torusGeometry args={[0.92, 0.02, 12, 72, Math.PI * 1.35]} />
          <primitive object={TITANIUM} attach="material" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI * 0.15]}>
          <torusGeometry args={[1.08, 0.01, 10, 72, Math.PI * 0.9]} />
          <primitive object={VIOLET_OPTIC} attach="material" />
        </mesh>
      </group>

      <pointLight position={[0, 0.85, 0.9]} color="#4aeaff" intensity={5.5} distance={7.5} decay={2} />
      <pointLight position={[0, 4.1, -1.1]} color="#917eff" intensity={4.2} distance={8} decay={2} />
    </group>
  );
}

useGLTF.preload("/models/humanoid-lab.glb");
