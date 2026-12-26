// translated this with Ai from my manifesto project into typescript
// i cannot be bothered lol

import { readFileSync, writeFileSync } from "node:fs";

const LOGIN = "simeonnv";

const INFO = [
  ["Role", "AI researcher @ Vanadium"],
  ["Langs", "Rust, Nix, C, TypeScript, Go"],
  ["OS", "NixOS"],
  ["Kernel", "CachyOS, LTO"],
  ["Hosts", "desktop, ThinkPad T480"],
  ["WM", "niri"],
  ["Shell", "zsh + starship"],
  ["Terminal", "kitty"],
  ["Editor", "Helix"],
  ["Browser", "LibreWolf"],
  ["Theme", "Rosé Pine"],
];

const THEMES = {
  dark: {
    text: "#e0def4",
    muted: "#6e6a86",
    faint: "#403d52",
    iris: "#c4a7e7",
    levels: ["#35323f", "#3e8fb0", "#9ccfd8", "#c4a7e7", "#f6c177"],
    swatches: ["#eb6f92", "#f6c177", "#ebbcba", "#31748f", "#9ccfd8", "#c4a7e7"],
  },
  light: {
    text: "#575279",
    muted: "#797593",
    faint: "#b5afb8",
    iris: "#907aa9",
    levels: ["#dfdad9", "#56949f", "#286983", "#907aa9", "#b4637a"],
    swatches: ["#b4637a", "#ea9d34", "#d7827e", "#286983", "#56949f", "#907aa9"],
  },
};

const FONT = readFileSync(new URL("../assets/3270.woff2", import.meta.url)).toString("base64");
const ADVANCE = 0.54;
const WIDTH = 880;

const round = (n) => Math.round(n * 100) / 100;
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const svg = (height, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" aria-label="${escape(title)}">` +
  `<style>@font-face{font-family:t;src:url(data:font/woff2;base64,${FONT}) format("woff2")}` +
  `text{font-family:t,ui-monospace,monospace;white-space:pre}${css}</style>${body}</svg>\n`;

const PHI = (1 + Math.sqrt(5)) / 2;
const VERTS = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];
const EDGES = VERTS.flatMap((a, i) =>
  VERTS.flatMap((b, j) => (i < j && Math.abs(Math.hypot(...a.map((v, k) => v - b[k])) - 2) < 1e-6 ? [[i, j]] : [])),
);

const rotateX = ([x, y, z], a) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const rotateY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
const rotateZ = ([x, y, z], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];

const FRAMES = 48;
const SECONDS = 4.8;
const COLS = 56;
const ROWS = 30;
const ART_SIZE = 12;
const CELL_W = ART_SIZE * ADVANCE;
const CELL_H = 11;
const ART_W = Math.ceil(COLS * CELL_W);
const ART_H = ROWS * CELL_H;
const RADIUS = Math.hypot(1, PHI);
const RAMP = ".:-=+*#%@";

function frame(index) {
  const spin = ((index / FRAMES) * 2 * Math.PI) / 5;
  const points = VERTS.map((v) => {
    const upright = rotateX(v, Math.atan2(1, PHI) - Math.PI / 2);
    const [x, y, z] = rotateZ(rotateX(rotateY(upright, spin), 0.42), 0.3);
    const scale = 5.2 / (5.2 - z / RADIUS) / RADIUS;
    return [x * scale, y * scale, z / RADIUS];
  });
  const depth = new Float64Array(COLS * ROWS).fill(-Infinity);
  const plot = (x, y, z) => {
    const col = Math.round(COLS / 2 + (x * 140) / CELL_W - 0.5);
    const row = Math.round(ROWS / 2 - (y * 140) / CELL_H - 0.5);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    depth[row * COLS + col] = Math.max(depth[row * COLS + col], z);
  };
  for (const [a, b] of EDGES) {
    for (let s = 0; s <= 120; s++) {
      const t = s / 120;
      plot(...points[a].map((v, k) => v + (points[b][k] - v) * t));
    }
  }
  const layer = (name, keep) => {
    const rows = [];
    for (let r = 0; r < ROWS; r++) {
      const line = Array.from(depth.subarray(r * COLS, (r + 1) * COLS), (z) =>
        z > -Infinity && keep(z) ? RAMP[Math.min(RAMP.length - 1, Math.floor(((z + 1) / 2) * RAMP.length))] : " ",
      ).join("").trimEnd();
      const start = line.search(/\S/);
      if (start < 0) continue;
      rows.push(`<tspan x="${round(index * ART_W + start * CELL_W)}" y="${(r + 1) * CELL_H - 2}">${line.slice(start)}</tspan>`);
    }
    return `<text class="${name}" xml:space="preserve">${rows.join("")}</text>`;
  };
  return layer("b", (z) => z < 0) + layer("f", (z) => z >= 0);
}

const ART = Array.from({ length: FRAMES }, (_, i) => frame(i)).join("");

function banner(theme) {
  const size = 18;
  const line = 23;
  const left = 440;
  const height = 356;
  const top = 34;
  const char = size * ADVANCE;
  const heading = `simeon@nixos`;
  const rows = INFO.map(
    ([key, value], i) =>
      `<text x="${left}" y="${top + (i + 2) * line}" class="k">${escape(key)}</text>` +
      `<text x="${round(left + 11 * char)}" y="${top + (i + 2) * line}" class="v">${escape(value)}</text>`,
  ).join("");
  const swatchY = top + (INFO.length + 2) * line - 5;
  const swatches = theme.swatches
    .map((fill, i) => `<rect x="${left + i * 30}" y="${swatchY}" width="30" height="15" fill="${fill}"/>`)
    .join("");
  const css =
    `.k,.h{fill:${theme.iris}}.v{fill:${theme.text}}.r{fill:${theme.muted}}.k,.h,.v,.r{font-size:${size}px}` +
    `.f,.b{font-size:${ART_SIZE}px}.f{fill:${theme.iris}}.b{fill:${theme.muted}}` +
    `.s{animation:s ${SECONDS}s steps(${FRAMES}) infinite}@keyframes s{to{transform:translateX(-${FRAMES * ART_W}px)}}` +
    `.c{fill:${theme.iris};animation:c 1.2s step-end infinite}@keyframes c{50%{opacity:0}}` +
    `@media(prefers-reduced-motion:reduce){.s,.c{animation:none}}`;
  const body =
    `<svg x="30" y="${(height - ART_H) / 2}" width="${ART_W}" height="${ART_H}" overflow="hidden"><g class="s">${ART}</g></svg>` +
    `<text x="${left}" y="${top}" class="h">${heading}</text>` +
    `<rect class="c" x="${round(left + (heading.length + 0.5) * char)}" y="${top - 14}" width="${round(char)}" height="18"/>` +
    `<text x="${left}" y="${top + line}" class="r">${"─".repeat(heading.length)}</text>${rows}${swatches}`;
  const title = `${heading}. ${INFO.map(([key, value]) => `${key}: ${value}`).join(". ")}`;
  return svg(height, title, css, body);
}

async function fetchCalendar() {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "user-agent": LOGIN },
    body: JSON.stringify({
      query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount contributionLevel weekday date}}}}}}`,
      variables: { login: LOGIN },
    }),
  });
  const payload = await response.json();
  if (!response.ok || payload.errors) throw new Error(JSON.stringify(payload));
  return payload.data.user.contributionsCollection.contributionCalendar;
}

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];
const GLYPHS = ["·", "+", "*", "#", "@"];

function contributions(theme, calendar) {
  const step = 15.5;
  const left = 30;
  const top = 62;
  const height = 194;
  const title = `${calendar.totalContributions} contributions in the last year`;
  const days = calendar.weeks.map((week, w) => {
    const cells = week.contributionDays.map((day) => {
      const level = LEVELS.indexOf(day.contributionLevel);
      return `<text class="l${level}" x="${round(left + (w + 0.5) * step)}" y="${top + day.weekday * 16}">${GLYPHS[level]}</text>`;
    });
    return `<g class="w" style="animation-delay:${round(w * 0.025)}s">${cells.join("")}</g>`;
  }).join("");
  const legend = GLYPHS.map((glyph, i) => `<tspan class="l${i}">${glyph}</tspan>`).join(" ");
  const css =
    `text{font-size:17px}.w text{text-anchor:middle}.t{fill:${theme.text}}.m{fill:${theme.muted}}` +
    theme.levels.map((fill, i) => `.l${i}{fill:${fill}${i ? `;stroke:${fill};stroke-width:.9` : ""}}`).join("") +
    `.w{animation:w .4s ease-out backwards}@keyframes w{from{opacity:0}}` +
    `@media(prefers-reduced-motion:reduce){.w{animation:none}}`;
  const body =
    `<text class="t" x="${left}" y="26">${title}</text>${days}` +
    `<text class="m" x="${WIDTH - left}" y="${height - 8}" text-anchor="end" xml:space="preserve">less ${legend} more</text>`;
  return svg(height, title, css, body);
}

const calendar = await fetchCalendar();
for (const [name, theme] of Object.entries(THEMES)) {
  writeFileSync(new URL(`../assets/banner-${name}.svg`, import.meta.url), banner(theme));
  writeFileSync(new URL(`../assets/contributions-${name}.svg`, import.meta.url), contributions(theme, calendar));
}
