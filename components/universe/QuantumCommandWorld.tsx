"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { AICoreEntity } from "./AICoreEntity";
import { LaboratoryArchitecture } from "./LaboratoryArchitecture";
import { CinematicCamera } from "./CinematicCamera";
import {
  setUniverseDeviceFlags,
  setUniversePointer,
  universeState,
} from "./universe-state";

function PointerSmoother() {
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setUniversePointer(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1
      );
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame((_, delta) => {
    universeState.pointerSmooth.x = THREE.MathUtils.damp(
      universeState.pointerSmooth.x,
      universeState.pointer.x,
      5,
      delta
    );
    universeState.pointerSmooth.y = THREE.MathUtils.damp(
      universeState.pointerSmooth.y,
      universeState.pointer.y,
      5,
      delta
    );
  });

  return null;
}

function UniverseScene({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  return (
    <>
      <fog attach="fog" args={["#040910", 14, 48]} />
      <PointerSmoother />
      <CinematicCamera reduced={reduced} mobile={mobile} />

      <Environment resolution={mobile ? 64 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#dffbff"
          position={[-5, 9, 5]}
          rotation={[Math.PI / 2.2, 0, 0]}
          scale={[10, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#46e8ff"
          position={[8, 4, -2]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[6, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#8f7dff"
          position={[-9, 3, -5]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[6, 4, 1]}
        />
      </Environment>

      <ambientLight intensity={0.22} color="#9bc7dd" />

      <spotLight
        position={[-4.5, 9.5, 7.5]}
        angle={0.44}
        penumbra={0.82}
        intensity={140}
        color="#e9fbff"
        distance={32}
        decay={1.8}
        castShadow={!mobile}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      <spotLight
        position={[6.5, 6.2, -5.5]}
        angle={0.55}
        penumbra={0.85}
        intensity={85}
        color="#3ae8ff"
        distance={26}
        decay={1.8}
      />

      <pointLight position={[-6, 4.5, -5]} intensity={14} color="#8472ff" distance={18} decay={2} />

      <LaboratoryArchitecture reduced={reduced} mobile={mobile} />
      <AICoreEntity reduced={reduced} mobile={mobile} />

      {!mobile && (
        <ContactShadows
          position={[0, 0.01, 0]}
          scale={18}
          blur={2.4}
          opacity={0.62}
          far={8}
        />
      )}
    </>
  );
}

export function QuantumCommandWorld() {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [reduced, setReduced] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseMq = window.matchMedia("(max-width: 820px), (pointer: coarse)");

    const update = () => {
      setReduced(motionMq.matches);
      setMobile(coarseMq.matches);
      setUniverseDeviceFlags(motionMq.matches, coarseMq.matches);
    };

    const raf = window.requestAnimationFrame(() => {
      update();
      try {
        const c = document.createElement("canvas");
        const ok = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
        setWebglReady(ok);
      } catch {
        setWebglReady(false);
      }
    });

    motionMq.addEventListener("change", update);
    coarseMq.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(raf);
      motionMq.removeEventListener("change", update);
      coarseMq.removeEventListener("change", update);
    };
  }, []);

  if (webglReady === false) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_70%_60%_at_65%_30%,rgba(56,232,255,0.14),transparent_60%),radial-gradient(ellipse_50%_60%_at_20%_70%,rgba(139,123,255,0.1),transparent_55%),linear-gradient(180deg,#03070c_0%,#06111f_55%,#03070c_100%)]"
        aria-hidden="true"
      />
    );
  }

  if (webglReady === null) {
    return <div className="pointer-events-none fixed inset-0 z-0 bg-[#03070c]" aria-hidden="true" />;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ position: [-1.45, 2.75, 7.6], fov: 38, near: 0.1, far: 120 }}
        dpr={mobile ? [1, 1.15] : [1, 1.5]}
        shadows={!mobile}
        gl={{
          antialias: !mobile,
          alpha: false,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#03070c");
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
        }}
      >
        <Suspense fallback={null}>
          <UniverseScene reduced={reduced} mobile={mobile} />
        </Suspense>
      </Canvas>
    </div>
  );
}
