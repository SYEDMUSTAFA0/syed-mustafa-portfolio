"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Line, Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { clamp01, lerp, scrollState, SEGMENT, smooth } from "@/lib/scroll-state";

const FONT = "/fonts/SpaceGrotesk-700.ttf";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* shared materials                                                    */
/* ------------------------------------------------------------------ */

const MAT = {
  steel: new THREE.MeshStandardMaterial({ color: "#2a2f3a", metalness: 0.85, roughness: 0.32 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: "#8b5cf6",
    metalness: 0.1,
    roughness: 0.12,
    transmission: 0.55,
    thickness: 1.2,
    transparent: true,
    opacity: 0.9,
  }),
  wire: new THREE.MeshBasicMaterial({ color: "#8b5cf6", wireframe: true, transparent: true, opacity: 0.5 }),
  panel: new THREE.MeshStandardMaterial({ color: "#141824", metalness: 0.6, roughness: 0.4 }),
};

/* ------------------------------------------------------------------ */
/* HERO — giant 3D typography + floating forms                          */
/* ------------------------------------------------------------------ */

export function HeroScene() {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const knot = useRef<THREE.Mesh>(null);
  const textRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "hero");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.hero = pr;
    const enter = smooth(clamp01(pr * 1.6));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, x * 0.14 + Math.sin(t * 0.12) * 0.08, 0.06);
      g.rotation.x = lerp(g.rotation.x, -y * 0.08, 0.06);
      if (ring.current) ring.current.rotation.z = t * 0.15;
      if (knot.current) {
        knot.current.rotation.x = t * 0.22;
        knot.current.rotation.y = t * 0.3;
      }
    }
    g.position.z = z + (1 - enter) * 26;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    const s = 0.85 + enter * 0.15;
    g.scale.setScalar(s);
    if (textRef.current) textRef.current.position.y = Math.sin(t * 0.5) * 0.12;
  });

  return (
    <group ref={group}>
      <group ref={textRef} position={[0, 0.4, 0]}>
        <Text
          font={FONT}
          fontSize={1.15}
          letterSpacing={0.02}
          anchorX="center"
          anchorY="middle"
          color="#f4f5f8"
          outlineWidth={0.012}
          outlineColor="#4f7cff"
          outlineOpacity={0.55}
          outlineBlur={0.02}
        >
          {"SYED\nMUSTAFA"}
        </Text>
        <Text
          font={FONT}
          fontSize={0.42}
          anchorX="center"
          anchorY="middle"
          position={[0, -2.35, 0]}
          color="#8b5cf6"
          outlineWidth={0.006}
          outlineColor="#8b5cf6"
          outlineOpacity={0.4}
        >
          FULL STACK · UI · GROWTH
        </Text>
      </group>
      {/* floating forms */}
      <Float speed={1.2} rotationIntensity={0.5} floatIntensity={0.9} position={[-4.4, 1.6, -1]}>
        <mesh ref={ring}>
          <torusGeometry args={[1.5, 0.05, 16, 90]} />
          <meshStandardMaterial color="#4f7cff" metalness={0.9} roughness={0.25} />
        </mesh>
      </Float>
      <Float speed={1.6} rotationIntensity={0.8} floatIntensity={1.1} position={[4.6, -0.8, -2]}>
        <mesh ref={knot}>
          <torusKnotGeometry args={[0.85, 0.26, 140, 20]} />
          <meshPhysicalMaterial
            color="#8b5cf6"
            metalness={0.7}
            roughness={0.18}
            clearcoat={0.6}
            clearcoatRoughness={0.25}
          />
        </mesh>
      </Float>
      <Float speed={1} rotationIntensity={0.4} floatIntensity={0.7} position={[-5.2, -2.4, -3]}>
        <mesh>
          <icosahedronGeometry args={[0.7, 0]} />
          <primitive object={MAT.wire} attach="material" />
        </mesh>
      </Float>
      <Float speed={1.3} rotationIntensity={0.6} floatIntensity={0.8} position={[5.4, 2.4, -4]}>
        <mesh>
          <octahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial color="#3b4256" metalness={0.85} roughness={0.3} />
        </mesh>
      </Float>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* ambient sculpture for about / credentials scenes                    */
/* ------------------------------------------------------------------ */

export function SculptureScene({ id, variant = 0 }: { id: string; variant?: number }) {
  const group = useRef<THREE.Group>(null);
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === id);
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections[id] = pr;
    const enter = smooth(clamp01(pr * 1.5));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 24;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, x * 0.2 + t * 0.05, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.1, 0.05);
      if (a.current) a.current.rotation.set(t * 0.2, t * 0.3, 0);
      if (b.current) b.current.rotation.set(-t * 0.25, t * 0.15, t * 0.1);
      if (c.current) c.current.rotation.z = t * 0.4;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={a} position={[-2.6, 0.6, 0]}>
        <torusKnotGeometry args={[1.15, 0.34, 120, 16]} />
        <meshStandardMaterial color="#39415a" metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh ref={b} position={[2.8, -0.4, -2]}>
        <icosahedronGeometry args={[1.05, 0]} />
        <primitive object={MAT.wire} attach="material" />
      </mesh>
      <mesh ref={c} position={[0.4, 2.4, -4]} rotation={[0.6, 0, 0.4]}>
        <torusGeometry args={[0.9, 0.04, 12, 80]} />
        <meshStandardMaterial color="#4f7cff" metalness={0.9} roughness={0.3} emissive="#4f7cff" emissiveIntensity={0.15} />
      </mesh>
      {variant === 1 && (
        <Float speed={1.4} position={[3.8, 1.8, -1]}>
          <mesh>
            <dodecahedronGeometry args={[0.6, 0]} />
            <meshPhysicalMaterial color="#8b5cf6" metalness={0.6} roughness={0.2} transmission={0.4} transparent opacity={0.85} />
          </mesh>
        </Float>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SCALE — giant 100+                                                    */
/* ------------------------------------------------------------------ */

export function ScaleScene() {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "scale");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.scale = pr;
    const enter = smooth(clamp01(pr * 1.7));
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 30;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced && ring.current) ring.current.rotation.z = t * 0.1;
  });

  return (
    <group ref={group}>
      <Text
        font={FONT}
        fontSize={3.4}
        anchorX="center"
        anchorY="middle"
        position={[0, 0.3, 0]}
        color="#f4f5f8"
        outlineWidth={0.02}
        outlineColor="#4f7cff"
        outlineOpacity={0.6}
        outlineBlur={0.03}
      >
        {"100+"}
      </Text>
      <mesh ref={ring} position={[0, 0.3, -0.5]} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[4.4, 0.03, 8, 120]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.35} />
      </mesh>
      {[[-5, -1.4], [5.2, 1.8], [-4.4, 2.2], [4.6, -2]].map(([x, y], i) => (
        <Float key={i} speed={1 + i * 0.2} position={[x, y, -2 - i]}>
          <mesh>
            <boxGeometry args={[0.5, 0.5, 0.5]} />
            <meshStandardMaterial color={i % 2 ? "#4f7cff" : "#8b5cf6"} metalness={0.8} roughness={0.3} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* INDUSTRIES — arc of sector monoliths                                  */
/* ------------------------------------------------------------------ */

const INDUSTRY_HUES = ["#4f7cff", "#8b5cf6", "#22d3ee", "#f472b6", "#34d399", "#fbbf24"];

export function IndustriesScene({ count = 12 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);
  const items = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 1.5 - Math.PI * 0.75;
      arr.push({
        pos: [Math.sin(a) * 7.5, Math.cos(a * 0.9) * 3.4 - 0.4, -Math.abs(Math.cos(a)) * 5 - 1] as [number, number, number],
        rot: [0.4 + i * 0.13, i * 0.7, 0.2] as [number, number, number],
        color: INDUSTRY_HUES[i % INDUSTRY_HUES.length],
        s: 0.55 + ((i * 37) % 10) / 18,
      });
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "industries");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.industries = pr;
    const enter = smooth(clamp01(pr * 1.4));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 26;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, x * 0.12 + t * 0.03, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.06, 0.05);
    }
    g.children.forEach((child, i) => {
      child.position.y += Math.sin(t * 0.8 + i) * 0.0018;
    });
  });

  return (
    <group ref={group}>
      {items.map((it, i) => (
        <Float key={i} speed={1 + (i % 4) * 0.25} floatIntensity={0.7} rotationIntensity={0.4}>
          <mesh position={it.pos} rotation={it.rot} scale={it.s}>
            <boxGeometry args={[0.8, 1.15, 0.8]} />
            <meshStandardMaterial
              color={it.color}
              metalness={0.75}
              roughness={0.3}
              emissive={it.color}
              emissiveIntensity={0.06}
            />
          </mesh>
          <mesh position={[it.pos[0], it.pos[1] + 0.95 * it.s, it.pos[2]]}>
            <boxGeometry args={[0.5 * it.s, 0.06, 0.5 * it.s]} />
            <meshBasicMaterial color="#f4f5f8" transparent opacity={0.5} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SKILLS — interactive constellation                                    */
/* ------------------------------------------------------------------ */

export interface SkillNode {
  name: string;
  category: string;
}

export function SkillsScene({ skills }: { skills: SkillNode[] }) {
  const group = useRef<THREE.Group>(null);
  const nodes = useMemo(() => {
    // flatten to a single ring of unique tech names, capped for perf
    const flat = skills.slice(0, 26);
    return flat.map((s, i) => {
      const a = (i / flat.length) * Math.PI * 2;
      const r = 4.2 + ((i * 13) % 5) * 0.9;
      const y = Math.sin(a * 3 + i) * 2.4;
      return { ...s, pos: [Math.cos(a) * r, y, Math.sin(a) * r * 0.6 - 2] as [number, number, number] };
    });
  }, [skills]);

  const lines = useMemo(() => {
    const pts: [number, number, number][] = [];
    nodes.forEach((n, i) => {
      pts.push([0, 0, -2], n.pos);
      if (i % 3 === 0 && i + 1 < nodes.length) pts.push(n.pos, nodes[i + 1].pos);
    });
    return pts;
  }, [nodes]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "skills");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.skills = pr;
    const enter = smooth(clamp01(pr * 1.4));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 28;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, t * 0.06 + x * 0.25, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.12, 0.05);
    }
    g.scale.setScalar(0.8 + enter * 0.2);
  });

  // client-only render (canvas mounts post-hydration), safe to read matchMedia
  const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const shown = coarse ? nodes.slice(0, 14) : nodes;

  return (
    <group ref={group}>
      {/* hub */}
      <mesh position={[0, 0, -2]}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshPhysicalMaterial color="#8b5cf6" metalness= {0.4} roughness={0.2} transmission={0.5} transparent opacity={0.9} />
      </mesh>
      <Line points={lines} color="#4f7cff" transparent opacity={0.22} lineWidth={1} />
      {shown.map((n, i) => (
        <group key={n.name + i} position={n.pos}>
          <mesh>
            <sphereGeometry args={[0.09 + (i % 3) * 0.03, 12, 12]} />
            <meshStandardMaterial
              color={i % 2 ? "#8b5cf6" : "#4f7cff"}
              emissive={i % 2 ? "#8b5cf6" : "#4f7cff"}
              emissiveIntensity={0.7}
              roughness={0.4}
              metalness={0.5}
            />
          </mesh>
          {!coarse && (
            <Text
              font={FONT}
              fontSize={0.22}
              anchorX="center"
              anchorY="middle"
              position={[0, 0.32, 0]}
              color="#aab0c0"
              outlineWidth={0.004}
              outlineColor="#0a0a12"
              outlineOpacity={0.9}
            >
              {n.name}
            </Text>
          )}
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* PROJECTS — spatial panels with real thumbnails                        */
/* ------------------------------------------------------------------ */

export interface ProjectNode {
  slug: string;
  title: string;
  thumbnail: string | null;
  featured: boolean;
  industry: string | null;
}

function Panel({
  project,
  position,
  rotation,
  texture,
}: {
  project: ProjectNode;
  position: [number, number, number];
  rotation: [number, number, number];
  texture?: THREE.Texture;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[3.4, 2.1, 0.12]} />
        <primitive object={MAT.panel} attach="material" />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[3.1, 1.8]} />
        {texture ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshBasicMaterial color="#1a2030" />
        )}
      </mesh>
      {/* accent edge */}
      <mesh position={[0, -1.25, 0]}>
        <boxGeometry args={[3.4, 0.05, 0.12]} />
        <meshBasicMaterial color={project.featured ? "#8b5cf6" : "#4f7cff"} />
      </mesh>
      <Text
        font={FONT}
        fontSize={0.3}
        anchorX="center"
        anchorY="top"
        position={[0, -1.45, 0.1]}
        color="#e8eaf2"
        maxWidth={3.2}
        textAlign="center"
      >
        {project.title.toUpperCase()}
      </Text>
    </group>
  );
}

function TexturedPanel(props: Parameters<typeof Panel>[0]) {
  const url = props.project.thumbnail;
  const tex = useTexture(
    url && /^https?:\/\//.test(url) ? url : "/favicon.ico",
    (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    }
  );
  return <Panel {...props} texture={tex} />;
}

export function ProjectsScene({ projects }: { projects: ProjectNode[] }) {
  const group = useRef<THREE.Group>(null);
  const shown = projects.slice(0, 6);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "projects");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.projects = pr;
    const enter = smooth(clamp01(pr * 1.4));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 30;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 100;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, x * 0.08 + t * 0.02, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.05, 0.05);
    }
    g.children.forEach((child, i) => {
      const targetY = Math.sin(t * 0.7 + i * 1.4) * 0.14;
      child.position.y = lerp(child.position.y, (child.userData.baseY ?? child.position.y) + targetY, 0.08);
    });
  });

  const placements = [
    [-4.6, 0.7, 0, -0.25, 0.15],
    [4.6, 0.4, -2, 0.22, -0.12],
    [-2.6, -1.1, -4, -0.15, -0.2],
    [2.9, -0.9, -6, 0.18, 0.15],
    [0.2, 1.3, -8, 0, 0],
    [-0.4, -0.4, -10.5, 0.05, -0.05],
  ] as const;

  return (
    <group ref={group}>
      {shown.map((p, i) => {
        const [x, y, zz, ry, rz] = placements[i % placements.length];
        return (
          <group key={p.slug} position={[x, y, zz]} userData={{ baseY: y }}>
            <TexturedPanel
              project={p}
              position={[0, 0, 0]}
              rotation={[0, ry, rz]}
            />
          </group>
        );
      })}
      {/* depth rails */}
      {[-14, -18].map((z, i) => (
        <mesh key={z} position={[0, -3.4, z]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[14 - i * 3, 0.04, 0.04]} />
          <meshBasicMaterial color="#4f7cff" transparent opacity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* EXPERIENCE — physical timeline markers                                */
/* ------------------------------------------------------------------ */

export interface ExperienceNode {
  company: string;
  role: string;
  period: string;
}

export function ExperienceScene({ items }: { items: ExperienceNode[] }) {
  const group = useRef<THREE.Group>(null);
  const spine = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "experience");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.experience = pr;
    const enter = smooth(clamp01(pr * 1.4));
    const { x } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 26;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced && spine.current) spine.current.rotation.z = t * 0.05;
    g.rotation.y = lerp(g.rotation.y, x * 0.1, 0.05);
  });

  return (
    <group ref={group}>
      {/* spine of markers receding into depth */}
      <mesh ref={spine} position={[0, 0.4, -6]} rotation={[0, 0, Math.PI / 2.6]}>
        <cylinderGeometry args={[0.05, 0.05, 22, 8]} />
        <meshStandardMaterial color="#39415a" metalness={0.8} roughness={0.4} />
      </mesh>
      {items.slice(0, 6).map((e, i) => {
        const t = i / Math.max(1, items.length - 1);
        const z = -2 - t * 16;
        const x = (i % 2 === 0 ? -1 : 1) * (2.6 + t * 2.4);
        const y = 1.4 - t * 2.6 + Math.sin(i * 2.1) * 0.4;
        return (
          <group key={e.company + i} position={[x, y, z]}>
            <mesh>
              <octahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial
                color={i === 0 ? "#8b5cf6" : "#4f7cff"}
                metalness={0.7}
                roughness={0.25}
                emissive={i === 0 ? "#8b5cf6" : "#4f7cff"}
                emissiveIntensity={0.25}
              />
            </mesh>
            <Text
              font={FONT}
              fontSize={0.26}
              anchorX={x < 0 ? "right" : "left"}
              anchorY="middle"
              position={[x < 0 ? -0.6 : 0.6, 0.1, 0]}
              color="#dfe3ee"
            >
              {e.company.toUpperCase()}
            </Text>
            <Text
              font={FONT}
              fontSize={0.17}
              anchorX={x < 0 ? "right" : "left"}
              anchorY="middle"
              position={[x < 0 ? -0.6 : 0.6, -0.28, 0]}
              color="#8b93a7"
            >
              {`${e.role} · ${e.period}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* GROWTH — stacked translucent funnel planes                            */
/* ------------------------------------------------------------------ */

export function GrowthScene() {
  const group = useRef<THREE.Group>(null);
  const layers = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "growth");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.growth = pr;
    const enter = smooth(clamp01(pr * 1.4));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 28;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, x * 0.15 + t * 0.04, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.08, 0.05);
    }
    layers.current.forEach((mesh, i) => {
      if (!mesh) return;
      const wave = scrollState.reduced ? 0 : Math.sin(t * 0.9 + i * 0.9) * 0.08;
      mesh.position.y = -i * 1.05 + wave;
      mesh.rotation.y = t * 0.05 * (i % 2 ? 1 : -1);
    });
  });

  // funnel: wide → narrow translucent planes
  const widths = [9, 7.2, 5.6, 4.2, 3, 2.2];
  return (
    <group ref={group}>
      {widths.map((w, i) => (
        <mesh
          key={i}
          ref={(el) => {
            layers.current[i] = el;
          }}
          position={[0, -i * 1.05, -i * 0.7]}
          rotation={[-0.5, 0, 0]}
        >
          <planeGeometry args={[w, w * 0.62]} />
          <meshPhysicalMaterial
            color={i % 2 ? "#4f7cff" : "#8b5cf6"}
            transparent
            opacity={0.1 + i * 0.015}
            metalness={0.4}
            roughness={0.15}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
      {/* conversion spark at the tip */}
      <Float speed={2} position={[0, -6.4, -4.4]}>
        <mesh>
          <sphereGeometry args={[0.22, 20, 20]} />
          <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
      </Float>
      <pointLight position={[0, -6, -5]} intensity={14} color="#34d399" distance={10} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* CONTACT — final cinematic core                                        */
/* ------------------------------------------------------------------ */

export function ContactScene() {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const m = scrollState.sceneMeta.find((s) => s.id === "contact");
    const z = m?.z ?? 0;
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections.contact = pr;
    const enter = smooth(clamp01(pr * 1.5));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * 30;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced) {
      g.rotation.y = lerp(g.rotation.y, t * 0.08 + x * 0.2, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.1, 0.05);
      if (core.current) {
        const s = 1 + Math.sin(t * 1.4) * 0.06;
        core.current.scale.setScalar(s);
      }
      if (ringA.current) ringA.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.4) * 0.15;
      if (ringB.current) ringB.current.rotation.z = t * 0.3;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.1, 5]} />
        <meshPhysicalMaterial
          color="#8b5cf6"
          metalness={0.3}
          roughness={0.15}
          transmission={0.6}
          thickness={2}
          transparent
          opacity={0.92}
          clearcoat={1}
        />
      </mesh>
      <mesh ref={ringA}>
        <torusGeometry args={[2.1, 0.03, 10, 100]} />
        <meshBasicMaterial color="#4f7cff" transparent opacity={0.5} />
      </mesh>
      <mesh ref={ringB} rotation={[0.9, 0.4, 0]}>
        <torusGeometry args={[2.7, 0.02, 10, 100]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.35} />
      </mesh>
      <Text
        font={FONT}
        fontSize={0.5}
        anchorX="center"
        anchorY="middle"
        position={[0, -3.4, 0]}
        color="#8b93a7"
        letterSpacing={0.3}
      >
        {"LET'S TALK"}
      </Text>
    </group>
  );
}
