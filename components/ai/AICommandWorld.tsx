"use client";
/* eslint-disable react-hooks/immutability */

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, Line } from "@react-three/drei";
import * as THREE from "three";

type ProjectSignal = { title: string; image?: string | null };

const SHOTS = [
  { p: [0, 1.7, 13], t: [0, 1.6, -4], f: 40 },
  { p: [-6.2, 2.8, -13], t: [0, 1.7, -23], f: 45 },
  { p: [6.6, 3.1, -38], t: [0, 2, -47], f: 48 },
  { p: [-5.4, 2.4, -63], t: [0, 2, -72], f: 43 },
  { p: [6.4, 2.1, -88], t: [0, 1.8, -98], f: 40 },
  { p: [-6, 2.8, -113], t: [0, 2.1, -122], f: 45 },
  { p: [5.2, 2.3, -139], t: [0, 1.9, -148], f: 40 },
  { p: [0, 2, -164], t: [0, 2, -173], f: 39 },
] as const;

const ICE = new THREE.MeshPhysicalMaterial({ color: "#b9f7ff", metalness: 0.76, roughness: 0.14, clearcoat: 1 });
const TITANIUM = new THREE.MeshStandardMaterial({ color: "#1a2a35", metalness: 0.92, roughness: 0.24 });
const DARK = new THREE.MeshStandardMaterial({ color: "#09131b", metalness: 0.7, roughness: 0.35 });
const CYAN = new THREE.MeshStandardMaterial({ color: "#4defff", emissive: "#0ba6cc", emissiveIntensity: 1.6, metalness: 0.55, roughness: 0.22 });

function scrollSignal() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-ai-scene]"));
  if (sections.length < 2) return 0;
  const point = window.scrollY + window.innerHeight / 2;
  const centers = sections.map((section) => section.offsetTop + section.offsetHeight / 2);
  if (point <= centers[0]) return 0;
  if (point >= centers[centers.length - 1]) return SHOTS.length - 1;
  for (let index = 0; index < centers.length - 1; index += 1) {
    if (point <= centers[index + 1]) return index + (point - centers[index]) / Math.max(1, centers[index + 1] - centers[index]);
  }
  return 0;
}

function Camera({ reduced }: { reduced: boolean }) {
  const { camera } = useThree();
  const signal = useRef(0);
  const position = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  useEffect(() => {
    const update = () => { signal.current = scrollSignal(); };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  useFrame(({ clock }, delta) => {
    const value = Math.max(0, Math.min(SHOTS.length - 1, signal.current));
    const a = Math.floor(value);
    const b = Math.min(SHOTS.length - 1, a + 1);
    const mix = THREE.MathUtils.smootherstep(value - a, 0, 1);
    const from = SHOTS[a];
    const to = SHOTS[b];
    position.current.set(THREE.MathUtils.lerp(from.p[0], to.p[0], mix), THREE.MathUtils.lerp(from.p[1], to.p[1], mix) + (reduced ? 0 : Math.sin(clock.elapsedTime * .22) * .1), THREE.MathUtils.lerp(from.p[2], to.p[2], mix));
    target.current.set(THREE.MathUtils.lerp(from.t[0], to.t[0], mix), THREE.MathUtils.lerp(from.t[1], to.t[1], mix), THREE.MathUtils.lerp(from.t[2], to.t[2], mix));
    const rig = camera as THREE.PerspectiveCamera;
    const damp = reduced ? 1 : 1 - Math.pow(.001, delta);
    rig.position.lerp(position.current, damp);
    rig.fov = THREE.MathUtils.lerp(rig.fov, THREE.MathUtils.lerp(from.f, to.f, mix), damp);
    rig.updateProjectionMatrix();
    rig.lookAt(target.current);
  });
  return null;
}

function LabShell() {
  const bays = useMemo(() => Array.from({ length: 9 }, (_, index) => -index * 22), []);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.15, -88]} receiveShadow><planeGeometry args={[32, 230]} /><meshPhysicalMaterial color="#06121b" metalness={.85} roughness={.22} clearcoat={1} /></mesh>
    {bays.map((z, index) => <group key={z} position={[0, 0, z]}>
      <mesh position={[0, 7.1, 0]}><boxGeometry args={[22, .35, .75]} /><primitive object={TITANIUM} attach="material" /></mesh>
      {[-1, 1].map((side) => <group key={side} position={[side * 10.2, 3.35, 0]}>
        <mesh><boxGeometry args={[.36, 6.7, .55]} /><primitive object={DARK} attach="material" /></mesh>
        <mesh position={[-side * .23, 0, .02]}><boxGeometry args={[.025, 6.1, .46]} /><meshBasicMaterial color={index % 2 ? "#725bff" : "#48dcff"} transparent opacity={.72} /></mesh>
      </group>)}
      <mesh position={[0, .018, 0]}><boxGeometry args={[17, .035, .12]} /><meshBasicMaterial color="#36dff8" transparent opacity={.38} /></mesh>
    </group>)}
  </group>;
}

function Core() {
  const assembly = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (assembly.current) assembly.current.rotation.y = clock.elapsedTime * .08;
    if (rings.current) rings.current.rotation.z = -clock.elapsedTime * .14;
  });
  return <group position={[0, 2.15, -4]}>
    <pointLight color="#57efff" intensity={27} distance={18} />
    <pointLight position={[0, -1.8, 1]} color="#705cff" intensity={13} distance={13} />
    <group ref={assembly}>
      <mesh><icosahedronGeometry args={[1.1, 4]} /><meshPhysicalMaterial color="#7ef3ff" emissive="#18bad9" emissiveIntensity={1.1} metalness={.58} roughness={.16} transmission={.1} /></mesh>
      <mesh scale={1.22}><icosahedronGeometry args={[1.05, 2]} /><meshBasicMaterial color="#9deeff" wireframe transparent opacity={.23} /></mesh>
    </group>
    <group ref={rings}>
      {[1.6, 2.12, 2.7].map((radius, index) => <mesh key={radius} rotation={[index * .7 + .2, index * .35, index * .5]}><torusGeometry args={[radius, .026, 10, 128]} /><primitive object={index === 2 ? CYAN : ICE} attach="material" /></mesh>)}
    </group>
    {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[Math.cos(index * .785) * 2.4, Math.sin(index * .785) * 1.85, .2]}><sphereGeometry args={[.075, 12, 12]} /><primitive object={CYAN} attach="material" /></mesh>)}
  </group>;
}

function NeuralNetwork() {
  const nodes = useMemo(() => Array.from({ length: 19 }, (_, index) => {
    const angle = index * 2.399;
    return new THREE.Vector3(Math.cos(angle) * (1.6 + (index % 4) * .46), (index % 5 - 2) * .62, Math.sin(angle) * (1.4 + (index % 3) * .5));
  }), []);
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (group.current) group.current.rotation.y = clock.elapsedTime * .045; });
  return <group ref={group} position={[0, 2.2, -27]}>
    {nodes.map((node, index) => <mesh key={index} position={node}><sphereGeometry args={[.105 + (index % 3) * .018, 14, 14]} /><meshStandardMaterial color={index % 4 ? "#6fefff" : "#9379ff"} emissive={index % 4 ? "#0da6c4" : "#5336ca"} emissiveIntensity={1.4} metalness={.65} roughness={.18} /></mesh>)}
    {nodes.map((node, index) => index % 2 === 0 && nodes[index + 3] ? <Line key={index} points={[node, nodes[index + 3]]} color="#4adcf4" transparent opacity={.32} lineWidth={.7} /> : null)}
    <pointLight color="#35e9ff" intensity={16} distance={15} />
  </group>;
}

function Globe() {
  const globe = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (globe.current) globe.current.rotation.y = clock.elapsedTime * .06; });
  return <group ref={globe} position={[0, 2.55, -49]}>
    <mesh><sphereGeometry args={[2.25, 48, 48]} /><meshPhysicalMaterial color="#0a455b" transparent opacity={.24} metalness={.7} roughness={.12} transmission={.18} /></mesh>
    <mesh scale={1.01}><sphereGeometry args={[2.25, 30, 22]} /><meshBasicMaterial color="#4ae7ff" wireframe transparent opacity={.24} /></mesh>
    {[-.9, -.45, 0, .45, .9].map((y) => <mesh key={y} position={[0, y * 2.25, 0]} scale={[1, Math.sqrt(1 - y * y), 1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.25, .012, 8, 80]} /><meshBasicMaterial color="#c9fbff" transparent opacity={.25} /></mesh>)}
    <pointLight color="#5aeeff" intensity={21} distance={18} />
  </group>;
}

function ModuleFrames({ z, count = 4, color = "#58eaff" }: { z: number; count?: number; color?: string }) {
  return <group position={[0, 0, z]}>
    {Array.from({ length: count }, (_, index) => {
      const width = 12 - index * 1.25;
      const height = 5.7 - index * .48;
      return <group key={index} position={[0, height / 2, -index * 2.1]}>
        <mesh position={[0, height / 2, 0]}><boxGeometry args={[width, .12, .16]} /><primitive object={TITANIUM} attach="material" /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[side * width / 2, 0, 0]}><boxGeometry args={[.12, height, .16]} /><primitive object={TITANIUM} attach="material" /></mesh>)}
        <mesh position={[0, height / 2, .09]}><boxGeometry args={[width - .25, .018, .02]} /><meshBasicMaterial color={color} transparent opacity={.68 - index * .08} /></mesh>
      </group>;
    })}
  </group>;
}

function ProjectArray({ projects }: { projects: ProjectSignal[] }) {
  return <group position={[0, 0, -96]}>
    {projects.slice(0, 3).map((project, index) => {
      const x = (index - 1) * 4.85;
      return <group key={project.title} position={[x, 2.4 + (index === 1 ? .35 : 0), -index * 1.4]} rotation={[0, -x * .038, 0]}>
        <mesh><boxGeometry args={[4.1, 2.75, .16]} /><primitive object={DARK} attach="material" /></mesh>
        <mesh position={[0, 0, .1]}><planeGeometry args={[3.72, 2.35]} /><meshBasicMaterial color={project.image ? "#6ddbf4" : "#112b3b"} transparent opacity={project.image ? .5 : .86} /></mesh>
        <mesh position={[0, -1.36, .11]}><boxGeometry args={[4.1, .035, .06]} /><meshBasicMaterial color="#65efff" /></mesh>
      </group>;
    })}
    <pointLight color="#4ceaff" intensity={20} distance={20} />
  </group>;
}

function GrowthSystem() {
  return <group position={[0, 0, -120]}>
    {Array.from({ length: 6 }, (_, index) => <group key={index} position={[(index - 2.5) * 2.2, 1.1 + Math.sin(index) * .35, -index * 1.35]}>
      <mesh><cylinderGeometry args={[.56, .72, .18, 32]} /><primitive object={TITANIUM} attach="material" /></mesh>
      <mesh position={[0, .12, 0]}><cylinderGeometry args={[.36, .36, .025, 32]} /><meshBasicMaterial color={index % 2 ? "#7966ff" : "#49eaff"} transparent opacity={.9} /></mesh>
      {index < 5 && <Line points={[[.4, .12, 0], [2.0, .12 + Math.sin(index + 1) * .35 - Math.sin(index) * .35, -1.35]]} color="#52eafc" transparent opacity={.65} lineWidth={1.2} />}
    </group>)}
    <pointLight color="#5c6dff" intensity={19} distance={16} />
  </group>;
}

function KnowledgeArchive() {
  return <group position={[0, 0, -145]}>
    {Array.from({ length: 11 }, (_, index) => {
      const height = 1.9 + (index % 5) * .55;
      return <mesh key={index} position={[(index - 5) * 1.26, height / 2, -Math.abs(index - 5) * .24]}><boxGeometry args={[.55, height, .55]} /><primitive object={index === 5 ? CYAN : TITANIUM} attach="material" /></mesh>;
    })}
    <mesh position={[0, 5.2, -1]}><boxGeometry args={[14.7, .28, .8]} /><primitive object={DARK} attach="material" /></mesh>
    <pointLight color="#d2fbff" intensity={12} distance={16} />
  </group>;
}

function CommandDeck() {
  return <group position={[0, 0, -170]}>
    <mesh position={[0, .75, -1]}><boxGeometry args={[8.6, 1.5, 2.2]} /><primitive object={DARK} attach="material" /></mesh>
    <mesh position={[0, 1.56, -1]}><boxGeometry args={[8.95, .04, 2.45]} /><meshBasicMaterial color="#5beeff" transparent opacity={.72} /></mesh>
    <mesh position={[0, 3.4, -4]}><boxGeometry args={[11, 4.5, .22]} /><primitive object={TITANIUM} attach="material" /></mesh>
    <mesh position={[0, 3.4, -3.86]}><planeGeometry args={[9.7, 3.5]} /><meshBasicMaterial color="#0f7c9c" transparent opacity={.16} /></mesh>
    <pointLight color="#6fefff" intensity={23} distance={20} />
  </group>;
}

function Interior({ projects, reduced }: { projects: ProjectSignal[]; reduced: boolean }) {
  return <><fog attach="fog" args={["#030a10", 22, 78]} /><Camera reduced={reduced} />
    <Environment resolution={128} frames={1}><Lightformer form="rect" intensity={3.2} color="#d6fbff" position={[0, 8, -60]} rotation={[Math.PI / 2, 0, 0]} scale={[15, 12, 1]} /><Lightformer form="rect" intensity={2} color="#36dfff" position={[-9, 3, -90]} rotation={[0, Math.PI / 3, 0]} scale={[7, 4, 1]} /><Lightformer form="rect" intensity={1.4} color="#836aff" position={[8, 4, -35]} rotation={[0, -Math.PI / 3, 0]} scale={[6, 4, 1]} /></Environment>
    <ambientLight intensity={.16} /><directionalLight position={[3, 12, 8]} intensity={1.4} color="#d5f9ff" castShadow shadow-mapSize={[1024, 1024]} />
    <LabShell /><Core /><ModuleFrames z={-23} /><NeuralNetwork /><ModuleFrames z={-46} color="#7d6aff" /><Globe /><ModuleFrames z={-70} /><ProjectArray projects={projects} /><GrowthSystem /><KnowledgeArchive /><CommandDeck />
    <ContactShadows position={[0, -.12, -88]} opacity={.5} scale={35} blur={2.5} far={30} />
  </>;
}

export function AICommandWorld({ projects }: { projects: ProjectSignal[] }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [coarse, setCoarse] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    const detect = () => {
      setReduced(motion.matches); setCoarse(pointer.matches);
      try { const canvas = document.createElement("canvas"); setSupported(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"))); } catch { setSupported(false); }
    };
    detect(); motion.addEventListener("change", detect); pointer.addEventListener("change", detect);
    return () => { motion.removeEventListener("change", detect); pointer.removeEventListener("change", detect); };
  }, []);
  if (!supported) return null;
  return <div className="ai-world" aria-hidden="true"><Canvas camera={{ position: [0, 1.7, 13], fov: 40, near: .1, far: 250 }} dpr={coarse ? [1, 1.1] : [1, 1.45]} gl={{ antialias: !coarse, alpha: false, powerPreference: "high-performance" }} shadows={!coarse} onCreated={({ gl }) => { gl.setClearColor("#030a10"); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.08; }}><Suspense fallback={null}><Interior projects={projects} reduced={reduced} /></Suspense></Canvas></div>;
}
