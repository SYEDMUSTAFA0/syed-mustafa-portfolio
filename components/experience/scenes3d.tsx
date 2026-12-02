"use client";

import { useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, Line, Text, Text3D, useCursor, useTexture } from "@react-three/drei";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { clamp01, lerp, scrollState, SEGMENT, smooth } from "@/lib/scroll-state";

const TYPEFACE = "/fonts/helvetiker_bold.typeface.json";
const FONT = "/fonts/SpaceGrotesk-700.ttf";

/* ------------------------------------------------------------------ */
/* palette + shared materials — "the build floor"                       */
/* ------------------------------------------------------------------ */

const C = {
  bg: "#0b0d10",
  steel: "#23282f",
  dark: "#14181d",
  bone: "#d8d2c4",
  fog: "#9aa3ad",
  accent: "#ff5a26",
  amber: "#ffb36b",
  ice: "#6ea8fe",
};

const MAT = {
  steel: new THREE.MeshStandardMaterial({ color: C.steel, metalness: 0.9, roughness: 0.34 }),
  dark: new THREE.MeshStandardMaterial({ color: C.dark, metalness: 0.85, roughness: 0.45 }),
  black: new THREE.MeshStandardMaterial({ color: "#0e1116", metalness: 0.6, roughness: 0.6 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: "#cfd8e2",
    metalness: 0.15,
    roughness: 0.14,
    transmission: 0.55,
    thickness: 0.8,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  }),
  edge: new THREE.MeshBasicMaterial({ color: C.accent }),
  edgeDim: new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.4 }),
  iceEdge: new THREE.MeshBasicMaterial({ color: C.ice, transparent: true, opacity: 0.35 }),
};

/* face + bevel materials for extruded type */
const TYPE_FACE = new THREE.MeshStandardMaterial({
  color: "#1b2027",
  metalness: 0.85,
  roughness: 0.38,
});
const TYPE_BEVEL = new THREE.MeshStandardMaterial({
  color: C.accent,
  emissive: C.accent,
  emissiveIntensity: 0.28,
  metalness: 0.4,
  roughness: 0.4,
});
const TYPE_FACE_LIGHT = new THREE.MeshStandardMaterial({
  color: "#e8e2d4",
  metalness: 0.55,
  roughness: 0.42,
});

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */

function sceneZ(id: string) {
  return scrollState.sceneMeta.find((s) => s.id === id)?.z ?? 0;
}

function useSceneFrame(
  id: string,
  group: RefObject<THREE.Group | null>,
  enterShift = 26,
  opts?: { rotate?: boolean; scaleIn?: boolean }
) {
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const z = sceneZ(id);
    const focus = scrollState.worldZ - 8;
    const half = SEGMENT * 0.85;
    const pr = clamp01((focus - (z - half)) / (half * 2));
    scrollState.sections[id] = pr;
    const enter = smooth(clamp01(pr * 1.5));
    const { x, y } = scrollState.pointerSmooth;
    const t = state.clock.elapsedTime;
    g.position.z = z + (1 - enter) * enterShift;
    g.visible = Math.abs(state.camera.position.z - g.position.z) < 95;
    if (!scrollState.reduced && opts?.rotate !== false) {
      g.rotation.y = lerp(g.rotation.y, x * 0.1, 0.05);
      g.rotation.x = lerp(g.rotation.x, -y * 0.05, 0.05);
    }
    if (opts?.scaleIn !== false) g.scale.setScalar(0.9 + enter * 0.1);
  });
}

/** thin emissive edge strip helper */
function Edge({ w, h, position, rotation = [0, 0, 0] as [number, number, number], dim = false }: {
  w: number; h: number; position: [number, number, number]; rotation?: [number, number, number]; dim?: boolean;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={[w, h, 0.03]} />
      <primitive object={dim ? MAT.edgeDim : MAT.edge} attach="material" />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* HERO — monumental extruded typography on the reflective floor        */
/* ------------------------------------------------------------------ */

export function HeroScene() {
  const group = useRef<THREE.Group>(null);
  const slab = useRef<THREE.Mesh>(null);
  useSceneFrame("hero", group, 30);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (slab.current && !scrollState.reduced) {
      slab.current.position.y = 0.02 + Math.sin(t * 0.4) * 0.008;
    }
  });

  return (
    <group ref={group}>
      {/* pedestal the type stands on */}
      <mesh ref={slab} position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[16, 0.12, 5]} />
        <primitive object={MAT.black} attach="material" />
      </mesh>
      <Edge w={16} h={0.02} position={[0, 0.005, 2.51]} dim />

      <group position={[0, 0.4, 0]}>
        <Text3D
          font={TYPEFACE}
          size={1.55}
          height={0.34}
          bevelEnabled
          bevelThickness={0.045}
          bevelSize={0.045}
          bevelSegments={4}
          curveSegments={10}
          position={[-6.4, 1.9, 0]}
          material={[TYPE_FACE, TYPE_BEVEL]}
        >
          SYED
        </Text3D>
        <Text3D
          font={TYPEFACE}
          size={1.55}
          height={0.34}
          bevelEnabled
          bevelThickness={0.045}
          bevelSize={0.045}
          bevelSegments={4}
          curveSegments={10}
          position={[-6.9, 0.1, 0]}
          material={[TYPE_FACE, TYPE_BEVEL]}
        >
          MUSTAFA
        </Text3D>
        {/* subline */}
        <Text
          font={FONT}
          fontSize={0.3}
          anchorX="left"
          position={[-6.6, -0.9, 0]}
          color={C.fog}
          letterSpacing={0.35}
        >
          FULL STACK DEVELOPER — UI ENGINEER — GROWTH
        </Text>
      </group>

      {/* flanking monoliths */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 7.4, 0, -1.4]}>
          <mesh position={[0, 2.6, 0]} castShadow>
            <boxGeometry args={[0.7, 5.2, 2.4]} />
            <primitive object={MAT.steel} attach="material" />
          </mesh>
          <Edge w={0.72} h={0.03} position={[0, 5.22, 0]} dim />
          <Edge w={0.03} h={5.2} position={[s * 0.36, 2.6, 1.21]} dim />
        </group>
      ))}

      {/* low plinth row */}
      {[-4.6, -2.4, 2.4, 4.6].map((x, i) => (
        <mesh key={x} position={[x, 0.35 + (i % 2) * 0.22, -2.6]} castShadow>
          <boxGeometry args={[0.5, 0.7 + (i % 2) * 0.44, 0.5]} />
          <primitive object={i % 2 ? MAT.dark : MAT.steel} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* ABOUT — monolith skyline of capability                               */
/* ------------------------------------------------------------------ */

export function SculptureScene({ id, variant = 0 }: { id: string; variant?: number }) {
  const group = useRef<THREE.Group>(null);
  useSceneFrame(id, group, 26);

  const heights = useMemo(() => [3.2, 4.6, 2.8, 5.4, 3.8, 4.2, 3.0, 5.0], []);
  return (
    <group ref={group}>
      {heights.map((h, i) => {
        const x = (i - 3.5) * 1.7;
        const z = -Math.abs(i - 3.5) * 0.55;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]} castShadow>
              <boxGeometry args={[1.15, h, 1.15]} />
              <primitive object={i % 3 === 0 ? MAT.steel : MAT.dark} attach="material" />
            </mesh>
            <Edge w={1.17} h={0.025} position={[0, h + 0.01, 0]} dim={i % 2 === 0} />
          </group>
        );
      })}
      {/* glass observation slab */}
      <mesh position={[0, 3.1, -3.4]}>
        <boxGeometry args={[4.6, 0.1, 2.2]} />
        <primitive object={MAT.glass} attach="material" />
      </mesh>
      <mesh position={[0, 0.06, -3.4]}>
        <boxGeometry args={[5.2, 0.12, 2.8]} />
        <primitive object={MAT.black} attach="material" />
      </mesh>
      {variant === 1 && (
        <Text3D
          font={TYPEFACE}
          size={0.9}
          height={0.2}
          position={[0, 4.6, -4.5]}
          rotation={[0, 0, 0]}
          material={[TYPE_FACE_LIGHT, TYPE_BEVEL]}
        >
          EST. 2022
        </Text3D>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SCALE — giant extruded 100+ as architecture                          */
/* ------------------------------------------------------------------ */

export function ScaleScene() {
  const group = useRef<THREE.Group>(null);
  useSceneFrame("scale", group, 30);

  return (
    <group ref={group}>
      <Text3D
        font={TYPEFACE}
        size={3.1}
        height={0.5}
        bevelEnabled
        bevelThickness={0.06}
        bevelSize={0.06}
        bevelSegments={4}
        curveSegments={10}
        position={[-6.2, 0.9, 0]}
        material={[TYPE_FACE, TYPE_BEVEL]}
      >
        100+
      </Text3D>
      {/* measuring pillar */}
      <mesh position={[4.6, 2.4, -1]} castShadow>
        <boxGeometry args={[0.55, 4.8, 0.55]} />
        <primitive object={MAT.steel} attach="material" />
      </mesh>
      {[0.8, 1.8, 2.8, 3.8].map((y) => (
        <Edge key={y} w={0.7} h={0.02} position={[4.6, y, 0.29]} dim />
      ))}
      <Edge w={0.57} h={0.02} position={[4.6, 4.82, 0]} />
      <Text
        font={FONT}
        fontSize={0.26}
        anchorX="center"
        position={[4.6, 5.3, 0]}
        color={C.fog}
        letterSpacing={0.3}
      >
        PROJECTS
      </Text>
      {/* ground plaques */}
      {[-5.5, -3.2, 3.4].map((x, i) => (
        <mesh key={x} position={[x, 0.05, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.4, 0.5]} />
          <meshBasicMaterial color={C.dark} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* INDUSTRIES — dusk skyline of sector monoliths                         */
/* ------------------------------------------------------------------ */

export function IndustriesScene({ count = 12 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);
  const slabs = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      arr.push({
        x: -8.5 + t * 17,
        h: 1.6 + ((i * 53) % 10) / 10 * 3.4 + Math.sin(i * 1.7) * 0.5,
        z: -1.5 - ((i * 29) % 7) * 0.7,
        w: 0.9 + ((i * 17) % 5) / 8,
        lit: i % 3 === 0,
      });
    }
    return arr;
  }, [count]);

  useSceneFrame("industries", group, 28);

  return (
    <group ref={group}>
      {slabs.map((s, i) => (
        <group key={i} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h / 2, 0]} castShadow>
            <boxGeometry args={[s.w, s.h, s.w]} />
            <primitive object={MAT.dark} attach="material" />
          </mesh>
          {/* roof cap */}
          <mesh position={[0, s.h + 0.04, 0]}>
            <boxGeometry args={[s.w + 0.08, 0.08, s.w + 0.08]} />
            <primitive object={MAT.steel} attach="material" />
          </mesh>
          {/* window strip */}
          {s.lit && (
            <mesh position={[0, s.h * 0.62, s.w / 2 + 0.01]}>
              <boxGeometry args={[s.w * 0.6, 0.06, 0.02]} />
              <meshBasicMaterial color={C.amber} transparent opacity={0.8} />
            </mesh>
          )}
          <Edge w={s.w + 0.02} h={0.02} position={[0, s.h - 0.06, s.w / 2 + 0.01]} dim />
        </group>
      ))}
      {/* ground plane strip */}
      <mesh position={[0, -0.02, -3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22, 5]} />
        <meshStandardMaterial color="#0e1116" metalness={0.4} roughness={0.7} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* SKILLS — layered technical stack the camera rises through            */
/* ------------------------------------------------------------------ */

export type SkillNode = { name: string; category: string };

const SKILL_LAYERS = [
  { name: "FRONTEND", sub: "Angular · React · Next.js · TypeScript" },
  { name: "BACKEND", sub: "Node.js · PHP · Python · ASP.NET Core" },
  { name: "DATA & APIs", sub: "MySQL · SQL Server · REST · GIS services" },
  { name: "CLOUD & OPS", sub: "AWS · GCP · CI/CD · deployment" },
  { name: "UI / UX & TOOLS", sub: "Figma · Tailwind · GSAP · Three.js" },
  { name: "GROWTH", sub: "SEO · Ads · Analytics · CRO" },
];

export function SkillsScene({ skills }: { skills: { name: string; category: string }[] }) {
  const group = useRef<THREE.Group>(null);
  const layers = useRef<(THREE.Group | null)[]>([]);
  const flat = useMemo(() => skills.slice(0, 30), [skills]);

  useSceneFrame("skills", group, 30, { rotate: false });

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    layers.current.forEach((l, i) => {
      if (!l || scrollState.reduced) return;
      l.position.y = SKILL_LAYERS.length / 2 - i - 0.5 + Math.sin(t * 0.5 + i * 0.8) * 0.05;
      l.rotation.y = Math.sin(t * 0.12 + i) * 0.04;
    });
  });

  return (
    <group ref={group}>
      {SKILL_LAYERS.map((layer, i) => (
        <group
          key={layer.name}
          ref={(el) => {
            layers.current[i] = el;
          }}
          position={[0, SKILL_LAYERS.length / 2 - i - 0.5, -i * 1.6]}
        >
          {/* slab */}
          <mesh>
            <boxGeometry args={[9.5 - i * 0.55, 0.08, 5.4 - i * 0.3]} />
            <primitive object={MAT.glass} attach="material" />
          </mesh>
          {/* frame edges */}
          <mesh position={[0, 0.06, (5.4 - i * 0.3) / 2]}>
            <boxGeometry args={[9.5 - i * 0.55, 0.02, 0.03]} />
            <primitive object={MAT.edgeDim} attach="material" />
          </mesh>
          {/* label */}
          <Text
            font={FONT}
            fontSize={0.3}
            anchorX="left"
            position={[-(9.5 - i * 0.55) / 2 + 0.3, 0.22, 0]}
            color={C.bone}
            letterSpacing={0.22}
          >
            {layer.name}
          </Text>
          <Text
            font={FONT}
            fontSize={0.14}
            anchorX="left"
            position={[-(9.5 - i * 0.55) / 2 + 0.3, -0.05, 0]}
            color={C.fog}
            letterSpacing={0.08}
          >
            {layer.sub.toUpperCase()}
          </Text>
        </group>
      ))}
      {/* tech chips floating on layers */}
      {flat.slice(0, 18).map((s, i) => {
        const li = i % SKILL_LAYERS.length;
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (2.6 + ((i * 7) % 5) * 0.5);
        const z = -li * 1.6 + (((i * 13) % 7) - 3) * 0.5;
        return (
          <mesh
            key={s.name + i}
            position={[x, SKILL_LAYERS.length / 2 - li - 0.5 + 0.14, z]}
          >
            <boxGeometry args={[1.15, 0.06, 0.34]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? C.accent : C.steel}
              metalness={0.7}
              roughness={0.4}
              emissive={i % 3 === 0 ? C.accent : "#000"}
              emissiveIntensity={i % 3 === 0 ? 0.35 : 0}
            />
          </mesh>
        );
      })}
      {/* spine column */}
      <mesh position={[0, 0, -8]}>
        <cylinderGeometry args={[0.09, 0.09, 12, 12]} />
        <primitive object={MAT.steel} attach="material" />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* PROJECTS — gallery corridor with clickable framed panels             */
/* ------------------------------------------------------------------ */

export interface ProjectNode {
  slug: string;
  title: string;
  thumbnail: string | null;
  featured: boolean;
  industry: string | null;
}

function ProjectPanel({
  project,
  position,
  rotationY,
}: {
  project: ProjectNode;
  position: [number, number, number];
  rotationY: number;
}) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const router = useRouter();
  const url = project.thumbnail && /^https?:\/\//.test(project.thumbnail) ? project.thumbnail : null;
  const tex = useTexture(url ?? "/favicon.ico", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* frame */}
      <mesh>
        <boxGeometry args={[4.4, 2.9, 0.16]} />
        <primitive object={MAT.steel} attach="material" />
      </mesh>
      {/* screen */}
      <mesh
        position={[0, 0, 0.09]}
        onClick={(e) => {
          e.stopPropagation();
          router.push(`/projects/${project.slug}`);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <planeGeometry args={[4.05, 2.55]} />
        <meshBasicMaterial map={url ? tex : undefined} color={url ? undefined : "#1c2129"} toneMapped={false} />
      </mesh>
      {/* accent spine */}
      <mesh position={[0, -1.62, 0.1]}>
        <boxGeometry args={[4.4, 0.045, 0.05]} />
        <primitive object={project.featured ? MAT.edge : MAT.iceEdge} attach="material" />
      </mesh>
      {/* label */}
      <Text
        font={FONT}
        fontSize={0.24}
        anchorX="center"
        anchorY="top"
        position={[0, -1.95, 0.1]}
        color={C.bone}
        maxWidth={4}
        textAlign="center"
      >
        {project.title.toUpperCase()}
      </Text>
      {project.industry && (
        <Text
          font={FONT}
          fontSize={0.13}
          anchorX="center"
          anchorY="top"
          position={[0, -2.3, 0.1]}
          color={C.fog}
          letterSpacing={0.15}
        >
          {project.industry.toUpperCase()}
        </Text>
      )}
    </group>
  );
}

export function ProjectsScene({ projects }: { projects: ProjectNode[] }) {
  const group = useRef<THREE.Group>(null);
  const shown = projects.slice(0, 6);

  useSceneFrame("projects", group, 34, { rotate: false });

  return (
    <group ref={group}>
      {/* corridor walls implied by pilasters */}
      {[-7, -12, -17, -22, -27].map((z, i) => (
        <group key={z}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 7.6, 2.4, z]}>
              <boxGeometry args={[0.5, 4.8, 0.5]} />
              <primitive object={MAT.dark} attach="material" />
            </mesh>
          ))}
          {/* ceiling strip */}
          <mesh position={[0, 4.9, z]}>
            <boxGeometry args={[16, 0.12, 0.12]} />
            <meshBasicMaterial color={C.accent} transparent opacity={0.25} />
          </mesh>
        </group>
      ))}

      {/* floor runner */}
      <mesh position={[0, -0.03, -16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 34]} />
        <meshStandardMaterial color="#0e1116" metalness={0.5} roughness={0.6} />
      </mesh>

      {shown.map((p, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const z = -5 - i * 4.4;
        const y = 1.9 + Math.sin(i * 1.3) * 0.25;
        return (
          <group key={p.slug}>
            <ProjectPanel
              project={p}
              position={[side * 6.1, y, z]}
              rotationY={side * 0.38}
            />
            {/* wall mount shadow box */}
            <mesh position={[side * 7.35, y, z]}>
              <boxGeometry args={[0.1, 3.4, 5]} />
              <primitive object={MAT.black} attach="material" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* EXPERIENCE — pylons marking the professional journey                  */
/* ------------------------------------------------------------------ */

export interface ExperienceNode {
  company: string;
  role: string;
  period: string;
}

export function ExperienceScene({ items }: { items: ExperienceNode[] }) {
  const group = useRef<THREE.Group>(null);
  const pylons = useRef<(THREE.Group | null)[]>([]);

  useSceneFrame("experience", group, 28, { rotate: false });

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    pylons.current.forEach((p, i) => {
      if (!p || scrollState.reduced) return;
      p.position.y = Math.sin(t * 0.6 + i * 1.2) * 0.04;
    });
  });

  return (
    <group ref={group}>
      {/* pathway */}
      <mesh position={[0, -0.04, -7]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 20]} />
        <meshStandardMaterial color="#0e1116" metalness={0.5} roughness={0.6} />
      </mesh>
      {/* guide light strips */}
      {[-3.4, 3.4].map((x) => (
        <mesh key={x} position={[x, 0.01, -7]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.05, 20]} />
          <meshBasicMaterial color={C.accent} transparent opacity={0.5} />
        </mesh>
      ))}

      {items.slice(0, 6).map((e, i) => {
        const t = i / Math.max(1, items.length - 1);
        const z = -2.5 - t * 15;
        const x = (i % 2 === 0 ? -1 : 1) * (2.4 + t * 1.8);
        const h = 2.6 + (1 - t) * 1.6;
        return (
          <group
            key={e.company + i}
            ref={(el) => {
              pylons.current[i] = el;
            }}
            position={[x, 0, z]}
          >
            <mesh position={[0, h / 2, 0]} castShadow>
              <boxGeometry args={[0.42, h, 0.42]} />
              <primitive object={MAT.steel} attach="material" />
            </mesh>
            <mesh position={[0, h + 0.1, 0]}>
              <boxGeometry args={[0.5, 0.16, 0.5]} />
              <meshStandardMaterial
                color={i === 0 ? C.accent : C.ice}
                emissive={i === 0 ? C.accent : C.ice}
                emissiveIntensity={0.5}
                roughness={0.4}
              />
            </mesh>
            <Text
              font={FONT}
              fontSize={0.24}
              anchorX={x < 0 ? "right" : "left"}
              anchorY="middle"
              position={[x < 0 ? -0.5 : 0.5, h + 0.55, 0]}
              color={C.bone}
            >
              {e.company.toUpperCase()}
            </Text>
            <Text
              font={FONT}
              fontSize={0.14}
              anchorX={x < 0 ? "right" : "left"}
              anchorY="middle"
              position={[x < 0 ? -0.5 : 0.5, h + 0.22, 0]}
              color={C.fog}
              letterSpacing={0.06}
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
/* GROWTH — nested archway frames converging on a lit doorway            */
/* ------------------------------------------------------------------ */

export function GrowthScene() {
  const group = useRef<THREE.Group>(null);
  const frames = useRef<(THREE.Group | null)[]>([]);

  useSceneFrame("growth", group, 30, { rotate: false });

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    frames.current.forEach((f, i) => {
      if (!f) return;
      const pulse = scrollState.reduced ? 0 : Math.sin(t * 1.2 + i * 0.7) * 0.02;
      f.scale.setScalar(1 + pulse);
    });
  });

  const sizes = [
    [13, 8],
    [11, 6.8],
    [9.2, 5.7],
    [7.6, 4.7],
    [6.2, 3.8],
  ] as const;

  return (
    <group ref={group}>
      {sizes.map(([w, h], i) => (
        <group
          key={i}
          ref={(el) => {
            frames.current[i] = el;
          }}
          position={[0, h / 2 - 0.4, -i * 3.2]}
        >
          {/* lintel */}
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[w, 0.28, 0.3]} />
            <primitive object={i === sizes.length - 1 ? MAT.edge : MAT.steel} attach="material" />
          </mesh>
          {/* jambs */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[(s * w) / 2, 0, 0]}>
              <boxGeometry args={[0.28, h, 0.3]} />
              <primitive object={i === sizes.length - 1 ? MAT.edge : MAT.steel} attach="material" />
            </mesh>
          ))}
          {/* inner glow line on last frame */}
          {i === sizes.length - 1 && (
            <pointLight position={[0, h / 2, 0.8]} intensity={26} color={C.accent} distance={9} />
          )}
        </group>
      ))}
      {/* doorway glow */}
      <mesh position={[0, 1.6, -17.5]}>
        <planeGeometry args={[3.4, 3.6]} />
        <meshBasicMaterial color={C.accent} transparent opacity={0.16} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* CREDENTIALS — quiet colonnade                                        */
/* ------------------------------------------------------------------ */

export function CredentialsScene() {
  const group = useRef<THREE.Group>(null);
  useSceneFrame("credentials", group, 26, { rotate: false });
  return (
    <group ref={group}>
      {Array.from({ length: 9 }).map((_, i) => {
        const x = (i - 4) * 2.2;
        const h = 3.4 + ((i * 37) % 5) * 0.5;
        return (
          <group key={i} position={[x, 0, -Math.abs(i - 4) * 0.8]}>
            <mesh position={[0, h / 2, 0]} castShadow>
              <cylinderGeometry args={[0.16, 0.2, h, 10]} />
              <primitive object={MAT.steel} attach="material" />
            </mesh>
            <mesh position={[0, h + 0.12, 0]}>
              <boxGeometry args={[0.55, 0.24, 0.55]} />
              <primitive object={MAT.dark} attach="material" />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.3, 0.34, 0.12, 10]} />
              <primitive object={MAT.black} attach="material" />
            </mesh>
          </group>
        );
      })}
      {/* entablature beam */}
      <mesh position={[0, 4.6, -2.4]}>
        <boxGeometry args={[20, 0.35, 1.6]} />
        <primitive object={MAT.dark} attach="material" />
      </mesh>
      <Edge w={20} h={0.02} position={[0, 4.79, -1.62]} dim />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* CONTACT — reception desk + monumental LET'S TALK                     */
/* ------------------------------------------------------------------ */

export function ContactScene() {
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);
  useSceneFrame("contact", group, 30);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (glow.current && !scrollState.reduced) {
      glow.current.intensity = 18 + Math.sin(t * 1.1) * 5;
    }
  });

  return (
    <group ref={group}>
      {/* desk */}
      <mesh position={[0, 0.55, 1.4]} castShadow>
        <boxGeometry args={[7, 1.1, 1.6]} />
        <primitive object={MAT.steel} attach="material" />
      </mesh>
      <mesh position={[0, 1.12, 1.4]}>
        <boxGeometry args={[7.3, 0.08, 1.9]} />
        <primitive object={MAT.dark} attach="material" />
      </mesh>
      <Edge w={7.3} h={0.02} position={[0, 1.17, 2.36]} />

      {/* monumental type behind desk */}
      <Text3D
        font={TYPEFACE}
        size={1.05}
        height={0.24}
        bevelEnabled
        bevelThickness={0.03}
        bevelSize={0.03}
        bevelSegments={3}
        curveSegments={8}
        position={[-5.4, 3.4, -3]}
        material={[TYPE_FACE_LIGHT, TYPE_BEVEL]}
      >
        LET&apos;S TALK
      </Text3D>

      {/* two monolith pillars framing */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 6.2, 2.2, -2]} castShadow>
          <boxGeometry args={[0.6, 4.4, 0.6]} />
          <primitive object={MAT.dark} attach="material" />
        </mesh>
      ))}
      <pointLight ref={glow} position={[0, 2.4, -1]} intensity={20} color={C.amber} distance={14} />
    </group>
  );
}
