// Stylized continent outlines as bounding boxes. Not cartographically exact —
// they're here to give the globe an Earth-like silhouette of dots so the test
// particles read in geographic context. Real test coordinates are accurate.
//
// Each entry is a (latMin, latMax, lonMin, lonMax) box. Unions of boxes are
// used so a single landmass can be approximated with several rectangles.

export interface LandBox {
  latMin: number;
  latMax: number;
  lonMin: number;
  lonMax: number;
}

export const CONTINENT_BOXES: LandBox[] = [
  // North America — split into US, Canada, Mexico, Alaska bands
  { latMin: 25, latMax: 49, lonMin: -125, lonMax: -67 },   // CONUS
  { latMin: 49, latMax: 70, lonMin: -140, lonMax: -55 },   // Canada body
  { latMin: 60, latMax: 72, lonMin: -168, lonMax: -141 },  // Alaska
  { latMin: 16, latMax: 32, lonMin: -118, lonMax: -86 },   // Mexico
  { latMin: 8, latMax: 20, lonMin: -90, lonMax: -77 },     // Central America

  // Greenland
  { latMin: 60, latMax: 83, lonMin: -55, lonMax: -15 },

  // South America
  { latMin: -33, latMax: 12, lonMin: -82, lonMax: -34 },
  { latMin: -55, latMax: -33, lonMin: -75, lonMax: -54 },

  // Europe
  { latMin: 36, latMax: 71, lonMin: -10, lonMax: 40 },
  { latMin: 35, latMax: 47, lonMin: -10, lonMax: 30 },     // Mediterranean band

  // Africa
  { latMin: 12, latMax: 35, lonMin: -17, lonMax: 36 },     // North Africa
  { latMin: -34, latMax: 12, lonMin: 10, lonMax: 51 },     // Sub-Saharan
  { latMin: -10, latMax: 8, lonMin: -10, lonMax: 10 },     // West Africa coastal

  // Russia / Siberia
  { latMin: 50, latMax: 78, lonMin: 30, lonMax: 180 },

  // Middle East / Central Asia
  { latMin: 25, latMax: 50, lonMin: 36, lonMax: 75 },

  // Asia
  { latMin: 20, latMax: 50, lonMin: 75, lonMax: 145 },     // China + Mongolia
  { latMin: 8, latMax: 28, lonMin: 70, lonMax: 95 },       // South Asia
  { latMin: 35, latMax: 55, lonMin: 120, lonMax: 145 },    // Korea + NE China
  { latMin: 30, latMax: 46, lonMin: 130, lonMax: 146 },    // Japan
  { latMin: -10, latMax: 22, lonMin: 95, lonMax: 130 },    // SE Asia

  // Indonesia / Philippines (rough archipelago band)
  { latMin: -10, latMax: 6, lonMin: 95, lonMax: 142 },
  { latMin: 6, latMax: 19, lonMin: 117, lonMax: 127 },     // Philippines

  // Australia
  { latMin: -38, latMax: -11, lonMin: 113, lonMax: 154 },
  // New Zealand
  { latMin: -47, latMax: -34, lonMin: 166, lonMax: 178 },

  // Antarctica — represented as a thin ring so it doesn't dominate the view
  { latMin: -85, latMax: -68, lonMin: -180, lonMax: 180 },
];

/** Coarse rejection mask for known oceans we don't want dots in even when
 *  inside a containing box. Tuned by eye. */
const OCEAN_HOLES: LandBox[] = [
  // Hudson Bay
  { latMin: 51, latMax: 65, lonMin: -95, lonMax: -77 },
  // Gulf of Mexico
  { latMin: 18, latMax: 30, lonMin: -97, lonMax: -82 },
  // Caspian-ish
  { latMin: 36, latMax: 47, lonMin: 47, lonMax: 55 },
  // Black Sea
  { latMin: 41, latMax: 47, lonMin: 28, lonMax: 41 },
  // Mediterranean inland-ish (avoid cluster overshoot)
  { latMin: 30, latMax: 38, lonMin: -5, lonMax: 35 },
  // Sea of Japan
  { latMin: 35, latMax: 47, lonMin: 130, lonMax: 142 },
  // Bay of Bengal
  { latMin: 5, latMax: 22, lonMin: 80, lonMax: 95 },
];

export function isLand(lat: number, lon: number): boolean {
  let inLand = false;
  for (const b of CONTINENT_BOXES) {
    if (lat >= b.latMin && lat <= b.latMax && lon >= b.lonMin && lon <= b.lonMax) {
      inLand = true;
      break;
    }
  }
  if (!inLand) return false;
  for (const h of OCEAN_HOLES) {
    if (lat >= h.latMin && lat <= h.latMax && lon >= h.lonMin && lon <= h.lonMax) {
      return false;
    }
  }
  return true;
}
