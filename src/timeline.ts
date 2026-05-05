// Timeline scrubber: a horizontal track with a histogram of tests/year, a
// draggable cursor, and play/pause + speed controls. Emits a "cutoffMs"
// callback whenever the user moves the cursor (or autoplay advances it).
import type { ParticleTest, Country } from "./data.js";
import { COUNTRY_COLOR } from "./data.js";

export interface TimelineCallbacks {
  onCutoff: (ms: number) => void;
}

const SPEEDS = [0.5, 1, 2, 4, 10];

export class Timeline {
  private root: HTMLElement;
  private trackEl!: HTMLDivElement;
  private cursorEl!: HTMLDivElement;
  private playBtn!: HTMLButtonElement;
  private speedBtn!: HTMLButtonElement;
  private resetBtn!: HTMLButtonElement;
  private dateLabel!: HTMLDivElement;

  private startMs: number;
  private endMs: number;
  private currentMs: number;
  private playing = true;
  private speedIdx = 1; // 1× by default
  // Years per second of real time at 1×: 80 yrs / 240s = 1/3 yr/s … too slow.
  // We want a ~70s autoplay through 72 years → ~1 year/sec at 1×.
  private yearsPerSecondAt1x = 1.05;
  private lastFrame = 0;

  constructor(
    root: HTMLElement,
    public data: ParticleTest[],
    private cb: TimelineCallbacks,
  ) {
    this.root = root;
    const min = Math.min(...data.map((d) => dateToMs(d.date)));
    const max = Math.max(...data.map((d) => dateToMs(d.date)));
    // Start cursor ~6 months before the first test so initial flashes are visible.
    this.startMs = min - 180 * 86400_000;
    this.endMs = max + 180 * 86400_000;
    this.currentMs = this.startMs;
    this.mount();
    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  private mount() {
    this.root.innerHTML = `
      <div class="tl-controls">
        <button id="tl-play"  class="tl-btn">▶</button>
        <button id="tl-speed" class="tl-btn">1×</button>
        <button id="tl-reset" class="tl-btn">↻</button>
        <div id="tl-date" class="tl-date">—</div>
      </div>
      <div id="tl-track" class="tl-track">
        <div id="tl-hist" class="tl-hist"></div>
        <div id="tl-cursor" class="tl-cursor"></div>
      </div>
      <div class="tl-axis"></div>
    `;
    this.trackEl = this.root.querySelector("#tl-track") as HTMLDivElement;
    this.cursorEl = this.root.querySelector("#tl-cursor") as HTMLDivElement;
    this.playBtn = this.root.querySelector("#tl-play") as HTMLButtonElement;
    this.speedBtn = this.root.querySelector("#tl-speed") as HTMLButtonElement;
    this.resetBtn = this.root.querySelector("#tl-reset") as HTMLButtonElement;
    this.dateLabel = this.root.querySelector("#tl-date") as HTMLDivElement;

    this.renderHistogram();
    this.renderAxis();

    this.playBtn.addEventListener("click", () => {
      this.playing = !this.playing;
      this.playBtn.textContent = this.playing ? "❚❚" : "▶";
    });
    this.speedBtn.addEventListener("click", () => {
      this.speedIdx = (this.speedIdx + 1) % SPEEDS.length;
      this.speedBtn.textContent = `${SPEEDS[this.speedIdx]}×`;
    });
    this.resetBtn.addEventListener("click", () => this.seek(this.startMs));

    // Drag to scrub.
    let dragging = false;
    const onMove = (clientX: number) => {
      const rect = this.trackEl.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      this.seek(this.startMs + t * (this.endMs - this.startMs));
    };
    this.trackEl.addEventListener("pointerdown", (e) => {
      dragging = true;
      this.playing = false;
      this.playBtn.textContent = "▶";
      onMove(e.clientX);
      this.trackEl.setPointerCapture(e.pointerId);
    });
    this.trackEl.addEventListener("pointermove", (e) => {
      if (dragging) onMove(e.clientX);
    });
    this.trackEl.addEventListener("pointerup", (e) => {
      dragging = false;
      this.trackEl.releasePointerCapture(e.pointerId);
    });

    this.updateCursor();
    this.cb.onCutoff(this.currentMs);
  }

  private renderHistogram() {
    const hist = this.root.querySelector("#tl-hist") as HTMLDivElement;
    const byYear = new Map<number, Map<Country, number>>();
    for (const p of this.data) {
      let m = byYear.get(p.year);
      if (!m) {
        m = new Map();
        byYear.set(p.year, m);
      }
      m.set(p.country, (m.get(p.country) ?? 0) + 1);
    }
    const startY = new Date(this.startMs).getUTCFullYear();
    const endY = new Date(this.endMs).getUTCFullYear();
    const totalYears = endY - startY + 1;
    let maxCount = 0;
    for (const m of byYear.values()) {
      let s = 0;
      for (const v of m.values()) s += v;
      if (s > maxCount) maxCount = s;
    }
    const cells: string[] = [];
    for (let y = startY; y <= endY; y++) {
      const m = byYear.get(y);
      const total = m ? [...m.values()].reduce((a, b) => a + b, 0) : 0;
      const h = maxCount === 0 ? 0 : (total / maxCount) * 100;
      const stripes = m
        ? [...m.entries()]
            .map(([c, n]) => {
              const part = (n / total) * h;
              return `<div style="height:${part}%; background:#${COUNTRY_COLOR[c].toString(16).padStart(6, "0")};"></div>`;
            })
            .join("")
        : "";
      cells.push(
        `<div class="tl-cell" data-year="${y}" style="width:${100 / totalYears}%; height:${h}%;">${stripes}</div>`,
      );
    }
    hist.innerHTML = cells.join("");
  }

  private renderAxis() {
    const axis = this.root.querySelector(".tl-axis") as HTMLDivElement;
    const startY = new Date(this.startMs).getUTCFullYear();
    const endY = new Date(this.endMs).getUTCFullYear();
    const ticks: string[] = [];
    for (let y = startY; y <= endY; y += 5) {
      const t = (y - startY) / (endY - startY);
      ticks.push(`<div class="tl-tick" style="left:${t * 100}%">${y}</div>`);
    }
    axis.innerHTML = ticks.join("");
  }

  private frame(now: number) {
    const dt = (now - this.lastFrame) / 1000;
    this.lastFrame = now;
    if (this.playing) {
      const yearsAdvanced = (SPEEDS[this.speedIdx] ?? 1) * this.yearsPerSecondAt1x * dt;
      this.currentMs += yearsAdvanced * 365.25 * 86400_000;
      if (this.currentMs >= this.endMs) {
        this.currentMs = this.endMs;
        this.playing = false;
        this.playBtn.textContent = "▶";
      }
      this.cb.onCutoff(this.currentMs);
      this.updateCursor();
    }
    requestAnimationFrame((t) => this.frame(t));
  }

  private seek(ms: number) {
    this.currentMs = Math.max(this.startMs, Math.min(this.endMs, ms));
    this.cb.onCutoff(this.currentMs);
    this.updateCursor();
  }

  private updateCursor() {
    const t = (this.currentMs - this.startMs) / (this.endMs - this.startMs);
    this.cursorEl.style.left = `${t * 100}%`;
    const d = new Date(this.currentMs);
    this.dateLabel.textContent = d.toISOString().slice(0, 10);
  }
}

function dateToMs(iso: string): number {
  return new Date(iso + "T00:00:00Z").getTime();
}
