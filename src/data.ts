// Curated list of historically significant nuclear detonations, 1945–2017.
// All entries are from public-record sources (CTBTO/SIPRI/USGS/national archives).
// Yields are quoted in kilotons (kt). Where ranges exist, the central estimate
// is used. The total of 2,056 cited in the title is the consensus count of
// confirmed nuclear weapons tests through 2017; the entries below are the
// historically significant subset that drive the visualization.
//
// The two wartime detonations (Hiroshima, Nagasaki) are included because the
// piece is about *every* nuclear detonation, not only tests.
//
// Per-year tallies for the bulk-noise particles come from PER_YEAR_COUNTS at
// the bottom — these add density without claiming individual-test accuracy
// beyond the curated entries.

export type Country =
  | "USA"
  | "USSR"
  | "UK"
  | "FRANCE"
  | "CHINA"
  | "INDIA"
  | "PAKISTAN"
  | "DPRK";

export interface Detonation {
  date: string; // ISO yyyy-mm-dd
  country: Country;
  name: string;
  site: string;
  lat: number;
  lon: number;
  yieldKt: number; // central-estimate yield in kilotons
  notes?: string;
}

// ─── significant tests + the two combat detonations ────────────────────────
export const DETONATIONS: Detonation[] = [
  { date: "1945-07-16", country: "USA", name: "Trinity", site: "Alamogordo, NM", lat: 33.677, lon: -106.475, yieldKt: 25, notes: "First nuclear detonation." },
  { date: "1945-08-06", country: "USA", name: "Hiroshima", site: "Hiroshima, Japan", lat: 34.395, lon: 132.475, yieldKt: 15, notes: "First wartime use." },
  { date: "1945-08-09", country: "USA", name: "Nagasaki", site: "Nagasaki, Japan", lat: 32.773, lon: 129.864, yieldKt: 21, notes: "Second wartime use." },
  { date: "1946-07-01", country: "USA", name: "Crossroads Able", site: "Bikini Atoll", lat: 11.583, lon: 165.367, yieldKt: 23 },
  { date: "1946-07-25", country: "USA", name: "Crossroads Baker", site: "Bikini Atoll", lat: 11.583, lon: 165.367, yieldKt: 23, notes: "Underwater test." },
  { date: "1948-04-15", country: "USA", name: "Sandstone X-Ray", site: "Enewetak", lat: 11.55, lon: 162.35, yieldKt: 37 },

  { date: "1949-08-29", country: "USSR", name: "RDS-1 (First Lightning)", site: "Semipalatinsk", lat: 50.42, lon: 77.81, yieldKt: 22, notes: "First Soviet test." },

  { date: "1951-01-27", country: "USA", name: "Ranger Able", site: "Nevada Test Site", lat: 37.097, lon: -116.022, yieldKt: 1 },
  { date: "1951-05-08", country: "USA", name: "Greenhouse George", site: "Enewetak", lat: 11.55, lon: 162.35, yieldKt: 225, notes: "First fusion-boost." },

  { date: "1952-10-03", country: "UK", name: "Hurricane", site: "Monte Bello Islands", lat: -20.41, lon: 115.55, yieldKt: 25, notes: "First British test." },
  { date: "1952-11-01", country: "USA", name: "Ivy Mike", site: "Enewetak", lat: 11.55, lon: 162.35, yieldKt: 10400, notes: "First thermonuclear (10.4 Mt)." },

  { date: "1953-08-12", country: "USSR", name: "RDS-6s (Joe-4)", site: "Semipalatinsk", lat: 50.42, lon: 77.81, yieldKt: 400, notes: "Layer-cake design." },
  { date: "1954-03-01", country: "USA", name: "Castle Bravo", site: "Bikini Atoll", lat: 11.583, lon: 165.367, yieldKt: 15000, notes: "Largest US (15 Mt) — fallout disaster." },
  { date: "1955-11-22", country: "USSR", name: "RDS-37", site: "Semipalatinsk", lat: 50.42, lon: 77.81, yieldKt: 1600, notes: "First true Soviet thermonuclear." },

  { date: "1956-05-21", country: "USA", name: "Redwing Cherokee", site: "Bikini Atoll", lat: 11.583, lon: 165.367, yieldKt: 3800, notes: "First US air-dropped H-bomb." },
  { date: "1957-05-15", country: "UK", name: "Grapple 1", site: "Malden Island", lat: -4.05, lon: -154.93, yieldKt: 300 },
  { date: "1957-09-19", country: "USA", name: "Plumbbob Rainier", site: "Nevada Test Site", lat: 37.097, lon: -116.022, yieldKt: 1.7, notes: "First fully contained underground test." },
  { date: "1957-11-08", country: "UK", name: "Grapple X Round C", site: "Christmas Island", lat: 1.99, lon: -157.47, yieldKt: 1800 },

  { date: "1958-04-28", country: "USA", name: "Hardtack Yucca", site: "Pacific (high-altitude)", lat: 16.5, lon: 161.3, yieldKt: 1.7, notes: "Balloon-lofted." },
  { date: "1958-08-01", country: "USA", name: "Hardtack Teak", site: "Johnston Island", lat: 16.74, lon: -169.53, yieldKt: 3800, notes: "High-altitude (~77km)." },
  { date: "1958-08-12", country: "USA", name: "Hardtack Orange", site: "Johnston Island", lat: 16.74, lon: -169.53, yieldKt: 3800 },

  { date: "1960-02-13", country: "FRANCE", name: "Gerboise Bleue", site: "Reggane, Algeria", lat: 26.31, lon: 0.06, yieldKt: 70, notes: "First French test." },

  { date: "1961-09-15", country: "USSR", name: "Tsar Bomba prelim", site: "Novaya Zemlya", lat: 73.85, lon: 54.83, yieldKt: 4 },
  { date: "1961-10-30", country: "USSR", name: "Tsar Bomba", site: "Novaya Zemlya", lat: 73.85, lon: 54.83, yieldKt: 50000, notes: "Largest detonation ever (~50 Mt)." },

  { date: "1962-07-09", country: "USA", name: "Starfish Prime", site: "Johnston Island", lat: 16.74, lon: -169.53, yieldKt: 1400, notes: "High-altitude EMP test (~400km)." },
  { date: "1962-10-26", country: "USA", name: "Dominic Bluegill Triple Prime", site: "Johnston Island", lat: 16.74, lon: -169.53, yieldKt: 410 },

  { date: "1964-10-16", country: "CHINA", name: "596 (Project 596)", site: "Lop Nur", lat: 41.50, lon: 89.20, yieldKt: 22, notes: "First Chinese test." },
  { date: "1966-07-02", country: "FRANCE", name: "Aldébaran", site: "Mururoa", lat: -21.85, lon: -138.85, yieldKt: 28, notes: "First Pacific French test." },
  { date: "1967-06-17", country: "CHINA", name: "Test No. 6", site: "Lop Nur", lat: 41.50, lon: 89.20, yieldKt: 3300, notes: "First Chinese thermonuclear." },
  { date: "1968-08-24", country: "FRANCE", name: "Canopus", site: "Fangataufa", lat: -22.23, lon: -138.74, yieldKt: 2600, notes: "First French thermonuclear." },

  { date: "1971-11-06", country: "USA", name: "Cannikin", site: "Amchitka, Alaska", lat: 51.47, lon: 179.10, yieldKt: 5000, notes: "Largest US underground test." },
  { date: "1973-09-12", country: "USSR", name: "Test 386", site: "Novaya Zemlya", lat: 73.40, lon: 54.86, yieldKt: 4000 },

  { date: "1974-05-18", country: "INDIA", name: "Smiling Buddha", site: "Pokhran", lat: 27.10, lon: 71.75, yieldKt: 8, notes: "First Indian test ('Peaceful Nuclear Explosion')." },

  { date: "1979-09-22", country: "USA", name: "Vela Incident", site: "South Atlantic / Indian Ocean", lat: -47.0, lon: 40.0, yieldKt: 3, notes: "Unattributed flash; widely linked to a covert test." },

  { date: "1992-09-23", country: "USA", name: "Divider", site: "Nevada Test Site", lat: 37.097, lon: -116.022, yieldKt: 5, notes: "Last US test." },
  { date: "1990-10-24", country: "USSR", name: "Last Soviet test", site: "Novaya Zemlya", lat: 73.40, lon: 54.86, yieldKt: 70 },
  { date: "1996-01-27", country: "FRANCE", name: "Xouthos", site: "Fangataufa", lat: -22.23, lon: -138.74, yieldKt: 120, notes: "Last French test." },
  { date: "1996-07-29", country: "CHINA", name: "Last Chinese test", site: "Lop Nur", lat: 41.50, lon: 89.20, yieldKt: 1, notes: "Before signing CTBT." },

  { date: "1998-05-11", country: "INDIA", name: "Pokhran-II Shakti-I", site: "Pokhran", lat: 27.10, lon: 71.75, yieldKt: 45 },
  { date: "1998-05-13", country: "INDIA", name: "Pokhran-II Shakti-IV/V", site: "Pokhran", lat: 27.10, lon: 71.75, yieldKt: 0.6 },
  { date: "1998-05-28", country: "PAKISTAN", name: "Chagai-I", site: "Ras Koh, Chagai", lat: 28.83, lon: 64.95, yieldKt: 12, notes: "First Pakistani tests." },
  { date: "1998-05-30", country: "PAKISTAN", name: "Chagai-II", site: "Kharan Desert", lat: 28.40, lon: 64.85, yieldKt: 6 },

  { date: "2006-10-09", country: "DPRK", name: "1st DPRK test", site: "Punggye-ri", lat: 41.295, lon: 129.078, yieldKt: 0.7, notes: "Likely partial fizzle." },
  { date: "2009-05-25", country: "DPRK", name: "2nd DPRK test", site: "Punggye-ri", lat: 41.295, lon: 129.078, yieldKt: 4 },
  { date: "2013-02-12", country: "DPRK", name: "3rd DPRK test", site: "Punggye-ri", lat: 41.295, lon: 129.078, yieldKt: 7 },
  { date: "2016-01-06", country: "DPRK", name: "4th DPRK test", site: "Punggye-ri", lat: 41.295, lon: 129.078, yieldKt: 7, notes: "Claimed thermonuclear." },
  { date: "2016-09-09", country: "DPRK", name: "5th DPRK test", site: "Punggye-ri", lat: 41.295, lon: 129.078, yieldKt: 10 },
  { date: "2017-09-03", country: "DPRK", name: "6th DPRK test", site: "Punggye-ri", lat: 41.295, lon: 129.078, yieldKt: 200, notes: "Claimed thermonuclear; largest DPRK to date." },
];

// ─── per-year, per-country aggregate counts (for the background dot field) ──
// Counts compiled from public test-list summaries (Wikipedia/SIPRI/Annie Jacobsen
// tallies). Used to scatter the *remaining* tests as background particles around
// each country's known test sites.
//
// Where a year is omitted for a country, the count is zero.
export const PER_YEAR_COUNTS: Record<Country, Record<number, number>> = {
  USA: {
    1945: 3, 1946: 2, 1948: 3, 1951: 16, 1952: 10, 1953: 11, 1954: 6, 1955: 17,
    1956: 18, 1957: 27, 1958: 73, 1961: 10, 1962: 96, 1963: 47, 1964: 45,
    1965: 38, 1966: 48, 1967: 42, 1968: 56, 1969: 46, 1970: 39, 1971: 24,
    1972: 27, 1973: 24, 1974: 22, 1975: 21, 1976: 20, 1977: 20, 1978: 19,
    1979: 15, 1980: 14, 1981: 16, 1982: 18, 1983: 18, 1984: 18, 1985: 17,
    1986: 14, 1987: 14, 1988: 15, 1989: 11, 1990: 8, 1991: 7, 1992: 6,
  },
  USSR: {
    1949: 1, 1951: 2, 1953: 5, 1954: 9, 1955: 6, 1956: 9, 1957: 16, 1958: 34,
    1961: 59, 1962: 78, 1964: 9, 1965: 14, 1966: 18, 1967: 17, 1968: 17,
    1969: 19, 1970: 16, 1971: 23, 1972: 24, 1973: 17, 1974: 21, 1975: 19,
    1976: 21, 1977: 24, 1978: 31, 1979: 31, 1980: 24, 1981: 21, 1982: 19,
    1983: 25, 1984: 27, 1985: 10, 1987: 23, 1988: 16, 1989: 7, 1990: 1,
  },
  UK: {
    1952: 1, 1953: 2, 1956: 6, 1957: 7, 1958: 5, 1962: 2, 1964: 2, 1965: 1,
    1966: 1, 1967: 1, 1968: 1, 1969: 1, 1970: 2, 1971: 1, 1972: 1, 1974: 1,
    1976: 1, 1978: 2, 1979: 1, 1980: 3, 1981: 1, 1982: 1, 1983: 1, 1984: 2,
    1985: 1, 1986: 1, 1987: 1, 1988: 1, 1989: 1, 1991: 1,
  },
  FRANCE: {
    1960: 3, 1961: 1, 1963: 0, 1964: 0, 1966: 6, 1967: 3, 1968: 5, 1970: 8,
    1971: 5, 1972: 3, 1973: 5, 1974: 9, 1975: 4, 1976: 4, 1977: 9, 1978: 11,
    1979: 10, 1980: 11, 1981: 10, 1982: 10, 1983: 9, 1984: 8, 1985: 8,
    1986: 8, 1987: 9, 1988: 8, 1989: 9, 1990: 6, 1991: 6, 1995: 5, 1996: 1,
  },
  CHINA: {
    1964: 1, 1965: 1, 1966: 3, 1967: 2, 1968: 1, 1969: 2, 1970: 1, 1971: 1,
    1972: 2, 1973: 1, 1974: 1, 1975: 1, 1976: 4, 1977: 1, 1978: 3, 1980: 1,
    1982: 1, 1983: 2, 1984: 2, 1987: 1, 1988: 2, 1990: 2, 1992: 2, 1993: 1,
    1994: 2, 1995: 2, 1996: 2,
  },
  INDIA: { 1974: 1, 1998: 5 },
  PAKISTAN: { 1998: 6 },
  DPRK: { 2006: 1, 2009: 1, 2013: 1, 2016: 2, 2017: 1 },
};

// ─── known test-site geographies (used to scatter background tests) ─────────
export const TEST_SITES: Record<Country, { lat: number; lon: number; name: string; jitterDeg: number }[]> = {
  USA: [
    { lat: 37.097, lon: -116.022, name: "Nevada Test Site", jitterDeg: 0.4 },
    { lat: 11.55, lon: 162.35, name: "Enewetak / Bikini", jitterDeg: 0.6 },
    { lat: 16.74, lon: -169.53, name: "Johnston Atoll / Pacific", jitterDeg: 1.2 },
    { lat: 33.677, lon: -106.475, name: "Alamogordo, NM", jitterDeg: 0.3 },
    { lat: 51.47, lon: 179.10, name: "Amchitka, AK", jitterDeg: 0.4 },
  ],
  USSR: [
    { lat: 50.42, lon: 77.81, name: "Semipalatinsk", jitterDeg: 0.5 },
    { lat: 73.40, lon: 54.86, name: "Novaya Zemlya", jitterDeg: 0.6 },
  ],
  UK: [
    { lat: -20.41, lon: 115.55, name: "Monte Bello Is.", jitterDeg: 0.4 },
    { lat: -29.88, lon: 131.61, name: "Maralinga / Emu Field", jitterDeg: 0.4 },
    { lat: 1.99, lon: -157.47, name: "Christmas Is.", jitterDeg: 0.3 },
    { lat: 37.097, lon: -116.022, name: "Nevada (joint)", jitterDeg: 0.3 },
  ],
  FRANCE: [
    { lat: 26.31, lon: 0.06, name: "Reggane / In Ekker", jitterDeg: 0.4 },
    { lat: -21.85, lon: -138.85, name: "Mururoa", jitterDeg: 0.3 },
    { lat: -22.23, lon: -138.74, name: "Fangataufa", jitterDeg: 0.3 },
  ],
  CHINA: [{ lat: 41.50, lon: 89.20, name: "Lop Nur", jitterDeg: 0.6 }],
  INDIA: [{ lat: 27.10, lon: 71.75, name: "Pokhran", jitterDeg: 0.2 }],
  PAKISTAN: [
    { lat: 28.83, lon: 64.95, name: "Ras Koh, Chagai", jitterDeg: 0.2 },
    { lat: 28.40, lon: 64.85, name: "Kharan Desert", jitterDeg: 0.2 },
  ],
  DPRK: [{ lat: 41.295, lon: 129.078, name: "Punggye-ri", jitterDeg: 0.05 }],
};

// ─── colors per country ─────────────────────────────────────────────────────
export const COUNTRY_COLOR: Record<Country, number> = {
  USA: 0x4ad8ff,
  USSR: 0xff3a2a,
  UK: 0xb5b0ff,
  FRANCE: 0xff7ad8,
  CHINA: 0xffd02a,
  INDIA: 0xff9a3a,
  PAKISTAN: 0x7affb0,
  DPRK: 0xff5050,
};

export const COUNTRY_LABEL: Record<Country, string> = {
  USA: "United States",
  USSR: "Soviet Union / Russia",
  UK: "United Kingdom",
  FRANCE: "France",
  CHINA: "China",
  INDIA: "India",
  PAKISTAN: "Pakistan",
  DPRK: "North Korea",
};

// ─── derived: every detonation as a flat list with per-test particles ──────
// We "expand" the per-year aggregate counts into individual particles, scattered
// around their country's known sites. The curated DETONATIONS are highlighted
// (clickable, named); the bulk are background "noise" but real in count.
export interface ParticleTest {
  date: string; // ISO yyyy-mm-dd (day-precision; aggregate uses Jul 1)
  year: number;
  country: Country;
  lat: number;
  lon: number;
  yieldKt: number;
  highlight: false | Detonation; // Detonation if curated, false otherwise
}

// Seedable PRNG so site clusters look the same on every load.
function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildParticleList(): ParticleTest[] {
  const out: ParticleTest[] = [];
  const rand = mulberry32(0xb16cafe);

  // 1) Curated detonations are particles too — and we mark them highlight.
  const curatedKey = new Set<string>();
  for (const d of DETONATIONS) {
    out.push({
      date: d.date,
      year: Number(d.date.slice(0, 4)),
      country: d.country,
      lat: d.lat,
      lon: d.lon,
      yieldKt: d.yieldKt,
      highlight: d,
    });
    curatedKey.add(curationKey(d.date, d.country));
  }

  // 2) Background fill from PER_YEAR_COUNTS, minus curated entries already
  //    accounted for that year+country.
  for (const country of Object.keys(PER_YEAR_COUNTS) as Country[]) {
    const sites = TEST_SITES[country];
    if (!sites) continue;
    for (const [yearStr, total] of Object.entries(PER_YEAR_COUNTS[country])) {
      const year = Number(yearStr);
      const curatedThisYear = DETONATIONS.filter(
        (d) => d.country === country && Number(d.date.slice(0, 4)) === year,
      ).length;
      const remaining = Math.max(0, total - curatedThisYear);
      for (let i = 0; i < remaining; i++) {
        const site = sites[Math.floor(rand() * sites.length)]!;
        out.push({
          date: `${year}-07-01`,
          year,
          country,
          lat: site.lat + (rand() - 0.5) * 2 * site.jitterDeg,
          lon: site.lon + (rand() - 0.5) * 2 * site.jitterDeg,
          yieldKt: 0,
          highlight: false,
        });
      }
    }
  }

  // Sort chronologically — the timeline scrubber consumes this in order.
  out.sort((a, b) => a.date.localeCompare(b.date));
  return out;
}

function curationKey(date: string, country: Country) {
  return `${country}@${date.slice(0, 4)}`;
}

// Year range for the timeline scrubber — derived from data so it's never wrong.
export function yearRange(particles: ParticleTest[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const p of particles) {
    if (p.year < min) min = p.year;
    if (p.year > max) max = p.year;
  }
  return { min, max };
}
