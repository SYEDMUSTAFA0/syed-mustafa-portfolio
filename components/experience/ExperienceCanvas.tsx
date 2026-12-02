"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { lerp, scrollState, SEGMENT } from "@/lib/scroll-state";
import {
  ContactScene,
  CredentialsScene,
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

const CAM_BACK = 11;
const LOOK_AHEAD = 15;

/* ------------------------------------------------------------------ */
/* camera rig                                                           */
/* ------------------------------------------------------------------ */

function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 0.4, -LOOK_AHEAD));
  const pos = useRef(new THREE.Vector3(0, 0.6, CAM_BACK));

  useFrame((_, delta) => {
    const meta = scrollState.sceneMeta;
    scrollState.pointerSmooth.x = lerp(scrollState.pointerSmooth.x, scrollState.pointer.x, 0.06);
    scrollState.pointerSmooth.y = lerp(scrollState.pointerSmooth.y, scrollState.pointer.y, 0.06);

    const focusZ = scrollState.worldZ - 8;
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
      new THREE.Vector3(cam.x + px * 0.7, cam.y - py * 0.45, scrollState.worldZ + CAM_BACK),
      k
    );
    camera.position.copy(pos.current);

    look.current.lerp(
      new THREE.Vector3(cam.lookX + px * 0.5, cam.lookY - py * 0.3, scrollState.worldZ - LOOK_AHEAD),
      1 - Math.pow(0.002, delta)
    );
    camera.lookAt(look.current);
  });
  return null;
}

/* ------------------------------------------------------------------ */
/* threshold frames — architectural doorways between scenes             */
/* ------------------------------------------------------------------ */

function Thresholds() {
  const group = useRef<THREE.Group>(null);
  const frames = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    const meta = scrollState.sceneMeta;
    // place a frame at the leading edge of every scene except the first
    frames.current.forEach((f, i) => {
      if (!f) return;
      const m = meta[i + 1];
      f.position.z = m ? m.z + SEGMENT * 0.45 : -9999;
      f.visible = m ? Math.abs(scrollState.worldZ - f.position.z) < 60 : false;
    });
  });

  return (
    <group ref={group}>
      {Array.from({ length: 9 }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            frames.current[i] = el;
          }}
        >
          {/* lintel */}
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[15, 0.35, 0.4]} />
            <meshStandardMaterial color="#1b2027" metalness={0.85} roughness={0.4} />
          </mesh>
          {/* jambs */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[(s * 15) / 2, 2.2, 0]}>
              <boxGeometry args={[0.4, 4.4, 0.4]} />
              <meshStandardMaterial color="#14181d" metalness={0.8} roughness={0.45} />
            </mesh>
          ))}
          {/* orange reveal line */}
          <mesh position={[0, 4.18, 0]}>
            <boxGeometry args={[15, 0.03, 0.42]} />
            <meshBasicMaterial color="#ff5a26" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* environment                                                          */
/* ------------------------------------------------------------------ */

function DustMotes({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = Math.random() * 6 - 0.5;
      arr[i * 3 + 2] = 10 - Math.random() * 60 * SEGMENT;
    }
    return arr;
  }, [count]);

  useFrame(() => {
    if (ref.current) ref.current.position.z = scrollState.worldZ * 0.2;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#ffb36b"
        transparent
        opacity={0.35}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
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

  const isCoarse =
    typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const dustCount = isCoarse ? 200 : 700;

  if (!supported) return null;

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ fov: 50, near: 0.1, far: 400, position: [0, 0.6, CAM_BACK] }}
        dpr={isCoarse ? [1, 1.2] : [1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        shadows
        onCreated={({ gl }) => {
          gl.setClearColor("#0b0d10");
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
      >
        <fog attach="fog" args={["#0b0d10", 22, 120]} />

        {/* studio environment — local lightformers, no external HDR */}
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={2.4} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]} color="#fff4e4" />
          <Lightformer intensity={1.4} position={[-8, 2, -10]} rotation={[0, Math.PI / 3, 0]} scale={[6, 3, 1]} color="#ffe0c4" />
          <Lightformer intensity={1.1} position={[8, 1, -14]} rotation={[0, -Math.PI / 3, 0]} scale={[5, 2.5, 1]} color="#cfe0ff" />
          <Lightformer intensity={0.8} position={[0, -4, -20]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 10, 1]} color="#ff5a26" />
        </Environment>

        <ambientLight intensity={0.32} />
        <directionalLight
          position={[8, 14, 6]}
          intensity={1.6}
          color="#fff1e0"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-20}
          shadow-camera-right={20}
          shadow-camera-top={20}
          shadow-camera-bottom={-20}
          shadow-camera-far={80}
        />
        <pointLight position={[-8, 4, -30]} intensity={40} color="#ff5a26" distance={50} />
        <pointLight position={[8, 3, -70]} intensity={30} color="#6ea8fe" distance={50} />

        {/* reflective architectural floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -140]} receiveShadow>
          <planeGeometry args={[80, 400]} />
          <MeshReflectorMaterial
            blur={[280, 80]}
            resolution={1024}
            mixBlur={0.9}
            mixStrength={10}
            roughness={0.92}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#0b0d10"
            metalness={0.55}
            mirror={0.55}
          />
        </mesh>

        <Suspense fallback={null}>
          <CameraRig />
          <Thresholds />
          <DustMotes count={dustCount} />

          <HeroScene />
          <SculptureScene id="about" variant={0} />
          <ScaleScene />
          <IndustriesScene count={industryCount} />
          <SkillsScene skills={skills} />
          <ProjectsScene projects={projects} />
          <ExperienceScene items={experience} />
          <GrowthScene />
          <CredentialsScene />
          <ContactScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
