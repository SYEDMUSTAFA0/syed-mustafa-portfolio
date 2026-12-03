"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { createHorizonDomeMaterial } from "./QuantumShaders";
import { universeState } from "./universe-state";

const ARCH_DARK = new THREE.MeshPhysicalMaterial({
  color: "#09111b",
  metalness: 0.78,
  roughness: 0.3,
  clearcoat: 0.5,
});

const TITANIUM_RIB = new THREE.MeshStandardMaterial({
  color: "#1b2836",
  metalness: 0.9,
  roughness: 0.25,
});

const GLASS_BLADE = new THREE.MeshPhysicalMaterial({
  color: "#1a3c54",
  metalness: 0.15,
  roughness: 0.08,
  transmission: 0.55,
  transparent: true,
  opacity: 0.42,
  ior: 1.48,
});

const SILVER_EDGE = new THREE.MeshStandardMaterial({
  color: "#9eb3c4",
  metalness: 0.85,
  roughness: 0.22,
});

export const CAPABILITY_NODE_POSITIONS: [number, number, number][] = [
  [-7.2, 3.2, 2.2],  // 0 Frontend
  [-8.6, 2.5, 0.4],  // 1 Backend
  [-6.2, 2.0, -0.4], // 2 Full-stack architecture
  [-7.8, 1.3, 1.8],  // 3 APIs & databases
  [-9.1, 3.5, 2.6],  // 4 Cloud & deployment
  [-5.6, 3.6, 1.2],  // 5 UI/UX & creative tools
  [-6.9, 1.1, -1.5], // 6 SEO & digital marketing
  [-8.8, 1.6, -1.2], // 7 GIS & mapping
  [-7.3, 4.1, 0.5],  // 8 AI integration & automation
];

function CapabilityConstellation({ reduced }: { reduced: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const nodeRefs = useRef<(THREE.Group | null)[]>([]);

  const connections = useMemo(() => {
    const pairs: [number, number][] = [
      [0, 2], [1, 2], [2, 3], [2, 4], [0, 5], [1, 3], [3, 6], [6, 7], [2, 8], [8, 0], [8, 4], [5, 6],
    ];
    return pairs.map(([a, b]) => [
      new THREE.Vector3(...CAPABILITY_NODE_POSITIONS[a]),
      new THREE.Vector3(...CAPABILITY_NODE_POSITIONS[b]),
    ] as [THREE.Vector3, THREE.Vector3]);
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const active = universeState.activeDisciplineIndex;
    nodeRefs.current.forEach((node, idx) => {
      if (!node) return;
      const isActive = active === idx;
      const targetScale = isActive ? 1.42 : active === null ? 1 : 0.82;
      node.scale.x = THREE.MathUtils.damp(node.scale.x, targetScale, 5, delta);
      node.scale.y = node.scale.x;
      node.scale.z = node.scale.x;
      if (!reduced) {
        node.rotation.y = t * (isActive ? 0.9 : 0.25) + idx;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {CAPABILITY_NODE_POSITIONS.map((pos, idx) => {
        const isViolet = idx === 6 || idx === 8;
        return (
          <group
            key={idx}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            position={pos}
          >
            {/* Outer machined collar */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.34, 0.025, 12, 36]} />
              <primitive object={SILVER_EDGE} attach="material" />
            </mesh>
            {/* Precision core prism */}
            <mesh>
              <octahedronGeometry args={[0.2, 0]} />
              <meshPhysicalMaterial
                color={isViolet ? "#a695ff" : "#56efff"}
                emissive={isViolet ? "#5a42e6" : "#15a8c9"}
                emissiveIntensity={0.85}
                metalness={0.55}
                roughness={0.18}
                clearcoat={0.9}
              />
            </mesh>
          </group>
        );
      })}
      {connections.map((pts, i) => (
        <Line key={i} points={pts} color="#3ddcf5" transparent opacity={0.28} lineWidth={1} />
      ))}
      <pointLight position={[-7.2, 2.6, 1.0]} color="#49e9ff" intensity={7} distance={10} decay={2} />
    </group>
  );
}

function IndustryWorldsArc({ reduced }: { reduced: boolean }) {
  const arcRef = useRef<THREE.Group>(null);
  const monoliths = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const angle = -0.68 + (idx / 11) * 1.36;
      const radius = 6.8;
      return {
        pos: [
          4.2 + Math.sin(angle) * radius * 0.55,
          0,
          -2.4 - Math.cos(angle) * 3.8,
        ] as [number, number, number],
        rotY: -angle * 0.7,
        height: 1.55 + (idx % 3) * 0.45,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (reduced || !arcRef.current) return;
    arcRef.current.children.forEach((child, idx) => {
      const active = universeState.activeIndustryIndex === idx;
      const targetY = active ? 0.22 + Math.sin(clock.elapsedTime * 1.4) * 0.04 : 0;
      child.position.y = THREE.MathUtils.lerp(child.position.y, targetY, 0.08);
    });
  });

  return (
    <group ref={arcRef}>
      {monoliths.map((m, idx) => (
        <group key={idx} position={m.pos} rotation={[0, m.rotY, 0]}>
          <mesh position={[0, m.height / 2, 0]} castShadow>
            <boxGeometry args={[0.42, m.height, 0.18]} />
            <primitive object={TITANIUM_RIB} attach="material" />
          </mesh>
          <mesh position={[0, m.height / 2 + 0.12, 0.1]}>
            <boxGeometry args={[0.32, m.height * 0.72, 0.03]} />
            <primitive object={GLASS_BLADE} attach="material" />
          </mesh>
          <mesh position={[0, m.height + 0.04, 0]}>
            <boxGeometry args={[0.44, 0.025, 0.2]} />
            <meshBasicMaterial color={idx % 3 === 0 ? "#8b7bff" : "#3cebff"} transparent opacity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ProjectStageFrames() {
  const frames = [-3.6, 0, 3.6];
  return (
    <group position={[0, 0, -7.8]}>
      {frames.map((x, idx) => (
        <group key={x} position={[x, 2.35 + (idx === 1 ? 0.25 : 0), idx === 1 ? -0.6 : 0.3]} rotation={[0, -x * 0.06, 0]}>
          <mesh>
            <boxGeometry args={[2.95, 1.95, 0.09]} />
            <primitive object={ARCH_DARK} attach="material" />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[2.72, 1.72]} />
            <primitive object={GLASS_BLADE} attach="material" />
          </mesh>
          <mesh position={[0, -1.0, 0.05]}>
            <boxGeometry args={[2.95, 0.025, 0.1]} />
            <meshBasicMaterial color="#3eeeff" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, 3.2, -5.8]} color="#68efff" intensity={8} distance={13} decay={2} />
    </group>
  );
}

function GrowthSpire() {
  return (
    <group position={[-4.5, 0, -6.5]}>
      {Array.from({ length: 7 }, (_, i) => {
        const h = 0.55 + i * 0.36;
        return (
          <group key={i} position={[i * 0.68 - 2.0, 0, -i * 0.42]}>
            <mesh position={[0, h / 2, 0]}>
              <cylinderGeometry args={[0.18, 0.24, h, 24]} />
              <primitive object={TITANIUM_RIB} attach="material" />
            </mesh>
            <mesh position={[0, h + 0.03, 0]}>
              <cylinderGeometry args={[0.19, 0.19, 0.02, 24]} />
              <meshBasicMaterial color={i >= 5 ? "#9586ff" : "#42ebff"} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function KnowledgeVault() {
  return (
    <group position={[5.6, 0, 2.6]} rotation={[0, -0.55, 0]}>
      {Array.from({ length: 5 }, (_, i) => {
        const h = 2.4 + (i === 2 ? 0.9 : (i % 2) * 0.45);
        return (
          <group key={i} position={[(i - 2) * 0.56, 0, Math.abs(i - 2) * 0.18]}>
            <mesh position={[0, h / 2, 0]}>
              <boxGeometry args={[0.14, h, 0.72]} />
              <primitive object={GLASS_BLADE} attach="material" />
            </mesh>
            <mesh position={[0, h + 0.02, 0]}>
              <boxGeometry args={[0.15, 0.03, 0.74]} />
              <primitive object={SILVER_EDGE} attach="material" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function LaboratoryArchitecture({
  reduced,
  mobile,
}: {
  reduced: boolean;
  mobile: boolean;
}) {
  const domeMat = useMemo(() => createHorizonDomeMaterial(), []);

  // Curved architectural fins arranged in a non-repetitive radial amphitheater
  const amphitheaterRibs = useMemo(() => {
    const count = mobile ? 8 : 14;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const angle = -Math.PI * 0.82 + t * Math.PI * 1.64;
      const radius = 14.2 + (i % 2) * 1.1;
      return {
        x: Math.sin(angle) * radius,
        z: Math.cos(angle) * radius - 1.5,
        rotY: angle + Math.PI,
        height: 8.5 + Math.sin(t * Math.PI) * 2.5,
      };
    });
  }, [mobile]);

  return (
    <group>
      {/* Horizon Atmospheric Gradient Dome */}
      <mesh scale={68}>
        <sphereGeometry args={[1, 32, 24]} />
        <primitive object={domeMat} attach="material" />
      </mesh>

      {/* Brushed Obsidian Clearcoat Deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -1]} receiveShadow>
        <circleGeometry args={[28, 72]} />
        <meshPhysicalMaterial
          color="#050c14"
          metalness={0.84}
          roughness={0.22}
          clearcoat={0.9}
          clearcoatRoughness={0.18}
          envMapIntensity={1.65}
        />
      </mesh>

      {/* Architectural Deck Rings (recessed metallic inlays, NOT neon grid) */}
      {[4.6, 8.8, 13.4].map((r, idx) => (
        <mesh key={r} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.03, 96]} />
          <meshStandardMaterial
            color={idx === 0 ? "#4be9ff" : "#1c3144"}
            emissive={idx === 0 ? "#138aa4" : "#000000"}
            emissiveIntensity={idx === 0 ? 0.55 : 0}
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Curved Observatory Amphitheater Fins */}
      {amphitheaterRibs.map((rib, idx) => (
        <group key={idx} position={[rib.x, 0, rib.z]} rotation={[0, rib.rotY, 0]}>
          <mesh position={[0, rib.height / 2, 0]}>
            <boxGeometry args={[0.38, rib.height, 1.45]} />
            <primitive object={ARCH_DARK} attach="material" />
          </mesh>
          <mesh position={[0, rib.height * 0.48, 0.74]}>
            <boxGeometry args={[0.04, rib.height * 0.85, 0.03]} />
            <meshBasicMaterial
              color={idx % 3 === 0 ? "#8b7bff" : "#3adfff"}
              transparent
              opacity={0.32}
            />
          </mesh>
        </group>
      ))}

      {/* Distinct Zone Installations */}
      <CapabilityConstellation reduced={reduced} />
      {!mobile && <IndustryWorldsArc reduced={reduced} />}
      {!mobile && <ProjectStageFrames />}
      {!mobile && <GrowthSpire />}
      {!mobile && <KnowledgeVault />}
    </group>
  );
}
