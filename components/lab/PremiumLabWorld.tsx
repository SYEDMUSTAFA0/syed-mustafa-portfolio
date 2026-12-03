"use client";
/* eslint-disable react-hooks/immutability */

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const TITANIUM = new THREE.MeshPhysicalMaterial({ color: "#353f47", metalness: .94, roughness: .22, clearcoat: .85, clearcoatRoughness: .18 });
const CARBON = new THREE.MeshStandardMaterial({ color: "#0b1116", metalness: .74, roughness: .32 });
const CERAMIC = new THREE.MeshStandardMaterial({ color: "#bfcbd2", metalness: .5, roughness: .3 });
const INSET = new THREE.MeshStandardMaterial({ color: "#071017", metalness: .7, roughness: .16 });

function Camera() {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(-1.05, 2.85, -1.2));
  useFrame(({ clock }) => {
    const rig = camera as THREE.PerspectiveCamera;
    rig.position.x = THREE.MathUtils.lerp(rig.position.x, Math.sin(clock.elapsedTime * .12) * .11, .018);
    rig.position.y = THREE.MathUtils.lerp(rig.position.y, 2.7, .025);
    rig.lookAt(target.current);
  });
  return null;
}

function Laboratory() {
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.14, 0]} receiveShadow><planeGeometry args={[52, 38]} /><meshPhysicalMaterial color="#101a20" metalness={.78} roughness={.25} clearcoat={.65} /></mesh>
    <mesh position={[0, 8.3, -7]}><boxGeometry args={[29, .38, 1.2]} /><primitive object={CARBON} attach="material" /></mesh>
    <mesh position={[-13.5, 3.6, -7]}><boxGeometry args={[.9, 7.2, 1]} /><primitive object={CARBON} attach="material" /></mesh>
    <mesh position={[13.5, 3.6, -7]}><boxGeometry args={[.9, 7.2, 1]} /><primitive object={CARBON} attach="material" /></mesh>
    <mesh position={[0, 3.4, -9]}><boxGeometry args={[28, 6.8, .5]} /><meshStandardMaterial color="#0a141b" metalness={.65} roughness={.42} /></mesh>
    {[-9, -4.5, 4.5, 9].map((x) => <mesh key={x} position={[x, 3.8, -8.68]}><boxGeometry args={[2.3, 4.2, .04]} /><meshPhysicalMaterial color="#386b84" transparent opacity={.12} metalness={.8} roughness={.08} transmission={.25} /></mesh>)}
    <spotLight position={[-7, 8, 5]} angle={.42} penumbra={.75} intensity={105} color="#d9fbff" distance={25} castShadow />
    <spotLight position={[7, 7, 2]} angle={.5} penumbra={.7} intensity={62} color="#9deeff" distance={22} />
    <pointLight position={[0, 3.2, 3]} intensity={17} color="#71eaff" distance={13} />
  </group>;
}

function Eye({ side }: { side: number }) {
  return <group position={[side * .46, .2, .72]} rotation={[0, side * -.18, 0]}>
    <mesh><boxGeometry args={[.48, .12, .08]} /><meshBasicMaterial color="#9df8ff" /></mesh>
    <pointLight color="#66efff" intensity={3.5} distance={3} />
  </group>;
}

function SentinelHead() {
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (head.current) head.current.rotation.y = Math.sin(clock.elapsedTime * .3) * .035; });
  return <group ref={head} position={[2.1, 4.7, -.9]}>
    <RoundedBox args={[2.25, 1.95, 1.55]} radius={.22} smoothness={5} castShadow><primitive object={TITANIUM} attach="material" /></RoundedBox>
    <RoundedBox args={[1.72, 1.18, .18]} radius={.12} smoothness={4} position={[0, -.04, .82]}><primitive object={INSET} attach="material" /></RoundedBox>
    <mesh position={[-.62, -.03, .93]} rotation={[0, 0, -.22]}><boxGeometry args={[.48, .86, .09]} /><primitive object={CERAMIC} attach="material" /></mesh>
    <mesh position={[.62, -.03, .93]} rotation={[0, 0, .22]}><boxGeometry args={[.48, .86, .09]} /><primitive object={CERAMIC} attach="material" /></mesh>
    <mesh position={[0, -.08, .95]}><boxGeometry args={[.18, .72, .1]} /><primitive object={TITANIUM} attach="material" /></mesh>
    <mesh position={[0, .84, .8]}><boxGeometry args={[1.5, .19, .12]} /><primitive object={CERAMIC} attach="material" /></mesh>
    <mesh position={[0, -.7, .82]}><boxGeometry args={[1.15, .23, .12]} /><primitive object={CERAMIC} attach="material" /></mesh>
    {[-1, 1].map((side) => <group key={side} position={[side * 1.2, 0, 0]}><mesh rotation={[0, 0, side * .2]}><boxGeometry args={[.35, 1.15, 1.28]} /><primitive object={CARBON} attach="material" /></mesh><mesh position={[side * .06, .43, .69]}><boxGeometry args={[.11, .42, .07]} /><meshBasicMaterial color="#7cefff" transparent opacity={.8} /></mesh></group>)}
    <Eye side={-1} /><Eye side={1} />
  </group>;
}

function SentinelTorso() {
  const core = useRef<THREE.Group>(null);
  useFrame(({ clock }) => { if (core.current) core.current.rotation.z = clock.elapsedTime * .18; });
  return <group position={[2.1, 0, -.95]}>
    <group position={[0, 2.8, 0]}>{[0, 1, 2].map((index) => <mesh key={index} position={[0, -index * .22, 0]}><cylinderGeometry args={[.34 - index * .04, .42 - index * .04, .16, 24]} /><primitive object={CARBON} attach="material" /></mesh>)}</group>
    <RoundedBox args={[3.7, 2.7, 1.28]} radius={.2} smoothness={5} position={[0, 1.85, 0]} castShadow><primitive object={TITANIUM} attach="material" /></RoundedBox>
    <RoundedBox args={[2.65, 2.05, .26]} radius={.13} smoothness={4} position={[0, 1.95, .72]}><primitive object={CARBON} attach="material" /></RoundedBox>
    <mesh position={[0, 2.68, .91]}><boxGeometry args={[2.1, .15, .08]} /><primitive object={CERAMIC} attach="material" /></mesh>
    <mesh position={[0, 1.21, .91]}><boxGeometry args={[1.65, .16, .08]} /><primitive object={CERAMIC} attach="material" /></mesh>
    <group ref={core} position={[0, 1.96, .92]}><mesh><cylinderGeometry args={[.42, .42, .1, 32]} /><meshPhysicalMaterial color="#9ff8ff" emissive="#0eaaca" emissiveIntensity={1.8} metalness={.5} roughness={.13} /></mesh><mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[.57, .04, 12, 52]} /><meshBasicMaterial color="#d2fbff" /></mesh><pointLight color="#57edff" intensity={10} distance={6} /></group>
    {[-1, 1].map((side) => <group key={side} position={[side * 2.22, 2.25, -.05]} rotation={[0, 0, side * -.16]}><mesh><cylinderGeometry args={[.62, .78, 1.5, 24]} /><primitive object={TITANIUM} attach="material" /></mesh><mesh position={[side * .1, -.94, .05]} rotation={[0, 0, side * .16]}><cylinderGeometry args={[.42, .5, 1.6, 20]} /><primitive object={CARBON} attach="material" /></mesh><mesh position={[0, .68, .64]}><boxGeometry args={[.38, .38, .12]} /><meshBasicMaterial color="#73efff" /></mesh></group>)}
    <mesh position={[0, .18, .08]}><boxGeometry args={[3, .55, 1]} /><primitive object={CARBON} attach="material" /></mesh>
  </group>;
}

function Sentinel() {
  return <group><SentinelTorso /><SentinelHead /><pointLight position={[2.1, 5.2, 2]} color="#d4fbff" intensity={11} distance={10} /></group>;
}

function HumanoidAsset() {
  const rig = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF("/models/humanoid-lab.glb");
  const { actions } = useAnimations(animations, rig);

  useEffect(() => {
    const idle = actions.Idle ?? actions.idle ?? Object.values(actions)[0];
    idle?.reset().fadeIn(.55).play();
    return () => { idle?.fadeOut(.25); };
  }, [actions]);

  useFrame(({ clock }) => {
    if (!rig.current) return;
    rig.current.rotation.y = -.43 + Math.sin(clock.elapsedTime * .16) * .045;
    rig.current.position.y = -.82 + Math.sin(clock.elapsedTime * .45) * .025;
  });

  return <group ref={rig} position={[5.55, -1.45, -1.35]} scale={3.35}>
    <primitive object={scene} />
    <pointLight position={[0, 2.2, 2.2]} color="#c6f8ff" intensity={7} distance={7} />
  </group>;
}

function Scene({ reduced }: { reduced: boolean }) {
  return <><fog attach="fog" args={["#061017", 25, 42]} /><Camera />
    <Environment resolution={128} frames={1}><Lightformer form="rect" intensity={4} color="#d6fcff" position={[-4, 8, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 6, 1]} /><Lightformer form="rect" intensity={2} color="#8773ff" position={[8, 6, -3]} rotation={[0, -Math.PI / 3, 0]} scale={[5, 5, 1]} /></Environment>
    <ambientLight intensity={.24} /><Laboratory /><HumanoidAsset /><ContactShadows position={[0, -.1, 0]} scale={20} blur={2.4} opacity={.58} far={12} /></>;
}

useGLTF.preload("/models/humanoid-lab.glb");

export function PremiumLabWorld() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => { try { const canvas = document.createElement("canvas"); setEnabled(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"))); } catch { setEnabled(false); } }, []);
  if (!enabled) return null;
  return <div className="premium-lab-world" aria-hidden="true"><Canvas camera={{ position: [0, 2.7, 13], fov: 39, near: .1, far: 80 }} dpr={[1, 1.4]} gl={{ antialias:true,alpha:false,powerPreference:"high-performance" }} shadows onCreated={({ gl }) => { gl.setClearColor("#061017"); gl.toneMapping=THREE.ACESFilmicToneMapping; gl.toneMappingExposure=1.28; }}><Suspense fallback={null}><Scene reduced={false} /></Suspense></Canvas></div>;
}
