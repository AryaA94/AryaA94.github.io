import * as THREE from "./three.module.min.js";
export let LITE = false; // phones get the cheaper Lambert material
export const setLite = (v) => { LITE = !!v; };

/** Realistic materials: PBR with the shared environment map; Lambert on low-end devices. */
export function toonMat(p = {}) {
  const { roughness, metalness, clearcoat, clearcoatRoughness, envMapIntensity, keepDark, ...rest } = p;
  if (LITE) {
    const m = new THREE.MeshLambertMaterial(rest);
    if (m.color && !p.map && metalness > 0.5 && !(p.emissive && p.emissiveIntensity > 0)) { const hsl = {}; m.color.getHSL(hsl); m.color.setHSL(hsl.h, hsl.s * 0.6, hsl.l + (1 - hsl.l) * 0.12); }
    return m;
  }
  // Omit unspecified properties so Three.js uses its defaults without emitting warnings.
  const props = { ...rest };
  if (roughness !== undefined) props.roughness = roughness;
  if (metalness !== undefined) props.metalness = metalness;
  if (envMapIntensity !== undefined) props.envMapIntensity = envMapIntensity;
  if (clearcoat !== undefined) {
    props.clearcoat = clearcoat;
    if (clearcoatRoughness !== undefined) props.clearcoatRoughness = clearcoatRoughness;
    return new THREE.MeshPhysicalMaterial(props);
  }
  return new THREE.MeshStandardMaterial(props);
}

