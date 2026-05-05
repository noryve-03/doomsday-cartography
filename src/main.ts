// Orchestration: build the globe, the detonation field, the timeline, and
// the side panels (legend, counter, readout). Glue between them is just a
// cutoff timestamp.
import * as THREE from "three";
import { GlobeScene } from "./globe.js";
import { Detonations } from "./detonations.js";
import { Timeline } from "./timeline.js";
import {
  buildParticleList,
  COUNTRY_COLOR,
  COUNTRY_LABEL,
  type Country,
  type Detonation,
} from "./data.js";

const canvas = document.getElementById("globe") as HTMLCanvasElement;
const legendEl = document.getElementById("legend")!;
const counterEl = document.getElementById("counter")!;
const readoutEl = document.getElementById("readout")!;
const timelineEl = document.getElementById("timeline")!;

const globe = new GlobeScene(canvas);

const particles = buildParticleList();
const detonations = new Detonations({ scene: globe.globe, data: particles });

let lastCutoff = -Infinity;

const timeline = new Timeline(timelineEl, particles, {
  onCutoff: (ms) => {
    detonations.setCutoff(ms, lastCutoff, performance.now());
    lastCutoff = ms;
    refreshCounter(ms);
  },
});

void timeline; // keep ref so it's not GC'd

globe.onAnimate((_dt, now) => detonations.tick(now));
globe.start();

// ─── click-to-inspect ───────────────────────────────────────────────────────

const raycaster = new THREE.Raycaster();
raycaster.params.Points = { threshold: 0.02 };

canvas.addEventListener("click", (ev) => {
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(
    ((ev.clientX - rect.left) / rect.width) * 2 - 1,
    -((ev.clientY - rect.top) / rect.height) * 2 + 1,
  );
  raycaster.setFromCamera(ndc, globe.camera);
  const hit = detonations.pickHighlight(raycaster);
  if (hit && hit.highlight) showReadout(hit.highlight);
  else hideReadout();
});

readoutEl.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  if (t.classList.contains("close")) hideReadout();
});

// ─── side panels ────────────────────────────────────────────────────────────

renderLegend();

function renderLegend() {
  const totals = totalsByCountry();
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0);
  legendEl.innerHTML = `
    <h2>// arsenals tested</h2>
    ${(Object.keys(COUNTRY_LABEL) as Country[])
      .map((c) => {
        const n = totals.get(c) ?? 0;
        return `<div class="lg-row">
          <div class="swatch" style="background:#${COUNTRY_COLOR[c].toString(16).padStart(6, "0")};"></div>
          <div class="name">${COUNTRY_LABEL[c]}</div>
          <div class="num">${n.toLocaleString()}</div>
        </div>`;
      })
      .join("")}
    <div class="lg-row" style="margin-top:8px; border-top:1px solid var(--amber-dim); padding-top:6px;">
      <div class="name">archive total</div>
      <div class="num">${grandTotal.toLocaleString()}</div>
    </div>
    <div style="margin-top:10px; font-size:10.5px; opacity:0.55; line-height:1.4;">
      Click a labeled detonation for details.
      Drag the globe to look around. Scroll to zoom.
    </div>`;
}

function totalsByCountry(): Map<Country, number> {
  const m = new Map<Country, number>();
  for (const p of particles) m.set(p.country, (m.get(p.country) ?? 0) + 1);
  return m;
}

function refreshCounter(ms: number) {
  const { total, perCountry } = detonations.countsAt(ms);
  const date = new Date(ms);
  const yearTotals = (Object.keys(COUNTRY_LABEL) as Country[])
    .map((c) => ({ c, n: perCountry.get(c) ?? 0 }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);
  counterEl.innerHTML = `
    <div class="label">cumulative · as of</div>
    <div style="font-size:13px; color:var(--amber-glow); margin-top:2px;">${date.toISOString().slice(0, 10)}</div>
    <div class="big" style="margin-top:8px;">${total.toLocaleString()}</div>
    <div class="label">detonations</div>
    <div style="margin-top:10px; font-size:11px;">
      ${yearTotals
        .slice(0, 6)
        .map(
          (x) =>
            `<div class="lg-row" style="opacity:.85;">
              <div class="swatch" style="background:#${COUNTRY_COLOR[x.c].toString(16).padStart(6, "0")};"></div>
              <div class="name">${COUNTRY_LABEL[x.c]}</div>
              <div class="num">${x.n}</div>
            </div>`,
        )
        .join("")}
    </div>`;
}

function showReadout(d: Detonation) {
  const swatch = `<span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#${COUNTRY_COLOR[d.country].toString(16).padStart(6, "0")}; margin-right:8px; vertical-align:middle;"></span>`;
  readoutEl.innerHTML = `
    <button class="close">×</button>
    <div class="name">${swatch}${escapeHtml(d.name)}</div>
    <div class="meta">${d.date} · ${COUNTRY_LABEL[d.country]} · ${escapeHtml(d.site)}</div>
    <div class="yield">${formatYield(d.yieldKt)}</div>
    ${d.notes ? `<div class="notes">${escapeHtml(d.notes)}</div>` : ""}`;
  readoutEl.classList.add("visible");
}
function hideReadout() {
  readoutEl.classList.remove("visible");
}

function formatYield(kt: number): string {
  if (kt >= 1000) return `${(kt / 1000).toFixed(kt >= 10000 ? 0 : 1)} megatons`;
  if (kt >= 1) return `${kt} kilotons`;
  if (kt > 0) return `${(kt * 1000).toFixed(0)} tons`;
  return "yield unrecorded";
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
