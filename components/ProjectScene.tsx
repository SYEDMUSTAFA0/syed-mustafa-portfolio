"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lerp, scrollState } from "@/lib/scroll-state";

gsap.registerPlugin(ScrollTrigger);

const FONT = "/fonts/SpaceGrotesk-700.ttf";

function ProjectObjects({ title, thumbnail }: { title: string; thumbnail: string | null }) {
  const group = useRef<THREE.Group>(null);
  const panel = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const url = thumbnail && /^https?:\/\//.test(thumbnail) ? thumbnail : null;
  const tex = useTexture(url ?? "/favicon.ico", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
  });

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const { x, y } = scrollState.pointerSmooth;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, x * 0.22 + Math.sin(t * 0.15) * 0.06, 0.06);
      g.rotation.x = lerp(g.rotation.x, -y * 0.14, 0.06);
      if (ring.current) {
        ring.current.rotation.z = t * 0.2;
        ring.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.5) * 0.1;
      }
    }
    if (panel.current) panel.current.position.y = Math.sin(t * 0.7) * 0.1;
  });

  return (
    <group ref={group}>
      {/* floating project panel */}
      <group ref={panel} position={[1.8, -0.3, -2]} rotation={[0.06, -0.45, 0.04]}>
        <mesh>
          <boxGeometry args={[4.4, 2.7, 0.14]} />
          <meshStandardMaterial color="#1b2027" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[4.1, 2.45]} />
          <meshBasicMaterial map={url ? tex : undefined} color={url ? undefined : "#1a2030"} toneMapped={false} />
        </mesh>
        <mesh position={[0, -1.75, 0.1]}>
          <boxGeometry args={[4.4, 0.05, 0.14]} />
          <meshBasicMaterial color="#ff5a26" />
        </mesh>
      </group>

      {/* orbit ring */}
      <mesh ref={ring} position={[1.8, -0.3, -3.4]}>
        <torusGeometry args={[3.1, 0.025, 8, 100]} />
        <meshBasicMaterial color="#6ea8fe" transparent opacity={0.4} />
      </mesh>

      {/* wireframe satellite */}
      <Float speed={1.4} rotationIntensity={0.7} floatIntensity={1} position={[-3.6, 1.2, -4]}>
        <mesh>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshBasicMaterial color="#ff5a26" wireframe transparent opacity={0.5} />
        </mesh>
      </Float>

      {/* project title floating */}
      <Text
        font={FONT}
        fontSize={0.42}
        anchorX="left"
        anchorY="middle"
        position={[-4.4, -1.9, -1]}
        color="#9aa3ad"
        maxWidth={5}
      >
        {title.toUpperCase()}
      </Text>

      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 8, 4]} intensity={1.2} color="#dfe6ff" />
      <pointLight position={[-6, 2, -6]} intensity={50} color="#ff5a26" distance={40} />
    </group>
  );
}

function Rig() {
  const { camera } = useThree();
  useFrame((_, delta) => {
    scrollState.pointerSmooth.x = lerp(scrollState.pointerSmooth.x, scrollState.pointer.x, 0.06);
    scrollState.pointerSmooth.y = lerp(scrollState.pointerSmooth.y, scrollState.pointer.y, 0.06);
    camera.position.x = lerp(camera.position.x, scrollState.pointerSmooth.x * 0.5, 0.05);
    camera.position.y = lerp(camera.position.y, 0.4 - scrollState.pointerSmooth.y * 0.35, 0.05);
    camera.lookAt(0, 0, -4);
  });
  return null;
}

function PointerTracker() {
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return null;
}

export default function ProjectScene({ title, thumbnail }: { title: string; thumbnail: string | null }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollState.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollState.coarse = window.matchMedia("(pointer: coarse)").matches;
    try {
      const c = document.createElement("canvas");
      setSupported(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setSupported(false);
    }
  }, []);

  // fade + drift out as user scrolls past the hero
  useEffect(() => {
    if (!supported || !wrapRef.current) return;
    const el = wrapRef.current;
    const st = gsap.to(el, {
      opacity: 0,
      y: -60,
      ease: "none",
      scrollTrigger: {
        trigger: el.parentElement,
        start: "top top",
        end: "60% top",
        scrub: true,
      },
    });
    return () => {
      st.scrollTrigger?.kill();
      st.kill();
    };
  }, [supported]);

  if (!supported) return null;

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ fov: 45, near: 0.1, far: 80, position: [0, 0.4, 7] }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#0a0a12"]} />
        <fog attach="fog" args={["#0a0a12", 12, 40]} />
        <Suspense fallback={null}>
          <PointerTracker />
          <Rig />
          <ProjectObjects title={title} thumbnail={thumbnail} />
        </Suspense>
      </Canvas>
    </div>
  );
}
