// Lat/lon → unit-sphere vector. Y-up, longitude rotates around Y. Sign on the
// Z component is flipped so positive longitude rotates eastward when the
// globe is viewed from the +Z hemisphere.
import * as THREE from "three";

const D2R = Math.PI / 180;

export function llToVec3(lat: number, lon: number, r = 1): THREE.Vector3 {
  const la = lat * D2R;
  const lo = lon * D2R;
  return new THREE.Vector3(
    r * Math.cos(la) * Math.cos(lo),
    r * Math.sin(la),
    -r * Math.cos(la) * Math.sin(lo),
  );
}
