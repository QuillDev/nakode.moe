const backgrounds = ["sky", "blue", "sunrise", "city", "rail", "cabin", "diner"];
const props = ["plate", "moon", "time", "soda", "cat", "train", "stack", "mug", "banks"];
const frame = $(".world"),
  set = $(".set"),
  front = $(".front"),
  foreground = front.getContext("2d", { willReadFrequently: true }),
  backdrop = set.getContext("2d", { willReadFrequently: true }),
  hero = $(".hero"),
  portrait = hero.getContext("2d"),
  emote = $(".reaction"),
  balloon = emote.getContext("2d", { willReadFrequently: true });
const art = {},
  hotspots = all(".hot");
const { sin, cos, PI, round, min, max, floor } = Math,
  clamp = (x, low = 0, high = 1) => min(high, max(low, x)),
  wrap = (x, w) => ((x % w) + w) % w;
let ctx = backdrop,
  W,
  H = 282,
  t = 0,
  departure = 0,
  arrival = -10,
  previous = 0,
  px = 0,
  aim = 0,
  aimY = 0,
  idle = 0,
  ready = false,
  focusSpot = "";
const stars = Array.from({ length: 61 }, (_, n) => [
  wrap(n * 43.107, 1),
  wrap(n * 13.617, 1) * 128,
  1 + (n % 4),
  n * 32,
]);
const textures = new Map();
let density = 2;
function dot(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}
// Perform the pixel enlargement once. Sub-pixel motion samples the enlarged
// texture, not the tiny originals, so distant lights do not blink in and out.
function stamp(img, x, y, w = art[img].width, h = (w * art[img].height) / art[img].width) {
  const id = `${img}:${w}`;
  let layer = textures.get(id);
  if (!layer) {
    layer = document.createElement("canvas");
    layer.width = round(w * density);
    layer.height = round(h * density);
    const p = layer.getContext("2d", { willReadFrequently: true });
    p.imageSmoothingEnabled = layer.width < art[img].width;
    p.drawImage(art[img], 0, 0, layer.width, layer.height);
    textures.set(id, layer);
  }
  ctx.drawImage(layer, x, y, w, h);
}
function repeat(img, x, y, w, h) {
  x = wrap(x, w) - w;
  for (; x < W; x += w) stamp(img, x, y, w + 0.21, h);
}
function place(which, x, y, w, h) {
  const el = $("." + which);
  const style = `left:${(100 * (x + w / 2)) / W}%;top:${(100 * (y + h / 2)) / H}%;width:${(100 * w) / W}%;height:${(100 * h) / H}%`;
  if (el.dataset.placed !== style) {
    el.dataset.placed = style;
    el.style.cssText = style;
  }
  if (focusSpot === which) ctx.filter = "brightness(1.17)";
}
hotspots.forEach((b, i) => {
  let spot = b.classList[1];
  b.innerHTML = `<i class="ping" style="--delay:${i * 2 + 1}s"></i>`;
  b.onpointerenter = () => (focusSpot = spot);
  b.onpointerleave = () => (focusSpot = "");
});
const motes = Array.from({ length: 23 }, (_, i) => [
  wrap(i * 0.4987 + i * i * 0.714, 1),
  wrap(i * 37, 298),
  (i % 4) + 1,
]);
function breeze(front) {
  for (const [a, b, d] of motes) {
    if ((d === 4) !== front) continue;
    const x = wrap(a * W - t * (5 + d * 4.3) + sin(b + t * 0.47) * 9, W + 18) - 9,
      y = wrap(b + (4 + d * 2.3) * t + sin(a + t * 0.94) * 4, 298) - 10;
    ctx.globalAlpha =
      (front ? 0.74 * ramp(0.14, 0.29, Math.abs(x / W - 0.5)) : 0.81) *
      ramp(-1, 22, y) *
      (1 - ramp(221, 260, y));
    const k = sin(t * (1 + d * 0.37) + b);
    if (d > 2) {
      const w = (1 + Math.abs(k) * 2.2) * (front ? 1.34 : 1),
        x0 = x + sin(t * 1.5 + b) * 4;
      dot(x0, y, w, 1.4, "#ff8ba1");
      dot(x0 + (k < 0 ? -1 : 1), y - 1, w * 0.83, 1.5, "#ffd2d9");
      dot(x0 + w * 0.25, y - 1.7, 1, 1, "#fff2db");
      continue;
    }
    dot(x, y, d * 0.56 + 0.72, 1 + Math.abs(k) * d * 0.24, scene === "blue" ? "#a2d1ffcf" : "#ffbee0e6");
    if (d > 1) dot(x + (k < 0 ? d * 0.6 : 0), y - 1, 2, 1, scene === "blue" ? "#fff4dc" : "#fff3eb");
  }
  ctx.globalAlpha = 1;
}
let light = 0,
  temperature = 0;
function moon(x, y, diameter) {
  if (items.includes("wish")) {
    ctx.beginPath();
    ctx.fillStyle = "#fff4b21b";
    ctx.arc(x, y, diameter / 2 + 5 + sin(t * 1.8) * 2, 0, PI * 2);
    ctx.fill();
  }
  stamp("moon", x - diameter / 2, y - diameter / 2, diameter, diameter);
}
function landscape() {
  ctx = backdrop;
  foreground.clearRect(0, 0, W, H);
  const small = W < 407,
    stretch = max(400, W + 10),
    dx = px * 2.8,
    offset = (W - stretch) / 2 + dx;
  if (scene === "carriage") {
    repeat("city", -t * 32, 111, 444, 90);
    stamp("cabin", offset, 0, stretch, H);
    moon(W * (small ? 0.91 : 0.764) + dx, 73, small ? min(30, W * 0.108) : 36);
    for (let k = 0; k < 2; k++) dot(wrap(k * 155 + t * 280, W + 800) - 20, 0, 17, 195, "#e9c69117");
    return;
  }
  if (scene === "cafe") {
    stamp("diner", offset, 0, stretch, H);
    ctx = foreground;
    const mug = W - (small ? 45 : 94);
    stamp("stack", small ? 3 : 30, small ? 222 : 201, small ? min(68, W * 0.25) : 112);
    stamp("mug", mug, small ? 228 : 221, small ? 40 : 59);
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 14; i++) {
        let u = wrap(i + t * 9 + k * 5, 22);
        ctx.globalAlpha = 0.66 - u * 0.027;
        dot(
          mug + (small ? 12 : 17) + k * 6 + sin(u * 0.38 + t * 2) * 2,
          (small ? 236 : 229) - u * 1.5,
          1.6,
          2,
          "#fffce0",
        );
      }
    ctx.globalAlpha = 1;
    return;
  }
  stamp("sky", offset, 0, stretch, H);
  if (light > 0) {
    ctx.globalAlpha = light;
    stamp("blue", offset, 0, stretch, H);
    ctx.globalAlpha = 1;
  }
  if (temperature > 0) {
    ctx.globalAlpha = temperature;
    stamp("sunrise", offset, 0, stretch, H);
    ctx.globalAlpha = 1;
  }
  for (const [a, b, d, k] of stars) {
    const x = W * a + dx,
      y = b + 9,
      phase = sin(k + t * d * 0.46);
    ctx.globalAlpha = 0.08 + 0.92 * ramp(-0.36, 0.88, phase);
    dot(x, y, 1, 1, "#fffad9");
    if (d > 1) {
      ctx.globalAlpha = ramp(0.55, 1, phase);
      dot(x - 1, y, 3, 1, "#ffefe6");
      dot(x, y - 1, 1, 3, "#ffefe6");
      ctx.globalAlpha = ramp(0.8, 1, phase);
      dot(x, y - 2, 1, 5, "#fff2bf");
    }
    ctx.globalAlpha = 1;
  }
  let flash = wrap(t + 8, 12);
  if (flash < 1.2) {
    for (let i = 0; i < 23; i++) {
      let z = flash - i * 0.007;
      ctx.globalAlpha = clamp(1 - i / 23) * ramp(0, 0.16, flash) * (1 - ramp(0.8, 1.2, flash));
      dot(W * 0.81 - z * 155, 14 + z * 61, 2, 1, "#fffdca");
    }
    ctx.globalAlpha = 1;
  }
  if (light > 0) {
    const points = [
        [0, 4],
        [3, 0],
        [8, 0],
        [12, 4],
        [16, 0],
        [21, 0],
        [24, 4],
        [24, 9],
        [12, 20],
        [0, 9],
        [0, 4],
      ],
      x0 = small ? W * 0.33 : W * 0.238,
      y0 = small ? 41 : 53;
    const seen = items.includes("wish") || current === "song" || current === "listen";
    ctx.globalAlpha = light * (seen ? 0.88 : 0.28);
    points.forEach(([x, y], i) => {
      let [a, b] = points[(i + 1) % points.length];
      if (seen)
        for (let j = 0; j < 12; j++)
          dot(x0 + x + ((a - x) * j) / 12, y0 + y + ((b - y) * j) / 12, 1, 1, "#f89cce8a");
      dot(x0 + x, y0 + y, 1.4 + sin(t * 1.3 + i) * 0.46, 2, "#ffdec6");
    });
    ctx.globalAlpha = 1;
  }
  const r = small ? min(32, W * 0.13) : 44,
    mx = W * (small ? 0.89 : 0.764),
    my = small ? 33 : 50 - light * 4 - temperature * 5;
  place("moon", mx - r / 2, my - r / 2, r, r);
  moon(mx + dx, my, r);
  ctx.filter = "none";
  ctx.globalAlpha = mix(0.16, 0.09, light);
  repeat("banks", t * 2.7 + dx, 31, 558, 91);
  repeat("banks", 180 + t * 4.8 + dx, 69, 427, 65);
  ctx.globalAlpha = 1;
  for (let n = 0; n < 63; n++) {
    let x = wrap(dx + n * 77.534, W),
      y = 163 + wrap(n * 16.67, 43);
    ctx.globalAlpha = ramp(0.22, 0.84, sin(n * 34 + t * 0.63));
    dot(x, y, 1 + (n % 3), 2, n % 2 ? "#ffda92" : "#ff8cb8");
    ctx.globalAlpha = 1;
  }
  // An empty service on the elevated line across town.
  const road = ((t * 22) % (W + 285)) - 240;
  dot(0, 208, W, 2, "#321f35");
  dot(0, 210, W, 1, "#c9728e");
  for (let i = 0; i < 9; i++) {
    let x = road + i * 24;
    dot(x, 199, 23, 9, "#642540");
    dot(x, 199, 23, 1, "#ff9da9");
    for (let j = 0; j < 5; j++) dot(x + 2 + j * 4, 201, 3, 3, j % 3 ? "#ffdb99" : "#f28396");
    dot(x, 206, 23, 1, "#c05888");
  }
  dot(road + 212, 204, 3, 2, "#fff9c4");
  train();
  stamp("rail", offset, 170, stretch, 112);
  breeze(false);
  if (!small && W >= 510) {
    stamp("plate", W * 0.199, 0, 66);
    ctx.globalAlpha = ramp(0.1, 1, sin(t * 1.7));
    dot(W * 0.199 + 54, 42, 3, 3, "#fff0ca");
    ctx.globalAlpha = 1;
  }
  ctx = foreground;
  const clockSize = small ? min(34, W * 0.126) : 49,
    clockX = round((small ? 0.116 : 0.115) * W - clockSize / 2);
  place("clock", clockX, 2, clockSize, clockSize * 1.25);
  stamp("time", clockX, 0, clockSize);
  ctx.filter = "none";
  let sx,
    sw = small ? min(42, W * 0.154) : 60,
    sh = (sw * 99) / 58,
    sy = 264 - sh;
  // Park the soda machine on the right, just inside the pillar.
  sx = small ? W - sw - 5 : W - sw - W * 0.068;
  place("soda", sx, sy, sw, sh);
  stamp("soda", sx, sy, sw);
  ctx.filter = "none";
  if (playing) {
    for (let j = 0; j < 5; j++)
      dot(
        sx + ((11 + j * 6) * sw) / 58,
        sy + sh * 0.1,
        2,
        1 + floor((1 + sin(beat * 2 + j)) * 1.3),
        "#fff9d5",
      );
  }
  ctx.globalAlpha = ramp(-0.59, 0.78, sin(t * 2.1));
  if (!items.includes("ticket")) dot(sx + sw * 0.67, sy + sh * 0.686, sw * 0.09, 1.7, "#fffeae");
  ctx.globalAlpha = 1;
  let stripe = wrap(t * 7, 103);
  ctx.globalAlpha = ramp(0, 5, stripe) * (1 - ramp(30, 36, stripe));
  if (stripe < 36) dot(sx + sw * 0.14, sy + sh * 0.18 + (stripe * sw) / 58, sw * 0.65, 2, "#f9ffdf6b");
  ctx.globalAlpha = 1;
  // Platform bench, sleeping stationmaster and a dissolving snore.
  const catW = small ? min(51, W * 0.18) : 78,
    catX = small ? 2 : W * 0.148 - catW * 0.42,
    catY = 218 - catW * 0.49;
  let bench = small ? 0 : catX - 28,
    bw = small ? catW + 8 : catW + 57;
  for (let d of [6, bw - 13]) {
    dot(bench + d, 224, 7, 46, "#1d111d");
    dot(bench + d, 230, 2, 36, "#653246");
  }
  dot(bench, 216, bw, 12, "#24121e");
  dot(bench + 1, 216, bw - 2, 3, "#e28f8f");
  dot(bench + 3, 219, bw - 5, 4, "#7d455e");
  place("cat", catX, catY, catW, catW * 0.56);
  let chest = sin(t * 1.73) * 0.58;
  stamp("cat", catX, catY - chest, catW, (catW * 58) / 104 + chest);
  ctx.filter = "none";
  for (let k = 0; k < 2; k++) {
    let z = wrap(t * 0.34 + k * 0.5, 1);
    ctx.globalAlpha = min(0.74, (1 - z) * 2.6, z * 4);
    let x = catX + catW * 0.24 + sin(z * 5) * 4 + z * 9,
      y = catY + 3 - z * 23;
    for (let j = 0; j < 5; j++) dot(x + (4 - j), y + j, 1, 1, "#fff7ce");
    dot(x, y, 5, 1, "#fff7ce");
    dot(x, y + 4, 5, 1, "#fff7ce");
  }
  ctx.globalAlpha = 1;
  breeze(true);
}
function feel(which) {
  if (reduced.matches) return;
  let patterns = {
    heart: ["01100110", "12211221", "13222221", "12222221", "01222210", "00122100", "00011000"],
    surprise: ["0110", "1221", "1221", "1221", "1221", "0110", "0000", "0110", "1221", "0110"],
    sweat: [
      "0001000",
      "0012100",
      "0012100",
      "0123210",
      "0123210",
      "1223321",
      "1222221",
      "0122210",
      "0011100",
    ],
    note: [
      "000011111",
      "000012221",
      "000012111",
      "000012100",
      "000012100",
      "011112100",
      "122222100",
      "122221000",
      "011110000",
    ],
    daze: [
      "0111110",
      "1222221",
      "1100121",
      "0001210",
      "0012100",
      "0011100",
      "0000000",
      "0011100",
      "0012100",
      "0011100",
    ],
    zzz: ["01111110", "01222210", "01112110", "00012100", "00121000", "01222210", "01111110"],
  };
  let rows = patterns[which];
  if (!rows) return;
  balloon.clearRect(0, 0, 30, 30);
  rows.forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (+v) {
        balloon.fillStyle = [
          "",
          "#291735",
          which === "heart" ? "#ff72ab" : which === "sweat" ? "#81eeff" : "#fff4a6",
          "#fff",
        ][v];
        balloon.fillRect(x * 3, y * 3, 3, 3);
      }
    }),
  );
  emote.getAnimations().forEach((a) => a.cancel());
  emote.animate(
    [
      { opacity: 0, transform: "translateY(10px) scale(.71)" },
      { opacity: 1, transform: "translateY(-1px) scale(1.02)", offset: 0.18 },
      { opacity: 0.95, transform: "translateY(-5px) scale(.97)", offset: 0.64 },
      { opacity: 0, transform: "translateY(-20px) scale(.89)" },
    ],
    { duration: 1730, easing: "ease-out" },
  );
}

const mix = (a, b, u) => a + (b - a) * u,
  smooth = (x) => {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  },
  ramp = (a, b, v) => smooth((v - a) / (b - a));
let pose = "home",
  petted = false,
  lastWind = -1;
hero.width = 400;
hero.height = 512;
function changePose(next) {
  pose = next;
  petted = false;
}
function expression() {
  if (reduced.matches) return pose;
  if (petted && idle < 1.24) return "grin";
  if (idle >= 17.5) return "sleep";
  if (idle >= 17.25) return "blink";
  if (!petted && idle < 2.6) return pose;
  if (idle > 10 && idle < 11.5) return "think";
  if (wrap(idle - 3.4, 4.1) < 0.14) return "blink";
  return "home";
}
function rigTime() {
  const wanted = expression();
  const cel = art[wanted] ? wanted : "home";
  // The passing breeze only moves the ponytail. Its 8 by 4 sheet is shared by the awake poses.
  const wind = reduced.matches || !art.breeze || cel === "sleep" ? -1 : floor(wrap(t - 1, 8) * 24);
  const gust = wind < 32 ? wind : -1;
  if (hero.dataset.cel !== cel || gust !== lastWind) {
    portrait.clearRect(0, 0, hero.width, hero.height);
    portrait.drawImage(art[cel], 0, 0);
    if (gust >= 0) {
      const width = art.breeze.width / 8;
      portrait.clearRect(0, 0, width, hero.height);
      portrait.drawImage(
        art.breeze,
        (gust % 8) * width,
        floor(gust / 8) * hero.height,
        width,
        hero.height,
        0,
        0,
        width,
        hero.height,
      );
    }
    hero.dataset.cel = cel;
    lastWind = gust;
  }
  // Move in whole sprite pixels so the ink stays on the same grid as she breathes.
  const sway = round(sin(t * 1.23) * 1.2 + px * 2),
    breath = sin(1.89 * t + 0.34) * 1.5,
    nod = cel === "grin" || cel === "laugh" ? sin(PI * clamp(idle / 0.64)) : 0,
    rise = round(breath + nod * 6);
  hero.style.transform = reduced.matches
    ? "translateX(-50%)"
    : `translate(${-50 + (sway * 100) / hero.width}%,${(rise * 100) / hero.height}%)`;
}
function frameActor() {
  const h = min(H * 1.21, max(H * 1.018, W * 1.18), W * 1.235);
  hero.style.height = (h / H) * 100 + "%";
  hero.style.left = W < 407 ? "47%" : "48%";
  hero.style.top = max(0, 101.8 - (h / H) * 100) + "%";
  hero.style.bottom = "auto";
  emote.style.left = min(81, 48 + ((h * 0.34) / W) * 100) + "%";
  emote.style.top = W < 407 ? "24%" : "13%";
}

let trainState = "opening",
  rollFrom = 0;
function syncTrain() {
  const wait = ["secret", "where", "sun"].includes(current);
  if (wait && trainState !== "braking") {
    trainState = "braking";
    arrival = reduced.matches ? -8 : t;
  } else if (!wait && trainState === "braking") {
    rollFrom = position();
    departure = t;
    trainState = "leaving";
  }
}
function position() {
  const stop = (W - 486) * 0.5;
  if (trainState === "braking") {
    const v = clamp((t - arrival) / 3.65);
    return mix(W + 16, stop, 1 - (1 - v) ** 2.48);
  }
  const elapsed = max(t - departure, 0);
  if (trainState === "leaving") return rollFrom - 34 * elapsed * elapsed;
  return -56 - elapsed * 120 - elapsed * elapsed * 14;
}
function train() {
  const x = position(),
    n = trainState === "opening" ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const a = x + i * 484;
    if (a >= W || a < -486) continue;
    stamp("train", a, 187, 486);
  }
  const tail = x + n * 484 - 4;
  if (tail > 0 && tail < W + 15) {
    dot(tail, 230, 4, 3, "#ff6476");
    dot(tail - 3, 228, 9, 7, "#ff36352e");
  }
  if (x < W && x + 484 * n > 0) {
    const lo = max(0, x),
      hi = min(W, x + 484 * n);
    ctx.globalAlpha = 0.44;
    for (let i = 0; i < 5; i++) dot(lo, 249 + i * 1.4, hi - lo, 1, "#fcb6942c");
    ctx.globalAlpha = 1;
  }
}
// Dissolve the two planes separately. The character, weather and controls
// stay live, including if a tap reverses a scene change half-way through.
let skyStart = 0,
  skyOld = 0,
  dawnOld = 0;
function lightTime() {
  const q = reduced.matches ? 1 : ramp(0, 1.65, t - skyStart);
  light = mix(skyOld, Number(scene === "blue" || scene === "carriage"), q);
  temperature = mix(dawnOld, Number(scene === "dawn" || scene === "cafe"), q);
}
function holdScenery(from) {
  skyStart = t;
  skyOld = light;
  dawnOld = temperature;
  if (!["cafe", "carriage"].includes(scene) && !["cafe", "carriage"].includes(from)) return;
  const duration = 840;
  for (const base of [set, front]) {
    const held = document.createElement("canvas");
    held.width = base.width;
    held.height = base.height;
    held.className = "held";
    const a = held.getContext("2d", { willReadFrequently: true });
    a.drawImage(base, 0, 0);
    const last = base.nextElementSibling;
    if (last?.classList.contains("held")) {
      a.globalAlpha = Number(getComputedStyle(last).opacity);
      a.drawImage(last, 0, 0, held.width, held.height);
      last.remove();
    }
    if (base === front)
      base.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "ease-in-out" });
    base.after(held);
    const dissolve = held.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration,
      easing: "cubic-bezier(.34,0,.24,1)",
      fill: "both",
    });
    dissolve.onfinish = () => held.remove();
  }
}
function paint() {
  if (!ready) return;
  lightTime();
  landscape();
  rigTime();
}
let priorBounds;
function size() {
  const width = max(1, frame.clientWidth),
    height = max(1, frame.clientHeight);
  if (priorBounds === width + ":" + height) return;
  priorBounds = width + ":" + height;
  W = round((width * H) / height);
  density = clamp(height / H, 1.35, 2);
  textures.clear();
  for (const c of [set, front]) {
    c.width = round(W * density);
    c.height = round(H * density);
    c.getContext("2d", { willReadFrequently: true }).setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
  }
  frameActor();
  paint();
}
let request = 0;
function animate(now) {
  if (reduced.matches || document.hidden) return;
  const dt = previous ? clamp((now - previous) * 0.001, 0, 0.066) : 0;
  previous = now;
  t += dt;
  idle += dt;
  px = mix(px, aim, 1 - Math.exp(-dt * 4.3));
  if (idle >= 18 && idle - dt < 18) feel("zzz");
  paint();
  request = requestAnimationFrame(animate);
}
function startClock() {
  cancelAnimationFrame(request);
  previous = 0;
  if (!reduced.matches && !document.hidden) request = requestAnimationFrame(animate);
  else paint();
}
frame.onpointermove = (e) => {
  if (e.pointerType === "mouse") {
    const r = frame.getBoundingClientRect();
    aim = (e.clientX - r.left) / r.width - 0.5;
    aimY = (e.clientY - r.top) / r.height - 0.5;
  }
};
frame.onpointerleave = () => {
  aim = aimY = 0;
};
async function loadImage(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
async function loadPose(name) {
  art[name] = await loadImage(`art/${name}.webp`);
  if (reduced.matches && pose === name) paint();
}
async function loadScene() {
  // The story needs just the first pose. Let the rest arrive while the reader plays.
  await Promise.all([
    loadPose("home"),
    ...[...backgrounds, ...props].map(async (name) => {
      const extension = backgrounds.includes(name) ? "webp" : "png";
      art[name] = await loadImage(`art/${name}.${extension}`);
    }),
  ]);
}
function startScene() {
  ready = true;
  size();
  new ResizeObserver(size).observe(frame);
  reset();
  set.dataset.ready = "yes";
  startClock();
  document.addEventListener("visibilitychange", startClock);
  reduced.onchange = () => {
    if (reduced.matches) {
      petted = false;
      reveal();
      for (let a of frame.getAnimations({ subtree: true })) a.cancel();
      for (let old of all(".held")) old.remove();
      arrival = -10;
      departure = -12;
    }
    startClock();
  };
}
async function loadArt() {
  const boot = $(".boot"),
    game = $("main"),
    jingle = $("audio");
  let animation, powerOn;
  let skipped = false;
  function skip() {
    skipped = true;
    jingle?.pause();
    powerOn?.();
    powerOn = null;
    animation?.finish();
  }
  function press() {
    if (!powerOn) return skip();
    jingle.play().catch(() => {});
    powerOn();
    powerOn = null;
  }
  function key(event) {
    event.stopPropagation();
    if (event.metaKey || event.altKey || event.ctrlKey) return;
    if (["Escape", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (event.repeat) return;
      if (event.key === "Escape") skip();
      else press();
    }
  }
  async function startup() {
    if (reduced.matches) return;
    animation = $(".tube").getAnimations()[0];
    const intro = animation?.finished.catch(() => {});
    if (!jingle || !animation) return intro;
    // Play alongside the CRT. Only a browser gesture requirement should pause startup.
    try {
      await Promise.race([jingle.play(), intro]);
      return intro;
    } catch (error) {
      if (error.name !== "NotAllowedError" || skipped || reduced.matches || !$(".power")) return intro;
    }
    boot.classList.add("waiting");
    boot.setAttribute("aria-label", "Power on nakOS with sound");
    await new Promise((resolve) => (powerOn = resolve));
    boot.classList.remove("waiting");
    boot.setAttribute("aria-label", "Skip nakOS startup");
    if (skipped || reduced.matches) return;
    animation = $(".tube").getAnimations()[0];
    await animation?.finished.catch(() => {});
  }
  game.inert = true;
  boot.onclick = press;
  document.addEventListener("keydown", key, true);
  reduced.addEventListener("change", skip);
  try {
    await Promise.all([loadScene(), startup()]);
    startScene();
    if (!skipped && !reduced.matches) {
      boot.classList.add("leaving");
      animation = boot.getAnimations()[0];
      await animation?.finished.catch(() => {});
    }
  } finally {
    reduced.removeEventListener("change", skip);
    document.removeEventListener("keydown", key, true);
    if (!ready) skip();
    else if (jingle?.currentTime === 0) jingle.pause();
    boot.remove();
    game.inert = false;
  }
  const expressions = ["soft", "think", "awe", "smug", "grin", "laugh", "blink", "sleep"];
  await Promise.allSettled(expressions.map(loadPose));
  function loadBreeze() {
    if (reduced.matches) return;
    reduced.removeEventListener("change", loadBreeze);
    loadPose("breeze").catch(() => {});
  }
  reduced.addEventListener("change", loadBreeze);
  loadBreeze();
}
