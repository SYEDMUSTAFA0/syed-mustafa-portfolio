"use client";
/* eslint-disable react-hooks/immutability */

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";

type Projection = { title: string; image?: string | null };

const CHOREOGRAPHY = [
  { p: [0, 2.35, 11.8], t: [0, 2.35, -5], fov: 38 },
  { p: [-6.2, 2.15, -10], t: [0.2, 1.75, -18], fov: 43 },
  { p: [6.6, 2.5, -35], t: [0, 2.3, -43], fov: 47 },
  { p: [-5.4, 1.7, -59], t: [0.5, 1.9, -67], fov: 42 },
  { p: [6.4, 2.2, -84], t: [0, 1.8, -92], fov: 39 },
  { p: [-4.8, 2.2, -108], t: [0, 1.65, -117], fov: 43 },
  { p: [4.4, 2.35, -132], t: [0, 2.2, -141], fov: 40 },
  { p: [0, 2.05, -157], t: [0, 1.8, -166], fov: 38 },
] as const;

const BRASS = new THREE.MeshStandardMaterial({ color: "#b77a39", metalness: 0.92, roughness: 0.27 });
const BLACK_CHROME = new THREE.MeshStandardMaterial({ color: "#111213", metalness: 0.9, roughness: 0.18 });
const GRAPHITE = new THREE.MeshStandardMaterial({ color: "#20201f", metalness: 0.72, roughness: 0.43 });
const CONCRETE = new THREE.MeshStandardMaterial({ color: "#1a1a18", metalness: 0.18, roughness: 0.9 });

function getWorldProgress() {
  const scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-atelier-scene]"));
  if (scenes.length < 2) return 0;
  const focus = window.scrollY + window.innerHeight * 0.5;
  const centers = scenes.map((scene) => scene.offsetTop + scene.offsetHeight * 0.5);
  if (focus <= centers[0]) return 0;
  if (focus >= centers[centers.length - 1]) return CHOREOGRAPHY.length - 1;
  for (let index = 0; index < centers.length - 1; index += 1) {
    if (focus >= centers[index] && focus <= centers[index + 1]) {
      return Math.min(CHOREOGRAPHY.length - 1, index + (focus - centers[index]) / Math.max(1, centers[index + 1] - centers[index]));
    }
  }
  return 0;
}

function CameraChoreography({ reduced }: { reduced: boolean }) {
  const { camera } = useThree();
  const progress = useRef(0);
  const target = useRef(new THREE.Vector3());
  const position = useRef(new THREE.Vector3());

  useEffect(() => {
    const update = () => { progress.current = getWorldProgress(); };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const value = Math.max(0, Math.min(CHOREOGRAPHY.length - 1, progress.current));
    const fromIndex = Math.floor(value);
    const toIndex = Math.min(CHOREOGRAPHY.length - 1, fromIndex + 1);
    const mix = THREE.MathUtils.smootherstep(value - fromIndex, 0, 1);
    const from = CHOREOGRAPHY[fromIndex];
    const to = CHOREOGRAPHY[toIndex];
    const nudge = reduced ? 0 : Math.sin(clock.elapsedTime * 0.2) * 0.09;
    position.current.set(
      THREE.MathUtils.lerp(from.p[0], to.p[0], mix),
      THREE.MathUtils.lerp(from.p[1], to.p[1], mix) + nudge,
      THREE.MathUtils.lerp(from.p[2], to.p[2], mix),
    );
    target.current.set(
      THREE.MathUtils.lerp(from.t[0], to.t[0], mix),
      THREE.MathUtils.lerp(from.t[1], to.t[1], mix),
      THREE.MathUtils.lerp(from.t[2], to.t[2], mix),
    );
    const motion = reduced ? 1 : 1 - Math.pow(0.001, delta);
    const perspective = camera as THREE.PerspectiveCamera;
    perspective.position.lerp(position.current, motion);
    perspective.fov = THREE.MathUtils.lerp(perspective.fov, THREE.MathUtils.lerp(from.fov, to.fov, mix), motion);
    perspective.updateProjectionMatrix();
    perspective.lookAt(target.current);
  });
  return null;
}

function Shell() {
  const bays = useMemo(() => Array.from({ length: 9 }, (_, index) => -index * 21), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, -85]} receiveShadow>
        <planeGeometry args={[25, 220]} />
        <meshPhysicalMaterial color="#11110f" metalness={0.72} roughness={0.29} clearcoat={0.75} clearcoatRoughness={0.32} />
      </mesh>
      {bays.map((z, index) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 6.15, 0]} castShadow><boxGeometry args={[19, 0.42, 1.1]} /><primitive object={GRAPHITE} attach="material" /></mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 8.7, 2.9, 0]}>
              <mesh castShadow><boxGeometry args={[0.52, 5.8, 0.7]} /><primitive object={BLACK_CHROME} attach="material" /></mesh>
              <mesh position={[-side * 0.31, 0, -0.02]}><boxGeometry args={[0.028, 5.3, 0.62]} /><meshBasicMaterial color="#e6a456" transparent opacity={0.78} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.02, 0]}><boxGeometry args={[14.5, 0.055, 0.14]} /><meshBasicMaterial color="#bf7938" transparent opacity={index % 2 ? 0.24 : 0.46} /></mesh>
        </group>
      ))}
      {[-1, 1].map((side) => <mesh key={side} position={[side * 10.2, 3.1, -84]}><boxGeometry args={[0.18, 6.2, 210]} /><meshStandardMaterial color="#181816" metalness={0.8} roughness={0.32} /></mesh>)}
    </group>
  );
}

function SmokedGlass({ position, size = [4.6, 3.5] as [number, number] }: { position: [number, number, number]; size?: [number, number] }) {
  return <mesh position={position}><planeGeometry args={size} /><meshPhysicalMaterial color="#3b3730" transparent opacity={0.16} roughness={0.05} metalness={0.75} transmission={0.15} side={THREE.DoubleSide} /></mesh>;
}

function Hero() {
  const halo = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (halo.current) halo.current.rotation.z = clock.elapsedTime * 0.035; });
  return (
    <group position={[0, 0, -3]}>
      <mesh position={[0, 2.25, -4]} castShadow><boxGeometry args={[6.6, 4.6, 0.72]} /><primitive object={BLACK_CHROME} attach="material" /></mesh>
      <mesh position={[0, 2.25, -3.61]}><boxGeometry args={[5.55, 3.55, 0.04]} /><meshBasicMaterial color="#e3a456" transparent opacity={0.14} /></mesh>
      <group ref={halo} position={[0, 2.25, -3.4]}>
        <mesh rotation={[0.45, 0.1, 0]}><torusGeometry args={[1.25, 0.055, 12, 80]} /><primitive object={BRASS} attach="material" /></mesh>
        <mesh rotation={[-0.8, 0.7, 0.3]}><torusGeometry args={[0.82, 0.035, 12, 80]} /><meshStandardMaterial color="#f3ded0" metalness={0.86} roughness={0.21} /></mesh>
      </group>
      <pointLight position={[0, 2.4, -1.8]} color="#ffb45f" intensity={18} distance={12} />
    </group>
  );
}

function About() {
  const object = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (object.current) object.current.rotation.y = clock.elapsedTime * 0.11; });
  return (
    <group position={[0, 0, -24]}>
      <mesh position={[0, 0.66, -1]} castShadow><cylinderGeometry args={[2.35, 2.7, 1.32, 48]} /><primitive object={CONCRETE} attach="material" /></mesh>
      <Float speed={0.75} rotationIntensity={0} floatIntensity={0.18} position={[0, 2.75, -1]}><mesh ref={object} castShadow><torusKnotGeometry args={[1.06, 0.25, 180, 26]} /><meshPhysicalMaterial color="#29251f" metalness={0.97} roughness={0.14} clearcoat={1} /></mesh></Float>
      <SmokedGlass position={[-4.2, 2.6, -2.1]} size={[3.8, 4.9]} />
      <SmokedGlass position={[4.2, 2.6, -2.1]} size={[3.8, 4.9]} />
      <pointLight position={[0, 4.8, 0]} color="#f1c186" intensity={13} distance={13} />
    </group>
  );
}

function Portals() {
  return (
    <group position={[0, 0, -45]}>
      {Array.from({ length: 7 }, (_, index) => {
        const width = 15 - index * 1.65;
        const height = 5.8 - index * 0.52;
        return <group key={index} position={[0, height / 2, -index * 2.2]}>
          <mesh position={[0, height / 2, 0]}><boxGeometry args={[width, 0.23, 0.26]} /><primitive object={index === 6 ? BRASS : GRAPHITE} attach="material" /></mesh>
          {[-1, 1].map((side) => <mesh key={side} position={[side * width / 2, 0, 0]}><boxGeometry args={[0.23, height, 0.26]} /><primitive object={index === 6 ? BRASS : GRAPHITE} attach="material" /></mesh>)}
        </group>;
      })}
      <mesh position={[0, 2.1, -15]}><planeGeometry args={[3.1, 3.9]} /><meshBasicMaterial color="#f0a657" transparent opacity={0.12} /></mesh>
      <pointLight position={[0, 2.5, -10]} color="#ffae56" intensity={30} distance={15} />
    </group>
  );
}

function Disciplines() {
  const orbit = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (orbit.current) orbit.current.rotation.y = clock.elapsedTime * 0.08; });
  return (
    <group position={[0, 0, -67]}>
      <group ref={orbit} position={[0, 2.5, -2]}>
        {[1.2, 1.85, 2.52].map((radius, index) => <mesh key={radius} rotation={[Math.PI / 2 + index * 0.22, 0.2, index * 0.8]}><torusGeometry args={[radius, 0.025, 8, 90]} /><meshStandardMaterial color={index === 2 ? "#d3924b" : "#5a544a"} metalness={0.92} roughness={0.23} emissive={index === 2 ? "#b06f31" : "#000000"} emissiveIntensity={0.4} /></mesh>)}
        <mesh><icosahedronGeometry args={[0.62, 2]} /><meshPhysicalMaterial color="#201e1a" metalness={0.95} roughness={0.12} clearcoat={1} /></mesh>
      </group>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 4.8, 2, -3]}><boxGeometry args={[0.45, 4, 0.45]} /><primitive object={GRAPHITE} attach="material" /></mesh>)}
      <pointLight position={[0, 3.5, 0]} color="#f6c080" intensity={14} distance={13} />
    </group>
  );
}

function Work({ projects }: { projects: Projection[] }) {
  return (
    <group position={[0, 0, -91]}>
      {projects.slice(0, 3).map((project, index) => {
        const x = (index - 1) * 4.5;
        return <group key={project.title} position={[x, 2.25 + (index === 1 ? 0.35 : 0), -index * 1.4]} rotation={[0, -x * 0.035, 0]}>
          <mesh castShadow><boxGeometry args={[3.72, 2.48, 0.22]} /><primitive object={BLACK_CHROME} attach="material" /></mesh>
          <mesh position={[0, 0, 0.13]}><planeGeometry args={[3.34, 2.1]} /><meshBasicMaterial color={project.image ? "#6a5341" : "#1e1c19"} transparent opacity={project.image ? 0.54 : 0.92} /></mesh>
          <mesh position={[0, -1.24, 0]}><boxGeometry args={[3.72, 0.045, 0.12]} /><primitive object={BRASS} attach="material" /></mesh>
        </group>;
      })}
      <pointLight position={[0, 4.7, 1]} color="#ffc27a" intensity={18} distance={18} />
    </group>
  );
}

function Growth() {
  return (
    <group position={[0, 0, -115]}>
      {Array.from({ length: 5 }, (_, index) => <group key={index} position={[(index - 2) * 2.4, 0.34 + index * 0.19, -index * 1.6]}>
        <mesh castShadow><boxGeometry args={[1.72, 0.68, 2.1]} /><primitive object={index === 4 ? BRASS : GRAPHITE} attach="material" /></mesh>
        <mesh position={[0, 0.37, 0]}><boxGeometry args={[1.1, 0.025, 1.3]} /><meshBasicMaterial color="#f0a657" transparent opacity={0.35 + index * 0.1} /></mesh>
      </group>)}
      <pointLight position={[0, 4.6, -4]} color="#ffb25c" intensity={20} distance={16} />
    </group>
  );
}

function Foundation() {
  return (
    <group position={[0, 0, -139]}>
      {Array.from({ length: 10 }, (_, index) => {
        const x = (index - 4.5) * 1.5;
        const height = 2.25 + ((index * 7) % 4) * 0.43;
        return <mesh key={index} position={[x, height / 2, -Math.abs(index - 4.5) * 0.18]} castShadow><boxGeometry args={[0.68, height, 0.68]} /><primitive object={index === 4 || index === 5 ? BRASS : GRAPHITE} attach="material" /></mesh>;
      })}
      <mesh position={[0, 4.8, -1.1]}><boxGeometry args={[15.5, 0.34, 1.2]} /><primitive object={BLACK_CHROME} attach="material" /></mesh>
      <pointLight position={[0, 3.8, 1]} color="#f1c186" intensity={13} distance={15} />
    </group>
  );
}

function Finale() {
  return (
    <group position={[0, 0, -163]}>
      <mesh position={[0, 0.7, -1]} castShadow><boxGeometry args={[7.8, 1.4, 1.85]} /><primitive object={BLACK_CHROME} attach="material" /></mesh>
      <mesh position={[0, 1.44, -1]}><boxGeometry args={[8.1, 0.05, 2.12]} /><primitive object={BRASS} attach="material" /></mesh>
      <mesh position={[0, 3.2, -3.6]}><boxGeometry args={[9.7, 3.7, 0.3]} /><primitive object={GRAPHITE} attach="material" /></mesh>
      <mesh position={[0, 3.2, -3.4]}><planeGeometry args={[7.9, 2.8]} /><meshBasicMaterial color="#e6a456" transparent opacity={0.09} /></mesh>
      <pointLight position={[0, 3.4, -1]} color="#ffc17a" intensity={24} distance={18} />
    </group>
  );
}

function Interior({ projects, reduced }: { projects: Projection[]; reduced: boolean }) {
  return <><fog attach="fog" args={["#0e0e0c", 22, 70]} /><CameraChoreography reduced={reduced} />
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={3} color="#f9ead8" position={[0, 7, -60]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 10, 1]} />
      <Lightformer form="rect" intensity={1.7} color="#e8a85d" position={[-8, 3, -90]} rotation={[0, Math.PI / 3, 0]} scale={[7, 4, 1]} />
      <Lightformer form="rect" intensity={1.1} color="#bfc7ce" position={[8, 4, -40]} rotation={[0, -Math.PI / 3, 0]} scale={[6, 4, 1]} />
    </Environment>
    <ambientLight intensity={0.2} /><directionalLight position={[3, 11, 7]} intensity={1.35} color="#fff1df" castShadow shadow-mapSize={[1024, 1024]} />
    <Shell /><Hero /><About /><Portals /><Disciplines /><Work projects={projects} /><Growth /><Foundation /><Finale />
    <ContactShadows position={[0, -0.09, -85]} opacity={0.48} scale={30} blur={2.5} far={30} />
  </>;
}

export function AtelierWorld({ projects }: { projects: Projection[] }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [coarse, setCoarse] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    const detect = () => {
      setReduced(motion.matches);
      setCoarse(pointer.matches);
      try {
        const canvas = document.createElement("canvas");
        setSupported(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")));
      } catch { setSupported(false); }
    };
    detect();
    motion.addEventListener("change", detect);
    pointer.addEventListener("change", detect);
    return () => { motion.removeEventListener("change", detect); pointer.removeEventListener("change", detect); };
  }, []);
  if (!supported) return null;
  return <div className="atelier-world" aria-hidden="true"><Canvas camera={{ position: [0, 2.35, 11.8], fov: 38, near: 0.1, far: 240 }} dpr={coarse ? [1, 1.15] : [1, 1.45]} gl={{ antialias: !coarse, alpha: false, powerPreference: "high-performance" }} shadows={!coarse} onCreated={({ gl }) => { gl.setClearColor("#0e0e0c"); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; }}><Suspense fallback={null}><Interior projects={projects} reduced={reduced} /></Suspense></Canvas></div>;
}
