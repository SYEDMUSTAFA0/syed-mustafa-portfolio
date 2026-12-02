// Shared mutable scroll/pointer state read by the R3F scene every frame.
// Written by ScrollDriver (ScrollTriggers + Lenis), read inside useFrame —
// no React re-renders involved.

export type Vec3 = [number, number, number];

export interface SceneCam {
  /** lateral offset of the camera from center for this scene */
  x: number;
  y: number;
  /** look-target lateral offset */
  lookX: number;
  lookY: number;
}

export interface SceneMeta {
  id: string;
  /** world-space z center of this scene's content */
  z: number;
  cam: SceneCam;
}

export interface SceneConfig {
  id: string;
  /** world-space z center of this scene's content (negative, deeper = further) */
  z: number;
  cam: SceneCam;
}

export const SEGMENT = 34; // world units per scroll section

export const scrollState = {
  /** global scroll progress 0..1 across the whole experience */
  progress: 0,
  /** world z the camera travels through (negative) */
  worldZ: 0,
  /** per-scene local progress 0..1 */
  sections: {} as Record<string, number>,
  /** normalized pointer -1..1 */
  pointer: { x: 0, y: 0 },
  pointerSmooth: { x: 0, y: 0 },
  reduced: false,
  coarse: false,
  webglOK: true,
  /** measured scene positions, written by ScrollDriver */
  sceneMeta: [] as SceneMeta[],
};

export function setSectionProgress(id: string, p: number) {
  scrollState.sections[id] = p;
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

/** smoothstep */
export function smooth(t: number) {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
}
