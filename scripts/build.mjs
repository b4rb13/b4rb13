// Generates every SVG in assets/ (dark + light). Run: node scripts/build.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
mkdirSync(OUT, { recursive: true });

const THEMES = {
  dark: { dim: "#8b98a9", acc: "#5fc9cf", warm: "#f0b45a", text: "#e6edf3", sub: "#8b98a9", line: "#30363d", card: "#161b22" },
  light: { dim: "#6b7785", acc: "#2f6f74", warm: "#b86a12", text: "#1b2230", sub: "#5c6773", line: "#d0d7de", card: "#f6f8fa" },
};
const FONT = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const n = (v) => +v.toFixed(2);

const vars = (t) =>
  `:root{--dim:${t.dim};--acc:${t.acc};--warm:${t.warm};--text:${t.text};--sub:${t.sub};--line:${t.line};--card:${t.card}}`;

const MORSE = {
  b: "-...", 4: "....-", r: ".-.", 1: ".----", 3: "...--",
  k: "-.-", e: ".", y: "-.--", g: "--.",
};

/* ───────────────────────── header ───────────────────────── */
const GLYPHS = {
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
};

function header(t) {
  const word = "b4rb13", COLS = 47, ROWS = 13, S = 18, TOP = 34;
  const W = COLS * S, H = TOP + ROWS * S + 56;
  const startCol = Math.floor((COLS - (word.length * 6 - 1)) / 2), startRow = 3;
  const lit = new Set();
  [...word].forEach((ch, i) =>
    GLYPHS[ch].forEach((row, r) =>
      [...row].forEach((v, c) => v === "1" && lit.add(`${startCol + i * 6 + c},${startRow + r}`)),
    ),
  );
  let dots = "";
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const on = lit.has(`${c},${r}`);
      dots += `<circle class="${on ? "l" : "b"}" cx="${c * S + S / 2}" cy="${TOP + r * S + S / 2}" r="4.5" style="animation-delay:${n((c + r) * 0.035)}s"/>`;
    }
  // morse under each letter
  let morse = "";
  const my = TOP + ROWS * S + 22;
  [...word].forEach((ch, i) => {
    const code = MORSE[ch];
    const widths = [...code].map((s) => (s === "." ? 6 : 16));
    const total = widths.reduce((a, b) => a + b, 0) + (code.length - 1) * 5;
    let x = (startCol + i * 6 + 2.5) * S - total / 2;
    let g = "";
    [...code].forEach((s, k) => {
      g += s === "."
        ? `<circle cx="${n(x + 3)}" cy="${my}" r="3"/>`
        : `<rect x="${n(x)}" y="${my - 3}" width="16" height="6" rx="3"/>`;
      x += widths[k] + 5;
    });
    morse += `<g class="m" style="animation-delay:${n(i * 0.12)}s">${g}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="b4rb13, drawn in dots that load like a skeleton and then hand over to the name, with its Morse code underneath">
<style>
${vars(t)}
circle.b,circle.l{fill:var(--dim);opacity:.22;animation:12s linear infinite both}
circle.b{animation-name:bg}
circle.l{animation-name:lit;transform-box:fill-box;transform-origin:center}
@keyframes bg{0%,7%,10%,17%,20%,27%{opacity:.22}3%,13%,23%{opacity:.75}32%,95%{opacity:.09}100%{opacity:.22}}
@keyframes lit{0%,7%,10%,17%,20%,27%{opacity:.22;fill:var(--dim);transform:scale(1)}3%,13%,23%{opacity:.75;fill:var(--dim)}30%{opacity:1;fill:var(--acc);transform:scale(1.45)}33%,95%{opacity:1;fill:var(--acc);transform:scale(1.12)}100%{opacity:.22;fill:var(--dim);transform:scale(1)}}
.m{fill:var(--acc);opacity:0;animation:mo 12s linear infinite both}
@keyframes mo{0%,44%{opacity:0}48%,94%{opacity:.85}97%,100%{opacity:0}}
text{font:500 12px ${FONT};fill:var(--sub);letter-spacing:.04em}
.s1{animation:s1 12s linear infinite both}.s2{opacity:0;animation:s2 12s linear infinite both}
@keyframes s1{0%,38%{opacity:1}40%,98%{opacity:0}100%{opacity:1}}
@keyframes s2{0%,40%{opacity:0}42%,95%{opacity:1}98%,100%{opacity:0}}
.ok{fill:var(--acc)}
.blink{animation:bl 1s steps(1,end) infinite}
@keyframes bl{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}circle.b{opacity:.09}circle.l{opacity:1;fill:var(--acc)}.m{opacity:.85}.s1{opacity:0}.s2{opacity:1}}
</style>
<text class="s1" x="9" y="20">03:07. production is down<tspan class="blink">_</tspan></text>
<text class="s2" x="9" y="20"><tspan class="ok">●</tspan> 04:12. fixed, shipped, postmortem written</text>
${dots}
${morse}
</svg>`;
}

/* ───────────────────────── lamp ───────────────────────── */
function lamp(t) {
  const msg = "key egg", U = 0.2;
  const marks = []; // {a,b,dash}
  let time = 1;
  for (const w of msg.split(" ")) {
    for (const ch of w) {
      for (const s of MORSE[ch]) {
        const d = s === "." ? U : 3 * U;
        marks.push({ a: time, b: time + d, dash: s !== "." });
        time += d + U;
      }
      time += 2 * U;
      marks.at(-1).gap = 1;
    }
    time += 4 * U;
    marks.at(-1).gap = 2;
  }
  const T = time + 2.5;
  const pc = (s) => n((s / T) * 100);
  const W = 846, H = 96, cy = 48;
  let kf = `0%{opacity:.14}`;
  marks.forEach((m) => (kf += `${pc(m.a)}%{opacity:1}${pc(m.b)}%{opacity:.14}`));
  // tape
  let x = 150, tape = "", css = "";
  marks.forEach((m, i) => {
    const w = m.dash ? 22 : 8;
    tape += `<rect class="k k${i}" x="${x}" y="${cy - 4}" width="${w}" height="8" rx="4"/>`;
    css += `.k${i}{animation-name:k${i}}@keyframes k${i}{0%{opacity:0}${pc(m.b)}%{opacity:1}${pc(T - 0.6)}%{opacity:0}100%{opacity:0}}`;
    x += w + 8 + (m.gap === 1 ? 16 : m.gap === 2 ? 44 : 0);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="A signal lamp blinking a short message in Morse code while a paper tape records it">
<style>
${vars(t)}
.lamp,.glow{animation:la ${n(T)}s steps(1,end) infinite both}
.lamp{fill:var(--warm)}.glow{fill:var(--warm);filter:blur(9px)}
@keyframes la{${kf}}
.ring{fill:none;stroke:var(--line);stroke-width:1.5}
.tape{fill:var(--card);stroke:var(--line)}
.hole{fill:var(--line)}
.k{fill:var(--text);opacity:0;animation:${n(T)}s steps(1,end) infinite both}
${css}
text{font:500 11px ${FONT};fill:var(--sub);letter-spacing:.08em}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.k{opacity:1}.lamp{opacity:1}.glow{opacity:.4}}
</style>
<circle class="glow" cx="62" cy="${cy}" r="20"/>
<circle class="ring" cx="62" cy="${cy}" r="27"/>
<circle class="lamp" cx="62" cy="${cy}" r="15"/>
<rect class="tape" x="120.5" y="${cy - 22.5}" width="${W - 140}" height="45" rx="6"/>
${Array.from({ length: 34 }, (_, i) => `<circle class="hole" cx="${136 + i * 21}" cy="${cy + 16}" r="1.6"/>`).join("")}
${tape}
<text x="${W - 32}" y="${cy - 8}" text-anchor="end">RX</text>
</svg>`;
}

/* ───────────────────────── site banner ───────────────────────── */
function site(t) {
  const W = 846, H = 132;
  let seed = 13, bits = "";
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let r = 0; r < 6; r++) {
    let row = "";
    for (let c = 0; c < 42; c++) row += rnd() > 0.5 ? "1" : "0";
    bits += `<text class="bit" x="470" y="${28 + r * 17}" style="animation-delay:${n(r * 0.7)}s">${row}</text>`;
  }
  const leg = (x, d) => `<path class="leg" d="M${x} -5l${d} -5M${x} 5l${d} 5" style="animation-delay:${x % 2 ? 0 : 0.15}s"/>`;
  const bug = `<g class="bug"><g transform="translate(0,72)">${leg(-5, -2)}${leg(0, 0)}${leg(5, 2)}<circle cx="9" cy="0" r="4.5" fill="var(--text)"/><ellipse cx="0" cy="0" rx="9" ry="7.5" fill="#e5484d"/><path d="M-9 0H8" stroke="var(--text)" stroke-width="1"/><circle cx="-3" cy="-3.5" r="1.6" fill="var(--text)"/><circle cx="3" cy="-3" r="1.4" fill="var(--text)"/><circle cx="-2" cy="3.5" r="1.6" fill="var(--text)"/><circle cx="4" cy="3.2" r="1.3" fill="var(--text)"/></g></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="b4rb13.space: 03:07, production is down. Scroll down to go in. A ladybug crawls through a field of ones and zeros.">
<style>
${vars(t)}
.t{font:600 19px ${SANS};fill:var(--text)}
.d{font:400 13px ${SANS};fill:var(--sub)}
.c{font:500 12px ${FONT};fill:var(--warm)}
.g{font:500 10px ${FONT};fill:var(--acc);letter-spacing:.08em}
.bit{font:500 11px ${FONT};fill:var(--dim);letter-spacing:.14em;opacity:.3;animation:bit 5s ease-in-out infinite}
@keyframes bit{50%{opacity:.55}}
.bug{animation:bug 16s linear infinite}
@keyframes bug{0%{transform:translate(462px,0);opacity:0}4%{opacity:1}30%{transform:translate(580px,-14px)}60%{transform:translate(700px,10px)}94%{opacity:1}100%{transform:translate(826px,-6px);opacity:0}}
.leg{stroke:var(--text);stroke-width:1.2;stroke-linecap:round;fill:none;animation:leg .3s steps(2,end) infinite;transform-box:fill-box;transform-origin:center}
@keyframes leg{50%{transform:skewX(18deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.bug{transform:translate(640px,0)}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="var(--card)" stroke="var(--line)"/>
<text class="g" x="24" y="32">START HERE</text>
<text class="t" x="24" y="62">b4rb13.space</text>
<text class="c" x="24" y="86">// 03:07. production is down. scroll down to go in.</text>
<text class="d" x="24" y="108">Somewhere in the ones and zeros is the real bug.</text>
${bits}
${bug}
</svg>`;
}

/* ───────────────────────── wheels store (wide) ───────────────────────── */
function wheels(t) {
  const W = 846, H = 150, gy = 118;
  const wheel = (cx) => {
    let sp = "";
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 * Math.PI) / 180;
      sp += `<path d="M${cx} ${gy - 15}L${n(cx + Math.cos(a) * 11)} ${n(gy - 15 + Math.sin(a) * 11)}" stroke="var(--dim)" stroke-width="2" stroke-linecap="round"/>`;
    }
    return `<g class="wh"><circle cx="${cx}" cy="${gy - 15}" r="15" fill="var(--text)"/><circle cx="${cx}" cy="${gy - 15}" r="11" fill="var(--card)"/>${sp}<circle cx="${cx}" cy="${gy - 15}" r="3.2" fill="var(--warm)"/></g>`;
  };
  let road = "";
  for (let i = 0; i < 12; i++) road += `<rect x="${440 + i * 40}" y="${gy + 9}" width="18" height="2" rx="1" fill="var(--line)"/>`;
  const rover = `<g class="rv">
<path d="M585 44V30" stroke="var(--text)" stroke-width="2" stroke-linecap="round"/><circle class="ant" cx="585" cy="27" r="3.5" fill="var(--warm)"/>
<rect x="558" y="44" width="54" height="34" rx="10" fill="var(--text)"/>
<rect x="564" y="50" width="42" height="22" rx="6" fill="var(--card)"/>
<g class="eye"><rect x="573" y="55" width="6" height="12" rx="3" fill="var(--acc)"/><rect x="591" y="55" width="6" height="12" rx="3" fill="var(--acc)"/></g>
<rect x="580" y="78" width="10" height="8" fill="var(--dim)"/>
<rect x="540" y="84" width="90" height="16" rx="8" fill="var(--acc)"/>
<rect x="616" y="89" width="9" height="5" rx="2.5" fill="var(--warm)"/>
</g>`;
  const bubble = `<g><path d="M650 38h150a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H668l-12 10 3-10h-9a8 8 0 0 1-8-8V46a8 8 0 0 1 8-8z" fill="var(--card)" stroke="var(--line)"/>
<text class="b b1" x="725" y="62" text-anchor="middle">5×112, ET 40?</text><text class="b b2" x="725" y="62" text-anchor="middle">it fits. roll out.</text></g>`;
  const css = `.b{font:500 12px ${FONT};fill:var(--text)}
.wh{animation:wh 1.6s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes wh{to{transform:rotate(360deg)}}
.road{animation:road 1.2s linear infinite}
@keyframes road{to{transform:translateX(-40px)}}
.rv{animation:rv .8s ease-in-out infinite}
@keyframes rv{50%{transform:translateY(-1.5px)}}
.eye{animation:eye 4s steps(1,end) infinite;transform-box:fill-box;transform-origin:center}
@keyframes eye{0%{transform:scaleY(1)}46%{transform:scaleY(.15)}49%{transform:scaleY(1)}}
.ant{animation:ant 1.4s steps(1,end) infinite}
@keyframes ant{50%{opacity:.25}}
.b1{animation:b1 7s steps(1,end) infinite}.b2{opacity:0;animation:b2 7s steps(1,end) infinite}
@keyframes b1{0%{opacity:1}45%{opacity:0}}
@keyframes b2{0%{opacity:0}50%{opacity:1}95%{opacity:0}}`;
  if (!t) return { css, svg: `<clipPath id="c"><rect x="430" y="0" width="400" height="${H}"/></clipPath><g transform="translate(-285.6,0.7) scale(.72)"><g clip-path="url(#c)"><g class="road">${road}</g></g><rect x="430" y="${gy}" width="392" height="1.5" fill="var(--line)"/>${rover}${wheel(558)}${wheel(612)}${bubble}</g>` };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Wheels Store: a wheel shop where Rover, a robot on wheels, tells you what fits your car">
<style>
${vars(t)}
.t{font:600 19px ${SANS};fill:var(--text)}
.d{font:400 13px ${SANS};fill:var(--sub)}
.g{font:500 10px ${FONT};fill:var(--acc);letter-spacing:.08em}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<clipPath id="c"><rect x="430" y="0" width="400" height="${H}"/></clipPath>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="var(--card)" stroke="var(--line)"/>
<text class="g" x="24" y="34">AI · COMMERCE</text>
<text class="t" x="24" y="68">Wheels Store</text>
<text class="d" x="24" y="94">A wheel shop where a robot on wheels tells you</text>
<text class="d" x="24" y="112">what actually fits your car. Ask Rover.</text>
<g clip-path="url(#c)"><g class="road">${road}</g></g>
<rect x="430" y="${gy}" width="392" height="1.5" fill="var(--line)"/>
${rover}
${wheel(558)}${wheel(612)}
${bubble}
</svg>`;
}

/* ───────────────────────── cards ───────────────────────── */
const ART = {
  rover: () => wheels(null),
  astra() {
    let seed = 63, s = "";
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 26; i++)
      s += `<circle class="as-s" cx="${n(26 + rnd() * 236)}" cy="${n(22 + rnd() * 68)}" r="${n(0.7 + rnd() * 1.1)}" fill="var(--dim)" style="animation-delay:${n(rnd() * 4)}s"/>`;
    const orbit = (rx, ry, rot, dur, col, r) =>
      `<g transform="rotate(${rot} 150 56)"><ellipse cx="150" cy="56" rx="${rx}" ry="${ry}" fill="none" stroke="var(--line)" stroke-width="1.2"/><circle r="${r}" fill="var(--${col})"><animateMotion dur="${dur}s" repeatCount="indefinite" path="M${150 - rx},56a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0"/></circle></g>`;
    s += orbit(58, 19, -18, 6, "acc", 3.2) + orbit(96, 31, 10, 11, "warm", 2.6);
    s += `<circle class="as-c" cx="150" cy="56" r="9" fill="var(--text)"/><circle cx="150" cy="56" r="4" fill="var(--card)"/>`;
    s += `<rect x="272" y="24" width="3" height="64" rx="1.5" fill="var(--line)"/><rect class="as-t" x="272" y="24" width="3" height="18" rx="1.5" fill="var(--acc)"/>`;
    return {
      css: `.as-s{animation:ass 4s ease-in-out infinite}@keyframes ass{50%{opacity:.2}}
.as-t{animation:ast 9s ease-in-out infinite alternate}@keyframes ast{to{transform:translateY(46px)}}
.as-c{animation:asc 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes asc{50%{transform:scale(1.12)}}`,
      svg: s,
    };
  },
  dotquilt() {
    let s = "";
    const rows = [[0, 150], [1, 250], [2, 200]];
    rows.forEach(([r, w]) => {
      const y = 30 + r * 20;
      for (let i = 0; i * 10 < w; i++)
        s += `<circle class="dq-d" cx="${28 + i * 10}" cy="${y}" r="2.6" style="animation-delay:${n(i * 0.04 + r * 0.1)}s"/>`;
      s += `<rect class="dq-b" x="24" y="${y - 5}" width="${w}" height="10" rx="5" style="animation-delay:${n(r * 0.15)}s"/>`;
    });
    return {
      css: `.dq-d{fill:var(--dim);animation:dqd 6s linear infinite both}.dq-b{fill:var(--acc);opacity:0;animation:dqb 6s linear infinite both}
@keyframes dqd{0%,16%,32%,48%{opacity:.3}8%,24%,40%{opacity:.9}55%,92%{opacity:0}100%{opacity:.3}}
@keyframes dqb{0%,50%{opacity:0}57%,90%{opacity:.9}96%,100%{opacity:0}}`,
      svg: s,
    };
  },
  twistmate() {
    let s = "";
    const q = 16, ox = 24, oy = 20;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 8; c++)
        s += `<rect x="${ox + c * q}" y="${oy + r * q}" width="${q}" height="${q}" fill="var(--dim)" opacity="${(r + c) % 2 ? 0.28 : 0.08}"/>`;
    const hops = [[0, 3], [1, 1], [3, 2], [5, 3], [6, 1], [4, 0], [2, 1], [0, 3]];
    const kf = hops.map(([c, r], i) => {
      const p = n((i / (hops.length - 1)) * 100), tr = `transform:translate(${c * q}px,${r * q}px)`;
      const hold = i < hops.length - 1 ? `${n(p + 9)}%{${tr}}` : "";
      return `${p}%{${tr}}${hold}`;
    }).join("");
    s += `<g class="tw-n"><rect x="${ox}" y="${oy}" width="${q}" height="${q}" fill="var(--acc)" opacity=".25"/><text x="${ox + q / 2}" y="${oy + q - 2.5}" text-anchor="middle" font-size="15" fill="var(--text)">♞</text></g>`;
    s += `<g class="tw-c" style="transform-origin:206px 52px"><rect x="184" y="21" width="44" height="62" rx="6" fill="var(--card)" stroke="var(--warm)" stroke-width="1.5"/><text class="tw-a" x="206" y="59" text-anchor="middle" font-size="20" fill="var(--warm)">♠</text><text class="tw-b" x="206" y="59" text-anchor="middle" font-size="20" fill="var(--warm)">↻</text></g>`;
    return {
      css: `.tw-n{animation:twn 9s cubic-bezier(.5,0,.2,1) infinite}@keyframes twn{${kf}}
.tw-c{animation:twc 4.5s ease-in-out infinite}@keyframes twc{0%,40%{transform:scaleX(1)}45%{transform:scaleX(0)}50%,90%{transform:scaleX(1)}95%{transform:scaleX(0)}100%{transform:scaleX(1)}}
.tw-a{animation:twa 4.5s steps(1,end) infinite}.tw-b{animation:twb 4.5s steps(1,end) infinite}
@keyframes twa{0%{opacity:1}45%{opacity:0}95%{opacity:1}}@keyframes twb{0%{opacity:0}45%{opacity:1}95%{opacity:0}}`,
      svg: s,
    };
  },
  morse() {
    // binary tree growing right: up = dot, down = dash
    const X = [34, 96, 158, 226], nodes = {};
    const build = (code, depth, y, span) => {
      nodes[code] = { x: X[depth], y, code };
      if (depth === 3) return;
      build(code + ".", depth + 1, y - span, span / 2);
      build(code + "-", depth + 1, y + span, span / 2);
    };
    build("", 0, 50, 20);
    const paths = ["-.-", "...", ".--"]; // K, S, W
    const step = (code) => {
      const out = [];
      paths.forEach((p, pi) => { if (code && p.startsWith(code)) out.push(pi * 3 + code.length * 0.45); });
      return out;
    };
    let lines = "", marks = "", css = "";
    Object.values(nodes).forEach((nd, i) => {
      if (!nd.code) return;
      const par = nodes[nd.code.slice(0, -1)];
      lines += `<path d="M${par.x} ${par.y}H${(par.x + nd.x) / 2}V${nd.y}H${nd.x}" fill="none" stroke="var(--line)" stroke-width="1.2"/>`;
      const hits = step(nd.code);
      const leaf = nd.code.length === 3;
      let cls = "";
      if (hits.length) {
        cls = ` class="mt mt${i}"`;
        const kf = hits.map((h) => `${n((h / 9) * 100)}%{fill:var(--warm)}${n(((h + 1.6 - nd.code.length * 0.45 + 0.6) / 9) * 100)}%{fill:var(--dim)}`).join("");
        css += `.mt${i}{animation-name:mt${i}}@keyframes mt${i}{0%{fill:var(--dim)}${kf}}`;
      }
      marks += nd.code.endsWith(".")
        ? `<circle${cls} cx="${nd.x}" cy="${nd.y}" r="${leaf ? 2.8 : 4.2}" fill="var(--dim)"/>`
        : `<rect${cls} x="${nd.x - (leaf ? 6 : 8)}" y="${nd.y - (leaf ? 2.5 : 3)}" width="${leaf ? 12 : 16}" height="${leaf ? 5 : 6}" rx="${leaf ? 2.5 : 3}" fill="var(--dim)"/>`;
    });
    const ant = `<path d="M34 50V24M27 28l7 6 7-6" fill="none" stroke="var(--acc)" stroke-width="1.6" stroke-linecap="round"/><circle cx="34" cy="50" r="4" fill="var(--acc)"/>`;
    return { css: `.mt{animation:9s steps(1,end) infinite both}${css}`, svg: lines + marks + ant };
  },
  p3008() {
    let s = "";
    const hs = [22, 38, 14, 48, 30, 18, 42, 26, 34, 12, 44, 20, 30, 16];
    hs.forEach((h, i) => {
      s += `<rect x="${24 + i * 18}" y="${74 - h}" width="14" height="${h}" fill="var(--dim)" opacity=".22"/>`;
      if (i % 3 === 1) s += `<rect class="p-w" x="${28 + i * 18}" y="${80 - h}" width="3" height="3" fill="var(--warm)" style="animation-delay:${n(i * 0.3)}s"/>`;
    });
    s += `<rect x="24" y="76" width="252" height="1.5" fill="var(--line)"/>`;
    s += `<g class="p-car"><rect x="0" y="66" width="22" height="7" rx="2" fill="var(--acc)"/><rect x="5" y="61" width="11" height="6" rx="2" fill="var(--acc)"/><circle cx="5" cy="74" r="2.6" fill="var(--text)"/><circle cx="17" cy="74" r="2.6" fill="var(--text)"/></g>`;
    s += `<text class="p-fps" x="276" y="32" text-anchor="end" font-size="11" fill="var(--warm)" style="font-family:${FONT}">5 FPS</text>`;
    return {
      css: `.p-car{animation:pcar 6s steps(30,end) infinite}@keyframes pcar{from{transform:translateX(18px)}to{transform:translateX(262px)}}
.p-w{animation:pw 2.4s steps(1,end) infinite}@keyframes pw{50%{opacity:.15}}
.p-fps{animation:pf 1.2s steps(1,end) infinite}@keyframes pf{0%{opacity:1}70%{opacity:.35}}`,
      svg: s,
    };
  },
  gamethumb() {
    let s = "";
    [0, 1, 2].forEach((i) => {
      const x = 24 + i * 88;
      s += `<rect x="${x + 0.5}" y="24.5" width="78" height="44" rx="5" fill="none" stroke="var(--line)"/>`;
      s += `<g class="gt-sk" style="animation-delay:${i * 0.9}s">${[0, 1, 2, 3, 4, 5, 6].map((d) => [0, 1, 2].map((r) => `<circle cx="${x + 9 + d * 10}" cy="${35 + r * 11}" r="2" fill="var(--dim)"/>`).join("")).join("")}</g>`;
      s += `<g class="gt-f" style="animation-delay:${i * 0.9}s"><rect x="${x + 4}" y="28" width="70" height="36" rx="3" fill="var(--acc)" opacity=".2"/><circle cx="${x + 22}" cy="46" r="10" fill="${i === 1 ? "var(--warm)" : "var(--acc)"}"/><rect x="${x + 38}" y="37" width="30" height="7" rx="2" fill="var(--text)"/><rect x="${x + 38}" y="48" width="20" height="7" rx="2" fill="var(--warm)"/></g>`;
    });
    return {
      css: `.gt-sk{animation:gts 7s linear infinite both}.gt-f{opacity:0;animation:gtf 7s linear infinite both}
@keyframes gts{0%,12%{opacity:.35}6%{opacity:.9}18%,24%{opacity:.35}26%,88%{opacity:0}94%,100%{opacity:.35}}
@keyframes gtf{0%,24%{opacity:0;transform:translateY(3px)}29%,86%{opacity:1;transform:none}90%,100%{opacity:0}}`,
      svg: s,
    };
  },
  bulbulator() {
    let s = `<path d="M60 20h24v20c0 6 22 12 22 30a14 14 0 0 1-14 14H52a14 14 0 0 1-14-14c0-18 22-24 22-30z" fill="none" stroke="var(--acc)" stroke-width="1.6" stroke-linejoin="round"/><path d="M41 62h62" stroke="var(--acc)" stroke-width="1" opacity=".5"/>`;
    const bs = [[56, 3, 0], [70, 4.5, 0.7], [84, 2.6, 1.3], [64, 2.2, 1.9], [78, 3.4, 2.5], [90, 2, 0.4]];
    bs.forEach(([x, r, d]) => (s += `<circle class="bb" cx="${x}" cy="78" r="${r}" fill="none" stroke="var(--warm)" stroke-width="1.3" style="animation-delay:${d}s"/>`));
    const sm = [[130, 40], [150, 34], [172, 44], [196, 36], [222, 42], [248, 38]];
    sm.forEach(([x, y], i) => (s += `<circle class="bs" cx="${x}" cy="${y}" r="${6 + (i % 3) * 3}" fill="var(--dim)" style="animation-delay:${n(i * 0.5)}s"/>`));
    return {
      css: `.bb{opacity:0;animation:bb 3s ease-in infinite both}@keyframes bb{0%{opacity:0;transform:translateY(0)}15%{opacity:1}80%{opacity:.8}100%{opacity:0;transform:translateY(-34px)}}
.bs{opacity:0;animation:bs 6s ease-out infinite both;transform-box:fill-box;transform-origin:center}@keyframes bs{0%{opacity:0;transform:scale(.4)}25%{opacity:.3}100%{opacity:0;transform:scale(1.9) translateX(14px)}}`,
      svg: s,
    };
  },
};

const CARDS = [
  { id: "dotquilt", art: "dotquilt", title: "Dotquilt", tag: "open source", lines: ["Skeleton loaders that hold the shape of", "your content, then become it."] },
  { id: "twistmate", art: "twistmate", title: "Twistmate", tag: "play it", lines: ["Chess, but a deck of cards decides", "what your turn is allowed to be."] },
  { id: "morse-tree", art: "morse", title: "Morse Tree", tag: "play it", lines: ["Learn Morse on a circuit-board tree.", "Telegraph a friend over a live wire."] },
  { id: "project-3008", art: "p3008", title: "Project 3008", tag: "do not play it", lines: ["The game everyone is waiting for, on PC,", "today. Runs at a cinematic 5 FPS."] },
  { id: "gamethumb", art: "gamethumb", title: "GameThumb", tag: "ai", lines: ["YouTube thumbnails from an AI that", "actually knows the game's skins and maps."] },
  { id: "bulbulator", art: "bulbulator", title: "Bulbulator", tag: "3d toy", lines: ["A glass playground you control with", "your microphone. Friends can join."] },
  { id: "wheels-store", art: "rover", title: "Wheels Store", tag: "ai shop", lines: ["A wheel shop where a robot on wheels", "tells you what actually fits your car."] },
  { id: "astra", art: "astra", title: "Astra, scrolled", tag: "3d · fan-made", lines: ["The GPT-6.3 Astra launch film, rebuilt as a", "3D scene you scroll and orbit through."] },
];

function card(c, t) {
  const W = 416, H = 196, a = ART[c.art]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${c.title}: ${c.lines.join(" ")}">
<style>
${vars(t)}
.t{font:600 19px ${SANS};fill:var(--text)}
.d{font:400 13px ${SANS};fill:var(--sub)}
.g{font:500 10px ${FONT};fill:var(--acc);letter-spacing:.08em;text-transform:uppercase}
${a.css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="var(--card)" stroke="var(--line)"/>
<g transform="translate(0,2)">${a.svg}</g>
<text class="g" x="${W - 22}" y="30" text-anchor="end">${c.tag}</text>
<text class="t" x="24" y="128">${c.title}</text>
<text class="d" x="24" y="152">${c.lines[0]}</text>
<text class="d" x="24" y="170">${c.lines[1]}</text>
</svg>`;
}

for (const [name, t] of Object.entries(THEMES)) {
  writeFileSync(join(OUT, `header-${name}.svg`), header(t));
  writeFileSync(join(OUT, `lamp-${name}.svg`), lamp(t));
  writeFileSync(join(OUT, `site-${name}.svg`), site(t));
  for (const c of CARDS) writeFileSync(join(OUT, `card-${c.id}-${name}.svg`), card(c, t));
}
console.log("built", Object.keys(THEMES).length * (3 + CARDS.length), "svgs →", OUT);
