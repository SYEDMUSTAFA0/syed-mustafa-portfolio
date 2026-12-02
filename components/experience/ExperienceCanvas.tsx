"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { lerp, scrollState, SEGMENT } from "@/lib/scroll-state";
import {
  ContactScene,
  ExperienceScene,
  GrowthScene,
  HeroScene,
  IndustriesScene,
  ProjectsScene,
  ScaleScene,
  SculptureScene,
  SkillsScene,
  type ExperienceNode,
  type ProjectNode,
  type SkillNode,
} from "./scenes3d";

export interface ExperienceCanvasProps {
  skills: SkillNode[];
  projects: ProjectNode[];
  experience: ExperienceNode[];
  industryCount: number;
}

/* ------------------------------------------------------------------ */
/* camera rig — scroll-driven cinematic journey                         */
/* ------------------------------------------------------------------ */

const CAM_BACK = 11;
const LOOK_AHEAD = 15;

function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 0.4, -LOOK_AHEAD));
  const pos = useRef(new THREE.Vector3(0, 0.6, CAM_BACK));

  useFrame((_, delta) => {
    const meta = scrollState.sceneMeta;
    scrollState.pointerSmooth.x = lerp(scrollState.pointerSmooth.x, scrollState.pointer.x, 0.06);
    scrollState.pointerSmooth.y = lerp(scrollState.pointerSmooth.y, scrollState.pointer.y, 0.06);

    const focusZ = scrollState.worldZ - 8;
    // meta sorted by z ascending (deepest first); bracket the focus plane
    let a = meta[meta.length - 1];
    let b = meta[0];
    for (let i = 0; i < meta.length - 1; i++) {
      if (focusZ >= meta[i].z && focusZ <= meta[i + 1].z) {
        a = meta[i];
        b = meta[i + 1];
        break;
      }
    }
    const span = a && b ? Math.max(0.0001, b.z - a.z) : 1;
    const t = a && b ? Math.min(1, Math.max(0, (focusZ - a.z) / span)) : 0;
    const cam = a && b
      ? {
          x: lerp(a.cam.x, b.cam.x, t),
          y: lerp(a.cam.y, b.cam.y, t),
          lookX: lerp(a.cam.lookX, b.cam.lookX, t),
          lookY: lerp(a.cam.lookY, b.cam.lookY, t),
        }
      : { x: 0, y: 0.5, lookX: 0, lookY: 0.3 };

    const par = scrollState.reduced ? 0 : 1;
    const px = scrollState.pointerSmooth.x * par;
    const py = scrollState.pointerSmooth.y * par;

    const k = 1 - Math.pow(0.0015, delta);
    pos.current.lerp(
      new THREE.Vector3(cam.x + px * 0.9, cam.y - py * 0.55, scrollState.worldZ + CAM_BACK),
      k
    );
    camera.position.copy(pos.current);

    look.current.lerp(
      new THREE.Vector3(cam.lookX + px * 0.6, cam.lookY - py * 0.35, scrollState.worldZ - LOOK_AHEAD),
      1 - Math.pow(0.002, delta)
    );
    camera.lookAt(look.current);
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* environment                                                          */
/* ------------------------------------------------------------------ */

function ParticleField({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    const depth = 60 * SEGMENT;
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 60;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 40;
      arr[i * 3 + 2] = 20 - Math.random() * depth;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!ref.current || scrollState.reduced) return;
    ref.current.rotation.y += delta * 0.004;
    ref.current.position.z = scrollState.worldZ * 0.15;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        color="#8b5cf6"
        transparent
        opacity={0.5}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function DepthGates() {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const g = group.current;
    if (!g) return;
    g.position.z = scrollState.worldZ - 120;
    g.visible = Math.abs(scrollState.worldZ) < 60 * SEGMENT;
  });
  const zs = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < 14; i++) arr.push(-i * SEGMENT * 2 - SEGMENT);
    return arr;
  }, []);
  return (
    <group ref={group}>
      {zs.map((z, i) => (
        <mesh key={z} position={[0, 0, z]} rotation={[0, (i % 2 ? 1 : -1) * 0.35, 0]}>
          <torusGeometry args={[16 + (i % 3) * 3, 0.05, 8, 80]} />
          <meshBasicMaterial color={i % 3 === 0 ? "#4f7cff" : "#8b5cf6"} transparent opacity={0.12} />
        </mesh>
      ))}
    </group>
  );
}

function FloorGrid() {
  const ref = useRef<THREE.GridHelper>(null);
  useFrame(() => {
    if (ref.current) ref.current.position.z = scrollState.worldZ - 80;
  });
  return <gridHelper ref={ref} args={[400, 100, "#2a2f45", "#161a2a"]} position={[0, -8, -100]} />;
}

/* ------------------------------------------------------------------ */
/* root                                                                 */
/* ------------------------------------------------------------------ */

export default function ExperienceCanvas({
  skills,
  projects,
  experience,
  industryCount,
}: ExperienceCanvasProps) {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
      setSupported(ok);
      scrollState.webglOK = ok;
    } catch {
      setSupported(false);
      scrollState.webglOK = false;
    }
  }, []);

  const particleCount =
    typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? 500 : 1400;

  if (!supported) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ fov: 52, near: 0.1, far: 400, position: [0, 0.6, CAM_BACK] }}
        dpr={typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? [1, 1.2] : [1, 1.6]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor("#0a0a12");
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <fog attach="fog" args={["#0a0a12", 20, 110]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[6, 10, 4]} intensity={1.1} color="#dfe6ff" />
        <pointLight position={[-8, 4, -30]} intensity={60} color="#4f7cff" distance={60} />
        <pointLight position={[8, -2, -60]} intensity={50} color="#8b5cf6" distance={60} />

        <Suspense fallback={null}>
          <CameraRig />
          <ParticleField count={particleCount} />
          <DepthGates />
          <FloorGrid />

          <HeroScene />
          <SculptureScene id="about" variant={0} />
          <ScaleScene />
          <IndustriesScene count={industryCount} />
          <SkillsScene skills={skills} />
          <ProjectsScene projects={projects} />
          <ExperienceScene items={experience} />
          <GrowthScene />
          <SculptureScene id="credentials" variant={1} />
          <ContactScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
