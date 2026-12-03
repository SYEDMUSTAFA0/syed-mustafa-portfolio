export type UniverseSectionId =
  | "hero"
  | "identity"
  | "industries"
  | "capabilities"
  | "projects"
  | "growth"
  | "knowledge"
  | "experience"
  | "contact";

export const universeState = {
  activeSection: "hero" as UniverseSectionId,
  scrollProgress: 0,
  activeIndustryIndex: 0,
  activeDisciplineIndex: null as number | null,
  activeProjectIndex: 0,
  activeGrowthStage: 0,
  pointer: { x: 0, y: 0 },
  pointerSmooth: { x: 0, y: 0 },
  booted: false,
  reducedMotion: false,
  coarsePointer: false,
};

export function setUniverseSection(section: UniverseSectionId, scrollProgress: number) {
  universeState.activeSection = section;
  universeState.scrollProgress = scrollProgress;
}

export function setUniverseIndustry(index: number) {
  universeState.activeIndustryIndex = index;
}

export function setUniverseDiscipline(index: number | null) {
  universeState.activeDisciplineIndex = index;
}

export function setUniverseProject(index: number) {
  universeState.activeProjectIndex = index;
}

export function setUniverseGrowthStage(index: number) {
  universeState.activeGrowthStage = index;
}

export function setUniverseBooted(booted: boolean) {
  universeState.booted = booted;
}

export function setUniverseDeviceFlags(reduced: boolean, coarse: boolean) {
  universeState.reducedMotion = reduced;
  universeState.coarsePointer = coarse;
}

export function setUniversePointer(x: number, y: number) {
  universeState.pointer.x = x;
  universeState.pointer.y = y;
}
