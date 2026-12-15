// paint.js — every Twin Tales scene, painted procedurally on canvas.
// paintScene(ctx, levelId, changed, t): `changed` holds the difference ids
// that make the twin panel differ; t is seconds, for gentle animation.

const TAU = Math.PI * 2;

function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3, cap = "round") {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = cap; ctx.stroke();
}
function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function cloud(ctx, x, y, s, fill = "rgba(255,255,255,.92)") {
  ell(ctx, x, y, 34 * s, 15 * s, fill);
  ell(ctx, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ell(ctx, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ell(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
}
function gull(ctx, x, y, s, flap, colour = "#ffffff") {
  ctx.strokeStyle = colour; ctx.lineWidth = 3.2 * s; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y + flap * s);
  ctx.quadraticCurveTo(x - 6 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 7 * s, x + 15 * s, y + flap * s);
  ctx.stroke();
  ell(ctx, x, y + 2 * s, 6 * s, 3.4 * s, colour);
}
function cat(ctx, x, y, s, body, opts = {}) {
  const dark = opts.dark ?? "rgba(0,0,0,.18)";
  // tail curling round the front
  ctx.strokeStyle = body; ctx.lineWidth = 7 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 14 * s, y + 16 * s);
  ctx.quadraticCurveTo(x + 30 * s, y + 22 * s, x + 26 * s, y + 2 * s); ctx.stroke();
  ell(ctx, x, y + 12 * s, 17 * s, 15 * s, body);            // body
  circ(ctx, x - 2 * s, y - 8 * s, 13 * s, body);             // head
  poly(ctx, [[x - 13 * s, y - 16 * s], [x - 11 * s, y - 27 * s], [x - 3 * s, y - 19 * s]], body);
  poly(ctx, [[x + 3 * s, y - 19 * s], [x + 10 * s, y - 27 * s], [x + 11 * s, y - 15 * s]], body);
  poly(ctx, [[x - 10.5 * s, y - 18 * s], [x - 9.5 * s, y - 23.5 * s], [x - 5.5 * s, y - 18.5 * s]], "#f6b8c1");
  poly(ctx, [[x + 5.5 * s, y - 18.5 * s], [x + 9 * s, y - 23.5 * s], [x + 9.5 * s, y - 17 * s]], "#f6b8c1");
  if (opts.stripes) {
    ctx.strokeStyle = dark; ctx.lineWidth = 3 * s;
    for (const dx of [-9, -2, 5]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y + 2 * s); ctx.lineTo(x + (dx + 2) * s, y + 12 * s); ctx.stroke(); }
  }
  circ(ctx, x - 7 * s, y - 9 * s, 1.9 * s, "#22303c");       // eyes
  circ(ctx, x + 4 * s, y - 9 * s, 1.9 * s, "#22303c");
  poly(ctx, [[x - 3.4 * s, y - 4.6 * s], [x - 0.6 * s, y - 4.6 * s], [x - 2 * s, y - 2.2 * s]], "#e56b8a");
  ell(ctx, x - 10 * s, y + 25 * s, 8 * s, 4 * s, body);      // paws
  ell(ctx, x + 8 * s, y + 25 * s, 8 * s, 4 * s, body);
  if (opts.scarf) {
    rr(ctx, x - 13 * s, y + 1 * s, 24 * s, 7 * s, 3.5 * s, opts.scarf);
    rr(ctx, x + 4 * s, y + 6 * s, 7 * s, 15 * s, 3 * s, opts.scarf);
    line(ctx, x + 5 * s, y + 19 * s, x + 10 * s, y + 19 * s, "#fff3d6", 2.4 * s);
  }
}
function pine(ctx, x, y, s, colour = "#2e6b4f", snow = false) {
  rr(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 2 * s, "#6b4a2f");
  const tiers = [[46, 0], [38, -34], [29, -64], [19, -90]];
  for (const [w, dy] of tiers) {
    poly(ctx, [[x - w * s, y + dy * s], [x + w * s, y + dy * s], [x, y + (dy - 42) * s]], colour);
    if (snow) poly(ctx, [[x - w * 0.55 * s, y + (dy - 20) * s], [x + w * 0.55 * s, y + (dy - 20) * s], [x, y + (dy - 42) * s]], "rgba(255,255,255,.85)");
  }
}
function roundTree(ctx, x, y, s, greens = ["#4d9b57", "#3c8547", "#5cab63"]) {
  rr(ctx, x - 5 * s, y - 42 * s, 10 * s, 44 * s, 4 * s, "#7a5230");
  circ(ctx, x, y - 72 * s, 36 * s, greens[0]);
  circ(ctx, x - 30 * s, y - 52 * s, 26 * s, greens[1]);
  circ(ctx, x + 30 * s, y - 54 * s, 27 * s, greens[2]);
  circ(ctx, x - 8 * s, y - 88 * s, 24 * s, greens[2]);
}
function person(ctx, x, y, s, shirt, skin = "#f2c49b", hair = "#4a3220") {
  rr(ctx, x - 9 * s, y - 34 * s, 18 * s, 30 * s, 7 * s, shirt);          // torso
  line(ctx, x - 9 * s, y - 28 * s, x - 16 * s, y - 8 * s, shirt, 6 * s);  // arms
  line(ctx, x + 9 * s, y - 28 * s, x + 16 * s, y - 8 * s, shirt, 6 * s);
  line(ctx, x - 5 * s, y - 5 * s, x - 6 * s, y + 16 * s, "#3c4a5a", 7 * s); // legs
  line(ctx, x + 5 * s, y - 5 * s, x + 7 * s, y + 16 * s, "#3c4a5a", 7 * s);
  circ(ctx, x, y - 44 * s, 10 * s, skin);
  ctx.beginPath(); ctx.arc(x, y - 47 * s, 10 * s, Math.PI, TAU); ctx.fillStyle = hair; ctx.fill();
}
function flowerCluster(ctx, x, y, s, colours) {
  const spots = [[-16, 2], [0, -6], [16, 2], [-8, 8], [9, 9], [0, 4]];
  spots.forEach(([dx, dy], i) => {
    const fx = x + dx * s, fy = y + dy * s;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU;
      circ(ctx, fx + Math.cos(a) * 4.4 * s, fy + Math.sin(a) * 4.4 * s, 3.6 * s, colours[i % colours.length]);
    }
    circ(ctx, fx, fy, 2.6 * s, "#ffd94d");
  });
}
function litWindow(ctx, x, y, w, h, lit, frame = "#5a4632") {
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 3, frame);
  rr(ctx, x, y, w, h, 2, lit ? "#ffd94d" : "#33424f");
  if (lit) { const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w);
    g.addColorStop(0, "rgba(255,217,77,.55)"); g.addColorStop(1, "rgba(255,217,77,0)");
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h / 2, w * 2, h * 2); }
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 3);
}

/* ============================ HARBOUR MORNING ============================ */
function paintHarbour(ctx, changed, t) {
  ctx.fillStyle = grad(ctx, 0, 250, [[0, "#ffeec2"], [0.55, "#cdeef2"], [1, "#a5dfe8"]]);
  ctx.fillRect(0, 0, 560, 420);
  // sun with soft rays
  const sx = 512, sy = 50;
  const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 74);
  glow.addColorStop(0, "rgba(255,205,80,.85)"); glow.addColorStop(1, "rgba(255,205,80,0)");
  ctx.fillStyle = glow; ctx.fillRect(sx - 80, sy - 80, 160, 160);
  circ(ctx, sx, sy, 25, "#ffd94d"); circ(ctx, sx, sy, 25, null);
  ctx.strokeStyle = "#f2a541"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, 25, 0, TAU); ctx.stroke();
  cloud(ctx, 150, 48, 1); cloud(ctx, 330, 34, 0.75); cloud(ctx, 452, 96, 0.6);
  // gulls — one is missing from the twin
  gull(ctx, 118, 92, 1, Math.sin(t * 3) * 3);
  gull(ctx, 258, 62, 0.85, Math.sin(t * 3 + 2) * 3);
  gull(ctx, 366, 104, 0.7, Math.sin(t * 3 + 4) * 3);
  if (!changed.has("gull-missing")) gull(ctx, 438, 70, 1.05, Math.sin(t * 3 + 1) * 3);
  // green headland with cottages, right
  poly(ctx, [[392, 238], [420, 168], [492, 128], [560, 142], [560, 238]], "#6fae5e");
  poly(ctx, [[420, 168], [492, 128], [560, 142], [560, 176], [470, 168]], "#7fbc6b");
  roundTree(ctx, 532, 158, 0.62); roundTree(ctx, 428, 196, 0.5);
  const cottage = (x, y, wall, roof) => {
    rr(ctx, x, y, 52, 40, 3, wall);
    poly(ctx, [[x - 6, y + 2], [x + 26, y - 24], [x + 58, y + 2]], roof);
    rr(ctx, x + 36, y - 20, 9, 16, 2, "#9a8a76");
  };
  cottage(442, 138, "#fff4dc", "#c75146");
  litWindow(ctx, 456, 146, 24, 20, !changed.has("house-window")); // centre 468,156
  cottage(506, 176, "#ffe3ec", "#7a5aa0");
  litWindow(ctx, 518, 186, 18, 16, true);
  // sea
  ctx.fillStyle = grad(ctx, 232, 420, [[0, "#3fa7b8"], [0.5, "#2b8aa0"], [1, "#1d6d87"]]);
  ctx.fillRect(0, 232, 560, 188);
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let row = 0; row < 6; row++) {
    const y = 252 + row * 27;
    for (let i = 0; i < 7; i++) {
      const x = ((i * 92 + row * 37 + t * (10 + row * 3)) % 620) - 40;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 13, y - 4, x + 26, y); ctx.stroke();
    }
  }
  ell(ctx, 512, 268, 40, 7, "rgba(255,217,77,.35)");
  ell(ctx, 500, 300, 30, 6, "rgba(255,217,77,.28)");
  // distant boats
  const farBoat = (x, y, s, sail) => {
    poly(ctx, [[x, y], [x, y - 44 * s], [x + 30 * s, y]], sail);
    poly(ctx, [[x - 4 * s, y], [x - 4 * s, y - 34 * s], [x - 24 * s, y]], "#fffdf6");
    poly(ctx, [[x - 26 * s, y + 2 * s], [x + 34 * s, y + 2 * s], [x + 24 * s, y + 12 * s], [x - 16 * s, y + 12 * s]], "#8a5a34");
  };
  farBoat(196, 268, 0.8, "#f6d8a8");
  farBoat(452, 282, 0.62, "#f2b8c6");
  // lighthouse on its rocks
  poly(ctx, [[8, 262], [46, 224], [104, 222], [138, 262], [128, 286], [18, 286]], "#7d8a94");
  poly(ctx, [[30, 244], [66, 226], [104, 240], [92, 262], [40, 262]], "#93a3ad");
  const band = changed.has("lighthouse-band") ? "#1d8a99" : "#d64541";
  poly(ctx, [[54, 224], [92, 224], [89, 186], [57, 186]], "#fffdf6");
  poly(ctx, [[57, 186], [89, 186], [87, 154], [59, 154]], "#d64541");
  poly(ctx, [[59, 154], [87, 154], [85, 122], [61, 122]], changed.has("lighthouse-band") ? band : "#fffdf6");
  // the middle band is the tell: repaint it as a stripe over the white
  poly(ctx, [[60, 148], [86, 148], [85, 128], [61, 128]], band);
  rr(ctx, 64, 196, 17, 26, 7, "#5a4632");
  litWindow(ctx, 66, 164, 14, 14, true);
  rr(ctx, 52, 112, 42, 10, 3, "#33424f");
  rr(ctx, 58, 88, 30, 26, 3, "#ffe9a8");
  line(ctx, 66, 88, 66, 114, "#33424f", 3); line(ctx, 80, 88, 80, 114, "#33424f", 3);
  poly(ctx, [[52, 90], [73, 66], [94, 90]], "#c75146");
  circ(ctx, 73, 62, 5, "#c75146");
  const beam = ctx.createLinearGradient(88, 100, 240, 78);
  beam.addColorStop(0, "rgba(255,233,168,.5)"); beam.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = beam; poly(ctx, [[88, 92], [248, 66], [248, 104], [88, 110]], beam);
  // the hero sailboat
  const bob = Math.sin(t * 1.6) * 3;
  ctx.save(); ctx.translate(0, bob);
  line(ctx, 322, 186, 322, 306, "#6b4a2f", 5);
  poly(ctx, [[328, 192], [328, 298], [388, 298]], "#fffdf6");
  if (!changed.has("sail-stripe")) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(328, 192); ctx.lineTo(328, 298); ctx.lineTo(388, 298); ctx.closePath(); ctx.clip();
    ctx.fillStyle = "#e4572e"; ctx.fillRect(322, 238, 74, 24);
    ctx.fillStyle = "#f2a541"; ctx.fillRect(322, 262, 74, 7);
    ctx.restore();
  }
  poly(ctx, [[316, 206], [316, 298], [264, 298]], "#fdeeda");
  circ(ctx, 322, 182, 5, "#e4572e");
  poly(ctx, [[322, 186], [344, 192], [322, 199]], "#2e9e5b");
  poly(ctx, [[252, 300], [398, 300], [376, 332], [276, 332]], "#a03d2d");
  poly(ctx, [[252, 300], [398, 300], [392, 312], [260, 312]], "#c75146");
  person(ctx, 306, 292, 0.72, "#f2a541");
  ell(ctx, 326, 340, 76, 8, "rgba(255,255,255,.35)");
  ctx.restore();
  // buoy — gone from the twin
  if (!changed.has("buoy-missing")) {
    const by = 360 + Math.sin(t * 2.2) * 3;
    poly(ctx, [[414, by + 14], [442, by + 14], [434, by - 16], [422, by - 16]], "#e4572e");
    rr(ctx, 417, by - 2, 22, 8, 3, "#fffdf6");
    circ(ctx, 428, by - 20, 6, "#ffd94d");
    ell(ctx, 428, by + 18, 26, 5, "rgba(255,255,255,.45)");
  } else {
    ell(ctx, 428, 376, 24, 5, "rgba(255,255,255,.4)");
    ell(ctx, 428, 376, 13, 3.4, "rgba(255,255,255,.5)");
  }
  // wooden pier, foreground left
  poly(ctx, [[0, 372], [252, 356], [268, 420], [0, 420]], "#a9743f");
  ctx.strokeStyle = "rgba(90,58,32,.55)"; ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 382 + i * 8); ctx.lineTo(258 - i * 2, 366 + i * 9); ctx.stroke(); }
  for (const px of [36, 120, 212]) rr(ctx, px, 348, 13, 44, 4, "#7a5230");
  // crates, barrel, rope
  rr(ctx, 18, 322, 46, 40, 4, "#c98d4e"); rr(ctx, 30, 292, 40, 34, 4, "#b87f42");
  ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 3;
  ctx.strokeRect(20, 324, 42, 36); ctx.strokeRect(32, 294, 36, 30);
  line(ctx, 20, 324, 62, 360, "#8a5a34", 3); line(ctx, 62, 324, 20, 360, "#8a5a34", 3);
  ell(ctx, 96, 338, 17, 21, "#8a5a34"); ell(ctx, 96, 338, 17, 6, "#a9743f");
  ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(206, 388, 20, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(206, 388, 12, 0, TAU); ctx.stroke();
  // the harbour cat, sitting on the pier edge
  cat(ctx, 148, 336, 1.05, changed.has("cat-colour") ? "#8d99a6" : "#f08a3c", { stripes: true });
  // right jetty + flag pole
  poly(ctx, [[452, 352], [560, 338], [560, 420], [466, 420]], "#96683a");
  ctx.strokeStyle = "rgba(90,58,32,.5)"; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(458, 364 + i * 12); ctx.lineTo(560, 352 + i * 12); ctx.stroke(); }
  rr(ctx, 468, 330, 12, 40, 4, "#7a5230"); rr(ctx, 528, 322, 12, 40, 4, "#7a5230");
  line(ctx, 502, 336, 502, 176, "#6b4a2f", 5);
  circ(ctx, 502, 172, 5.5, "#ffd94d");
  const wave = Math.sin(t * 4) * 3;
  poly(ctx, [[504, 180], [546, 188 + wave], [504, 210]],
    changed.has("pier-flag") ? "#1d8a99" : "#e4572e");
  circ(ctx, 516, 194, 5, "#fffdf6");
  // fishing rod + bucket on the jetty
  line(ctx, 540, 352, 492, 300, "#5a4632", 3);
  line(ctx, 492, 300, 492, 336, "rgba(255,255,255,.8)", 1.6);
  circ(ctx, 492, 338, 3, "#e4572e");
  poly(ctx, [[472, 372], [500, 372], [496, 398], [476, 398]], "#3f7fbf");
  ell(ctx, 486, 372, 14, 4, "#7fb2dd");
  gull(ctx, 474, 322, 0.8, 2, "#ffffff");
}

/* ============================ GARDEN CAFÉ ============================ */
function paintCafe(ctx, changed, t) {
  ctx.fillStyle = grad(ctx, 0, 420, [[0, "#bfe6f2"], [0.4, "#e8f6e9"], [1, "#cdeac0"]]);
  ctx.fillRect(0, 0, 560, 420);
  cloud(ctx, 84, 36, 0.8); cloud(ctx, 478, 30, 0.7);
  // café building
  rr(ctx, 118, 44, 330, 268, 8, "#fdf0d5");
  poly(ctx, [[104, 52], [283, 6], [462, 52]], "#b8543f");
  ctx.strokeStyle = "rgba(120,50,35,.5)"; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(140 + i * 36, 44 - Math.abs(i - 4) * -4); ctx.lineTo(150 + i * 36, 50); ctx.stroke(); }
  rr(ctx, 398, 14, 22, 34, 3, "#9a8a76");
  ell(ctx, 409, 8, 12, 7, "rgba(255,255,255,.8)");
  // sign
  rr(ctx, 240, 50, 86, 28, 14, "#14635d");
  ctx.fillStyle = "#fdf6e9"; ctx.font = "800 19px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center"; ctx.fillText("CAFÉ", 283, 70);
  // striped awning — centre stripe is the tell
  const awnY = 84, awnH = 34;
  for (let i = 0; i < 11; i++) {
    const x = 132 + i * 28;
    let colour = i % 2 ? "#fffdf6" : "#e4572e";
    if (i === 5 && changed.has("awning-stripe")) colour = "#1d8a99";
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x, awnY); ctx.lineTo(x + 28, awnY); ctx.lineTo(x + 32, awnY + awnH);
    ctx.arc(x + 16, awnY + awnH, 16, 0, Math.PI);
    ctx.lineTo(x - 4, awnY + awnH); ctx.closePath(); ctx.fill();
  }
  line(ctx, 128, awnY, 444, awnY, "#8a5a34", 5);
  // windows and door
  const cafeWindow = (x, y, w, h, curtainDrawn) => {
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 6, "#14635d");
    rr(ctx, x, y, w, h, 4, "#bfe3ec");
    ell(ctx, x + w * 0.3, y + h * 0.3, w * 0.22, h * 0.16, "rgba(255,255,255,.65)", -0.5);
    if (curtainDrawn) {
      poly(ctx, [[x, y], [x + w / 2, y], [x + w / 2 - 6, y + h], [x, y + h]], "#e56b8a");
      poly(ctx, [[x + w, y], [x + w / 2, y], [x + w / 2 + 6, y + h], [x + w, y + h]], "#d9577c");
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2.4;
      for (const f of [0.18, 0.34, 0.66, 0.82]) { ctx.beginPath(); ctx.moveTo(x + w * f, y + 4); ctx.lineTo(x + w * f, y + h - 4); ctx.stroke(); }
    } else {
      poly(ctx, [[x, y], [x + 15, y], [x + 10, y + h * 0.62], [x, y + h * 0.62]], "#e56b8a");
      poly(ctx, [[x + w, y], [x + w - 15, y], [x + w - 10, y + h * 0.62], [x + w, y + h * 0.62]], "#e56b8a");
      circ(ctx, x + w / 2, y + h * 0.72, 9, "#4d9b57"); // plant on the sill
      rr(ctx, x + w / 2 - 8, y + h * 0.78, 16, 11, 2, "#c75146");
    }
    line(ctx, x + w / 2, y, x + w / 2, y + h, "#14635d", 4);
    rr(ctx, x - 8, y + h + 4, w + 16, 9, 4, "#c98d4e");
    flowerCluster(ctx, x + w / 2, y + h + 2, 0.62, ["#e56b8a", "#f2a541", "#fffdf6"]);
  };
  cafeWindow(158, 142, 66, 78, false);
  cafeWindow(360, 126, 64, 70, changed.has("cafe-curtain")); // centre 392,161 ~ diff 392,148
  // door
  rr(ctx, 258, 168, 58, 144, 26, "#14635d");
  circ(ctx, 287, 208, 17, "#bfe3ec");
  ctx.strokeStyle = "#fdf6e9"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(287, 208, 17, 0, TAU); ctx.stroke();
  circ(ctx, 306, 248, 4.5, "#ffd94d");
  rr(ctx, 246, 310, 82, 10, 4, "#c9b98d");
  // festoon lights across the top — one bulb out in the twin
  ctx.strokeStyle = "rgba(60,50,40,.75)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(8, 18); ctx.quadraticCurveTo(280, 92, 552, 14); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const x = (1 - u) * (1 - u) * 8 + 2 * (1 - u) * u * 280 + u * u * 552;
    const y = (1 - u) * (1 - u) * 18 + 2 * (1 - u) * u * 92 + u * u * 14;
    const isTell = Math.abs(x - 210) < 30;
    const out = isTell && changed.has("string-bulb");
    line(ctx, x, y, x, y + 8, "rgba(60,50,40,.8)", 2.4);
    if (!out) {
      const g = ctx.createRadialGradient(x, y + 15, 1, x, y + 15, 17);
      g.addColorStop(0, "rgba(255,205,80,.8)"); g.addColorStop(1, "rgba(255,205,80,0)");
      ctx.fillStyle = g; ctx.fillRect(x - 18, y - 2, 36, 36);
    }
    circ(ctx, x, y + 15, 6.5, out ? "#5a6a74" : "#ffd94d");
    circ(ctx, x - 2, y + 12.5, 2, out ? "#7d8a94" : "#fff6d8");
  }
  // garden ground + stone path
  ctx.fillStyle = grad(ctx, 300, 420, [[0, "#8fce72"], [1, "#5da24e"]]);
  ctx.fillRect(0, 306, 560, 114);
  for (const [x, y, rx] of [[287, 330, 30], [282, 356, 38], [290, 388, 48]]) ell(ctx, x, y, rx, 11, "#e8dcc0");
  // big tree, left
  roundTree(ctx, 52, 300, 1.25);
  circ(ctx, 30, 196, 7, "#e4572e"); circ(ctx, 78, 178, 7, "#f2a541"); circ(ctx, 58, 222, 7, "#e56b8a");
  // bunting tree -> building
  ctx.strokeStyle = "rgba(60,50,40,.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(86, 190); ctx.quadraticCurveTo(150, 226, 214, 196); ctx.stroke();
  const bunt = ["#e4572e", "#f2a541", "#2e9e5b", "#3f7fbf", "#e56b8a"];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = (1 - u) * (1 - u) * 86 + 2 * (1 - u) * u * 150 + u * u * 214;
    const y = (1 - u) * (1 - u) * 190 + 2 * (1 - u) * u * 226 + u * u * 196;
    poly(ctx, [[x - 8, y], [x + 8, y], [x, y + 16]], bunt[i % bunt.length]);
  }
  // umbrella table, left — spots vanish in the twin
  line(ctx, 150, 196, 150, 330, "#8a5a34", 5);
  ctx.save();
  ctx.beginPath(); ctx.arc(150, 214, 84, Math.PI, TAU); ctx.closePath();
  ctx.fillStyle = "#3f9db8"; ctx.fill();
  ctx.beginPath(); ctx.arc(150, 214, 84, Math.PI, TAU); ctx.clip();
  ctx.fillStyle = "#57b7cf";
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(150, 214); ctx.arc(150, 214, 88, Math.PI + i * Math.PI / 2, Math.PI + (i + 0.5) * Math.PI / 2); ctx.fill(); }
  if (!changed.has("umbrella-dots")) {
    for (const [dx, dy] of [[-56, -26], [-24, -48], [12, -54], [46, -34], [-38, -8], [30, -12], [64, -10], [-70, -6]])
      circ(ctx, 150 + dx, 214 + dy, 7, "#fffdf6");
  }
  ctx.restore();
  circ(ctx, 150, 126, 6, "#e4572e");
  ell(ctx, 150, 322, 52, 13, "#fffdf6");
  rr(ctx, 144, 322, 12, 34, 4, "#8a5a34");
  rr(ctx, 118, 306, 15, 11, 3, "#e56b8a"); rr(ctx, 166, 306, 15, 11, 3, "#3f7fbf");
  person(ctx, 96, 330, 0.95, "#e56b8a", "#c98a5e", "#2e2018");
  person(ctx, 206, 332, 0.95, "#3f7fbf");
  // menu A-board — cup becomes cake
  poly(ctx, [[60, 288], [88, 204], [116, 288]], "#5a4632");
  poly(ctx, [[66, 282], [88, 214], [110, 282]], "#2e4038");
  ctx.fillStyle = "#fdf6e9"; ctx.font = "800 13px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
  ctx.fillText("MENU", 88, 228);
  if (!changed.has("menu-icon")) {
    rr(ctx, 74, 238, 26, 17, 4, "#fffdf6");
    ctx.strokeStyle = "#fffdf6"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(104, 246, 7, -1.2, 1.2); ctx.stroke();
    ell(ctx, 87, 262, 17, 4, "#f2a541");
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.6;
    for (const dx of [-6, 5]) { ctx.beginPath(); ctx.moveTo(87 + dx, 232); ctx.quadraticCurveTo(83 + dx, 226, 88 + dx, 220); ctx.stroke(); }
  } else {
    poly(ctx, [[72, 256], [104, 256], [104, 242], [72, 242]], "#f6b8c1");
    poly(ctx, [[72, 242], [104, 242], [98, 234], [78, 234]], "#fffdf6");
    circ(ctx, 88, 230, 5, "#d92b2b");
    ell(ctx, 88, 262, 18, 4, "#f2a541");
  }
  line(ctx, 74, 272, 102, 272, "rgba(253,246,233,.7)", 3);
  line(ctx, 78, 280, 98, 280, "rgba(253,246,233,.5)", 3);
  // centre table + teapot
  ell(ctx, 300, 338, 46, 12, "#fffdf6");
  rr(ctx, 294, 338, 12, 32, 4, "#8a5a34");
  const pot = changed.has("teapot-colour") ? "#3f7fbf" : "#d64541";
  ell(ctx, 300, 320, 17, 13, pot);
  poly(ctx, [[284, 318], [270, 310], [283, 328]], pot);
  ctx.strokeStyle = pot; ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.arc(319, 319, 8, -1.3, 1.3); ctx.stroke();
  circ(ctx, 300, 306, 4.5, "#5a4632");
  rr(ctx, 258, 326, 14, 10, 3, "#f2a541"); rr(ctx, 330, 326, 14, 10, 3, "#2e9e5b");
  person(ctx, 352, 336, 0.95, "#f2a541", "#8a5a3b", "#1c1410");
  // bicycle with basket, right
  ctx.strokeStyle = "#33424f"; ctx.lineWidth = 4;
  circ(ctx, 432, 336, 26, null); ctx.beginPath(); ctx.arc(432, 336, 26, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(512, 336, 26, 0, TAU); ctx.stroke();
  ctx.strokeStyle = "#c75146"; ctx.lineWidth = 4.4;
  line(ctx, 432, 336, 466, 298, "#c75146", 4.4);
  line(ctx, 466, 298, 502, 300, "#c75146", 4.4);
  line(ctx, 502, 300, 512, 336, "#c75146", 4.4);
  line(ctx, 466, 298, 474, 336, "#c75146", 4.4);
  line(ctx, 474, 336, 432, 336, "#c75146", 4.4);
  line(ctx, 502, 300, 498, 284, "#33424f", 4);
  line(ctx, 488, 282, 508, 282, "#33424f", 4.4);
  rr(ctx, 452, 286, 26, 8, 4, "#5a4632");
  // basket at the handlebars (470,258 area is the flower bunch above it)
  poly(ctx, [[452, 262], [490, 262], [484, 290], [458, 290]], "#c98d4e");
  ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 2.4;
  for (const yy of [270, 279]) { ctx.beginPath(); ctx.moveTo(454, yy); ctx.lineTo(488, yy); ctx.stroke(); }
  if (!changed.has("basket-flowers")) flowerCluster(ctx, 470, 254, 0.95, ["#e56b8a", "#ffd94d", "#fffdf6"]);
  else ell(ctx, 470, 260, 17, 6, "#a9743f");
  // big planter, bottom right — flower colour tell
  poly(ctx, [[414, 356], [490, 356], [478, 404], [426, 404]], "#b8543f");
  rr(ctx, 410, 346, 84, 15, 6, "#c75146");
  circ(ctx, 428, 338, 20, "#3c8547"); circ(ctx, 452, 330, 24, "#4d9b57"); circ(ctx, 476, 338, 20, "#3c8547");
  flowerCluster(ctx, 452, 330, 1.25, changed.has("planter-flowers")
    ? ["#9b6dd6", "#7a4fc0", "#c9a8f0"] : ["#e56b8a", "#f28bb4", "#ffd94d"]);
  // flower borders + cat by the door
  flowerCluster(ctx, 130, 398, 1, ["#fffdf6", "#ffd94d", "#e56b8a"]);
  flowerCluster(ctx, 540, 402, 0.9, ["#f2a541", "#fffdf6"]);
  flowerCluster(ctx, 356, 404, 0.85, ["#e56b8a", "#fffdf6"]);
  cat(ctx, 238, 352, 0.9, "#f4f0e6", { stripes: false });
  gull(ctx, 500, 74, 0.7, Math.sin(t * 3) * 3, "#7fb2c9");
}

/* ============================ NIGHT MARKET ============================ */
function paintMarket(ctx, changed, t) {
  ctx.fillStyle = grad(ctx, 0, 420, [[0, "#1c2340"], [0.55, "#33355e"], [1, "#4a3a63"]]);
  ctx.fillRect(0, 0, 560, 420);
  // stars
  const star = (x, y, s, a = 1) => {
    ctx.fillStyle = `rgba(255,246,216,${a})`;
    poly(ctx, [[x, y - 6 * s], [x + 1.8 * s, y - 1.8 * s], [x + 6 * s, y], [x + 1.8 * s, y + 1.8 * s],
      [x, y + 6 * s], [x - 1.8 * s, y + 1.8 * s], [x - 6 * s, y], [x - 1.8 * s, y - 1.8 * s]],
      `rgba(255,246,216,${a})`);
  };
  const twinkle = 0.65 + Math.sin(t * 2.4) * 0.3;
  for (const [x, y, s] of [[150, 34, 0.8], [238, 58, 0.7], [330, 28, 0.9], [404, 66, 0.7], [120, 96, 0.6], [540, 130, 0.7], [24, 140, 0.6]])
    star(x, y, s, twinkle);
  if (!changed.has("star-cluster")) {
    star(56, 42, 1.25); star(78, 58, 1); star(66, 68, 0.85); star(88, 38, 0.8); star(46, 62, 0.75);
  }
  // moon — crescent flips in the twin
  const mx = 492, my = 56;
  const mGlow = ctx.createRadialGradient(mx, my, 8, mx, my, 62);
  mGlow.addColorStop(0, "rgba(255,240,190,.5)"); mGlow.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = mGlow; ctx.fillRect(mx - 66, my - 66, 132, 132);
  circ(ctx, mx, my, 26, "#ffedb8");
  circ(ctx, mx + (changed.has("moon-shape") ? -13 : 13), my - 6, 22, "#232a4a");
  // rooftops behind the stalls
  poly(ctx, [[0, 238], [0, 150], [70, 118], [150, 150], [150, 238]], "#2c2c4e");
  poly(ctx, [[250, 238], [250, 128], [340, 100], [430, 128], [430, 238]], "#2c2c4e");
  poly(ctx, [[470, 238], [470, 156], [560, 130], [560, 238]], "#2c2c4e");
  litWindow(ctx, 52, 176, 20, 26, true, "#1c1c38");
  litWindow(ctx, 96, 190, 18, 22, false, "#1c1c38");
  litWindow(ctx, 318, 136, 24, 24, !changed.has("market-window"), "#1c1c38"); // centre 330,148
  litWindow(ctx, 376, 168, 20, 26, true, "#1c1c38");
  litWindow(ctx, 508, 182, 20, 24, true, "#1c1c38");
  // lantern string
  ctx.strokeStyle = "rgba(10,10,24,.8)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-6, 62); ctx.quadraticCurveTo(280, 138, 566, 54); ctx.stroke();
  const lantern = (x, y, colour, s = 1) => {
    const sway = Math.sin(t * 1.8 + x) * 2;
    line(ctx, x, y - 16 * s, x + sway, y - 6 * s, "rgba(10,10,24,.8)", 2.4);
    const g = ctx.createRadialGradient(x + sway, y + 8 * s, 2, x + sway, y + 8 * s, 34 * s);
    g.addColorStop(0, "rgba(255,190,90,.5)"); g.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 36 * s, y - 28 * s, 72 * s, 72 * s);
    ell(ctx, x + sway, y + 8 * s, 15 * s, 17 * s, colour);
    ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 2;
    for (const f of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.ellipse(x + sway, y + 8 * s, Math.abs(f) * 15 * s + 3, 17 * s, 0, 0, TAU); ctx.stroke();
    }
    rr(ctx, x + sway - 7 * s, y - 11 * s, 14 * s, 5 * s, 2, "#8a5a34");
    line(ctx, x + sway, y + 25 * s, x + sway, y + 36 * s, "#f2a541", 3);
  };
  const lanternAt = (u) => [
    (1 - u) * (1 - u) * -6 + 2 * (1 - u) * u * 280 + u * u * 566,
    (1 - u) * (1 - u) * 62 + 2 * (1 - u) * u * 138 + u * u * 54,
  ];
  const lanternColours = ["#e4572e", "#f2a541", "#e56b8a", "#3fa7b8", "#f2a541", "#e4572e", "#e56b8a"];
  for (let i = 0; i < 7; i++) {
    const [x, y] = lanternAt(0.07 + i * 0.143);
    let colour = lanternColours[i];
    if (i === 1) colour = changed.has("lantern-colour") ? "#2e9e5b" : "#e4572e"; // near 140,94
    lantern(x, y + 14, colour, i % 2 ? 0.92 : 1.05);
  }
  // pennant banner under the lanterns — middle flag changes shape
  ctx.strokeStyle = "rgba(10,10,24,.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(150, 128); ctx.quadraticCurveTo(300, 158, 450, 124); ctx.stroke();
  const bunt = ["#e4572e", "#f2a541", "#2e9e5b", "#e56b8a", "#3f7fbf", "#f2a541", "#e4572e"];
  for (let i = 0; i < 7; i++) {
    const u = (i + 0.5) / 7;
    const x = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 300 + u * u * 450;
    const y = (1 - u) * (1 - u) * 128 + 2 * (1 - u) * u * 158 + u * u * 124;
    if (i === 3 && changed.has("banner-flag")) {
      rr(ctx, x - 10, y, 20, 24, 3, "#3fa7b8"); // rectangular teal pennant
      circ(ctx, x, y + 12, 4.5, "#fffdf6");
    } else {
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 26]], bunt[i]);
    }
  }
  // cobbled ground with lamplight pools
  ctx.fillStyle = grad(ctx, 348, 420, [[0, "#4c4468"], [1, "#37304e"]]);
  ctx.fillRect(0, 348, 560, 72);
  ctx.strokeStyle = "rgba(255,255,255,.13)"; ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.ellipse(34 + i * 62 + (row % 2) * 30, 364 + row * 20, 26, 8, 0, 0, TAU); ctx.stroke();
    }
  ell(ctx, 140, 392, 90, 13, "rgba(255,190,90,.20)");
  ell(ctx, 420, 392, 95, 13, "rgba(255,190,90,.20)");
  // a stall: posts, striped awning, counter, goods
  const stall = (x, w, stripeA, stripeB, counter) => {
    rr(ctx, x + 6, 206, 9, 150, 3, "#5a4632");
    rr(ctx, x + w - 15, 206, 9, 150, 3, "#5a4632");
    for (let i = 0; i < 6; i++) {
      const sx2 = x - 8 + i * ((w + 16) / 6);
      ctx.fillStyle = i % 2 ? stripeB : stripeA;
      ctx.beginPath();
      ctx.moveTo(sx2, 168); ctx.lineTo(sx2 + (w + 16) / 6, 168);
      ctx.lineTo(sx2 + (w + 16) / 6 + 5, 204);
      ctx.arc(sx2 + (w + 16) / 12, 204, (w + 16) / 12, 0, Math.PI);
      ctx.lineTo(sx2 - 5, 204); ctx.closePath(); ctx.fill();
    }
    rr(ctx, x, 292, w, 64, 5, counter);
    rr(ctx, x - 6, 284, w + 12, 14, 5, "#8a5a34");
    ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 2.4;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, 300); ctx.lineTo(x + (w / 4) * i, 352); ctx.stroke(); }
  };
  // left stall: bread & jars, hanging sign is the tell
  stall(28, 176, "#1d8a99", "#fff3d6", "#7a4a3a");
  person(ctx, 66, 282, 1, "#f2a541", "#c98a5e", "#2e2018");
  for (let i = 0; i < 4; i++) ell(ctx, 118 + i * 22, 278, 11, 8, "#e0a458");
  for (let i = 0; i < 3; i++) { rr(ctx, 44 + i * 20, 258, 14, 24, 4, ["#e56b8a", "#f2a541", "#2e9e5b"][i]); rr(ctx, 46 + i * 20, 252, 10, 7, 2, "#8a5a34"); }
  line(ctx, 96, 204, 96, 190, "#5a4632", 3); line(ctx, 124, 204, 124, 190, "#5a4632", 3);
  rr(ctx, 82, 186, 56, 34, 7, "#fdf0d5");
  ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 3; ctx.strokeRect(84, 188, 52, 30);
  if (!changed.has("stall-sign")) {
    ell(ctx, 106, 203, 15, 8, "#3f9db8"); // fish
    poly(ctx, [[119, 203], [130, 195], [130, 211]], "#3f9db8");
    circ(ctx, 97, 201, 2.2, "#fffdf6");
  } else {
    star(110, 203, 1.9); // star instead
    ctx.fillStyle = "#f2a541";
    poly(ctx, [[110, 192], [113, 200], [121, 200], [115, 205], [117, 213], [110, 208], [103, 213], [105, 205], [99, 200], [107, 200]], "#f2a541");
  }
  // centre stall: steaming pot
  stall(224, 122, "#7a5aa0", "#fff3d6", "#5e4632");
  person(ctx, 285, 284, 1, "#2e9e5b", "#8a5a3b", "#1c1410");
  ell(ctx, 252, 282, 20, 12, "#33424f"); ell(ctx, 252, 274, 20, 6, "#e8dcc0");
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3;
  for (const dx of [-8, 2, 11]) {
    ctx.beginPath(); ctx.moveTo(252 + dx, 266);
    ctx.quadraticCurveTo(246 + dx + Math.sin(t * 2 + dx) * 3, 252, 254 + dx, 240); ctx.stroke();
  }
  for (let i = 0; i < 3; i++) circ(ctx, 306 + i * 16, 278, 7.5, ["#e4572e", "#ffd94d", "#e56b8a"][i]);
  // right stall: bottles & lamps, awning stripes are the tell
  const rightStripe = changed.has("market-awning") ? "#1d8a99" : "#e4572e";
  stall(372, 164, rightStripe, "#fff3d6", "#6b4a5e");
  person(ctx, 500, 282, 1, "#3f7fbf");
  for (let i = 0; i < 5; i++) {
    const bx = 392 + i * 21;
    rr(ctx, bx, 256, 13, 28, 4, ["#2e9e5b", "#3f9db8", "#e56b8a", "#f2a541", "#7a5aa0"][i]);
    rr(ctx, bx + 3.5, 247, 6, 10, 2, ["#2e9e5b", "#3f9db8", "#e56b8a", "#f2a541", "#7a5aa0"][i]);
  }
  lantern(402, 226, "#f2a541", 0.8); lantern(508, 226, "#e56b8a", 0.8);
  // shoppers in silhouette
  person(ctx, 196, 362, 1.15, "#31435c", "#c98a5e", "#141c28");
  person(ctx, 356, 366, 1.1, "#5e3150", "#f2c49b", "#241428");
  rr(ctx, 210, 340, 18, 22, 4, "#f2a541"); // shopping bag
  // fruit crate, foreground centre — oranges become apples
  poly(ctx, [[222, 356], [314, 356], [306, 396], [230, 396]], "#a9743f");
  ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 3;
  for (const yy of [368, 382]) { ctx.beginPath(); ctx.moveTo(226, yy); ctx.lineTo(310, yy); ctx.stroke(); }
  const fruit = changed.has("fruit-crate") ? "#7bc950" : "#f28c28";
  for (const [fx, fy] of [[242, 350], [268, 344], [294, 350], [255, 336], [282, 336]]) {
    circ(ctx, fx, fy, 13, fruit);
    circ(ctx, fx - 4, fy - 5, 3.6, "rgba(255,255,255,.55)");
    line(ctx, fx, fy - 12, fx + 3, fy - 17, "#5a4632", 2.6);
    ell(ctx, fx + 7, fy - 16, 5.5, 3, "#2e9e5b", -0.5);
  }
  // the market cat in (or out of) its scarf
  cat(ctx, 492, 330, 1.05, "#3c4450", { scarf: changed.has("cat-scarf") ? null : "#d64541" });
  // crates & barrel, left foreground
  rr(ctx, 16, 366, 52, 42, 4, "#8a5a34");
  ctx.strokeStyle = "#5e3c20"; ctx.lineWidth = 3; ctx.strokeRect(18, 368, 48, 38);
  ell(ctx, 92, 384, 18, 24, "#6b4a5e"); ell(ctx, 92, 384, 18, 6, "#8a5a76");
}

/* ============================ MOUNTAIN CABIN ============================ */
function paintCabin(ctx, changed, t) {
  ctx.fillStyle = grad(ctx, 0, 300, [[0, "#a8c8ec"], [0.6, "#d8ecf6"], [1, "#f6e8ee"]]);
  ctx.fillRect(0, 0, 560, 420);
  circ(ctx, 64, 54, 24, "#ffd94d");
  const sGlow = ctx.createRadialGradient(64, 54, 6, 64, 54, 70);
  sGlow.addColorStop(0, "rgba(255,205,80,.6)"); sGlow.addColorStop(1, "rgba(255,205,80,0)");
  ctx.fillStyle = sGlow; ctx.fillRect(0, 0, 140, 130);
  cloud(ctx, 300, 40, 0.85, "rgba(255,255,255,.9)");
  cloud(ctx, 492, 74, 0.65, "rgba(255,255,255,.85)");
  // snowy peaks
  const peak = (x, w, h, rock) => {
    poly(ctx, [[x - w / 2, 240], [x, 240 - h], [x + w / 2, 240]], rock);
    poly(ctx, [[x - w * 0.21, 240 - h * 0.66], [x, 240 - h], [x + w * 0.21, 240 - h * 0.66],
      [x + w * 0.08, 240 - h * 0.56], [x, 240 - h * 0.64], [x - w * 0.09, 240 - h * 0.55]], "#ffffff");
  };
  peak(120, 260, 150, "#7d94b8");
  peak(330, 300, 180, "#6d87ad");
  peak(510, 240, 138, "#7d94b8");
  // pine forest band
  for (const [x, s] of [[30, 0.8], [176, 0.7], [222, 0.85], [470, 0.75], [532, 0.9], [128, 0.6]])
    pine(ctx, x, 262, s, "#33684f", true);
  // snowfield + frozen lake
  ctx.fillStyle = grad(ctx, 252, 420, [[0, "#ffffff"], [1, "#dceef8"]]);
  ctx.fillRect(0, 252, 560, 168);
  ell(ctx, 392, 386, 168, 42, "#bfe0f2");
  ell(ctx, 392, 386, 150, 34, "#cfeaf8");
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(392, 386, 118, 24, 0, 0.3, 2.4); ctx.stroke();
  // ice crack — grows a branch in the twin
  ctx.strokeStyle = "#7fb2d9"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(316, 380); ctx.lineTo(348, 368); ctx.lineTo(366, 376); ctx.lineTo(398, 364); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(348, 368); ctx.lineTo(340, 352); ctx.stroke();
  if (changed.has("ice-crack")) {
    ctx.beginPath(); ctx.moveTo(366, 376); ctx.lineTo(372, 396); ctx.lineTo(394, 402); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(372, 396); ctx.lineTo(356, 406); ctx.stroke();
  }
  // bare tree with the robin
  ctx.strokeStyle = "#5a4632"; ctx.lineCap = "round";
  line(ctx, 196, 268, 204, 150, "#5a4632", 9);
  line(ctx, 202, 176, 160, 128, "#5a4632", 5);
  line(ctx, 204, 158, 246, 116, "#5a4632", 5);
  line(ctx, 204, 150, 212, 96, "#5a4632", 4.4);
  line(ctx, 212, 96, 238, 74, "#5a4632", 3.4);
  line(ctx, 210, 112, 186, 88, "#5a4632", 3.4);
  ell(ctx, 204, 150, 16, 6, "#ffffff"); ell(ctx, 246, 116, 13, 5, "#ffffff");
  if (!changed.has("branch-bird")) {
    const bx = 212, by = 70 + Math.sin(t * 5) * 1.2;
    ell(ctx, bx, by, 11, 8.5, "#8a6a4a", -0.3);
    circ(ctx, bx + 9, by - 6, 6.5, "#8a6a4a");
    circ(ctx, bx + 10, by - 4, 4.6, "#e4572e"); // robin breast
    poly(ctx, [[bx + 15, by - 7], [bx + 21, by - 5], [bx + 15, by - 3]], "#f2a541");
    circ(ctx, bx + 11, by - 8, 1.7, "#22303c");
    poly(ctx, [[bx - 10, by + 2], [bx - 22, by + 10], [bx - 8, by + 8]], "#6b4a2f");
  }
  // the cabin
  rr(ctx, 268, 216, 178, 118, 6, "#9a6a42");
  ctx.strokeStyle = "rgba(90,58,32,.65)"; ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(270, 234 + i * 17); ctx.lineTo(444, 234 + i * 17); ctx.stroke(); }
  for (const cx of [268, 446]) for (let i = 0; i < 6; i++) circ(ctx, cx, 226 + i * 17, 6.5, "#b87f4e");
  // roof with snow cap + icicles
  poly(ctx, [[248, 222], [357, 142], [466, 222]], "#7a4a3a");
  poly(ctx, [[248, 222], [357, 142], [466, 222], [440, 222], [357, 162], [274, 222]], "#ffffff");
  const icicle = (x, len) => poly(ctx, [[x - 4, 220], [x + 4, 220], [x, 220 + len]], "#cfeaf8");
  const icicles = changed.has("roof-icicles") ? [[276, 18], [430, 14]] :
    [[276, 18], [292, 26], [308, 16], [324, 24], [412, 20], [430, 14], [444, 22]];
  for (const [x, len] of icicles) icicle(x, len);
  // chimney + smoke rings
  rr(ctx, 382, 128, 26, 52, 3, "#8d7a6a");
  rr(ctx, 378, 122, 34, 12, 3, "#ffffff");
  const rings = changed.has("chimney-smoke") ? 1 : 3;
  for (let i = 0; i < rings; i++) {
    const rise = ((t * 9 + i * 16) % 44);
    const ry = 112 - rise;
    const rr2 = 9 + rise * 0.32;
    ctx.strokeStyle = `rgba(125,155,185,${0.95 - rise / 55})`;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(395 + rise * 0.35, ry, rr2, 0, TAU); ctx.stroke();
  }
  // cabin window with curtain tell
  rr(ctx, 304, 230, 52, 52, 5, "#5a4632");
  rr(ctx, 309, 235, 42, 42, 3, "#ffd94d");
  const wGlow = ctx.createRadialGradient(330, 256, 4, 330, 256, 52);
  wGlow.addColorStop(0, "rgba(255,190,80,.55)"); wGlow.addColorStop(1, "rgba(255,190,80,0)");
  ctx.fillStyle = wGlow; ctx.fillRect(278, 204, 104, 104);
  if (changed.has("cabin-curtain")) {
    poly(ctx, [[309, 235], [330, 235], [326, 277], [309, 277]], "#c75146");
    poly(ctx, [[351, 235], [330, 235], [334, 277], [351, 277]], "#b03d32");
  } else {
    poly(ctx, [[309, 235], [320, 235], [317, 262], [309, 262]], "#c75146");
    poly(ctx, [[351, 235], [340, 235], [343, 262], [351, 262]], "#c75146");
    circ(ctx, 330, 252, 7, "#5a4632"); // a face at the window
    circ(ctx, 330, 266, 9, "#3f7fbf");
  }
  line(ctx, 330, 235, 330, 277, "#5a4632", 3.4);
  line(ctx, 309, 256, 351, 256, "#5a4632", 3.4);
  rr(ctx, 300, 284, 60, 9, 4, "#ffffff");
  // door with wreath + lantern
  rr(ctx, 392, 242, 44, 92, 18, "#6b4a2f");
  ctx.strokeStyle = "#2e6b4f"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(414, 272, 13, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; circ(ctx, 414 + Math.cos(a) * 13, 272 + Math.sin(a) * 13, 3, "#d64541"); }
  circ(ctx, 428, 292, 4, "#ffd94d");
  line(ctx, 382, 238, 382, 252, "#33424f", 3);
  rr(ctx, 373, 252, 18, 24, 4, "#33424f");
  circ(ctx, 382, 264, 6, "#ffd94d");
  // woodpile — top log vanishes in the twin
  const log = (x, y) => { circ(ctx, x, y, 11, "#c98d4e"); circ(ctx, x, y, 6.5, "#e8c898"); circ(ctx, x, y, 2.6, "#b87f42"); };
  log(428, 344); log(452, 344); log(476, 344);
  log(440, 326); log(464, 326);
  if (!changed.has("woodpile-log")) log(452, 308);
  ell(ctx, 452, 358, 40, 7, "rgba(160,190,220,.5)");
  // deer among the pines — gone from the twin
  if (!changed.has("deer-missing")) {
    const dx = 472, dy = 292;
    ell(ctx, dx, dy, 30, 17, "#a9743f");
    ell(ctx, dx + 2, dy + 3, 24, 12, "#c98d5e");
    line(ctx, dx + 24, dy - 8, dx + 36, dy - 34, "#a9743f", 11);
    ell(ctx, dx + 42, dy - 38, 13, 8.5, "#b87f4e", 0.35);
    ell(ctx, dx + 52, dy - 34, 6, 4.5, "#e8c898", 0.35);
    circ(ctx, dx + 54, dy - 36, 2.6, "#33424f");
    circ(ctx, dx + 42, dy - 42, 2.4, "#22303c");
    ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(dx + 36, dy - 46);
      ctx.quadraticCurveTo(dx + 30 + s * 4, dy - 62, dx + 24 + s * 8, dy - 70); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dx + 31 + s * 3, dy - 58); ctx.lineTo(dx + 24 + s * 10, dy - 60); ctx.stroke();
    }
    for (const lx of [-20, -10, 16, 25]) line(ctx, dx + lx, dy + 12, dx + lx + (lx < 0 ? -2 : 2), dy + 46, "#96683a", 6);
    poly(ctx, [[dx - 29, dy - 6], [dx - 40, dy + 2], [dx - 28, dy + 6]], "#fffdf6");
    for (const [ox, oy] of [[-14, -6], [2, -9], [14, -4]]) circ(ctx, dx + ox, dy + oy, 3.4, "rgba(255,255,255,.75)");
  } else {
    ctx.fillStyle = "rgba(140,175,210,.75)";
    for (const [ox, oy] of [[466, 342], [484, 350], [502, 342], [518, 350]])
      ell(ctx, ox, oy, 6, 3.4, "rgba(140,175,210,.75)", 0.4);
  }
  pine(ctx, 544, 338, 0.92, "#2e6b4f", true);
  // big decorated pine, left — star tell
  pine(ctx, 86, 356, 1.55, "#2e6b4f", true);
  const baubles = ["#e4572e", "#ffd94d", "#e56b8a", "#3f9db8"];
  [[70, 300], [104, 288], [86, 262], [62, 332], [112, 326], [92, 222], [74, 244]].forEach(([x, y], i) =>
    circ(ctx, x, y, 5.5, baubles[i % 4]));
  if (!changed.has("pine-star")) {
    const sx2 = 86, sy2 = 164;
    const g = ctx.createRadialGradient(sx2, sy2, 2, sx2, sy2, 30);
    g.addColorStop(0, "rgba(255,217,77,.75)"); g.addColorStop(1, "rgba(255,217,77,0)");
    ctx.fillStyle = g; ctx.fillRect(sx2 - 32, sy2 - 32, 64, 64);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 ? 7 : 16;
      pts.push([sx2 + Math.cos(a) * rad, sy2 + Math.sin(a) * rad]);
    }
    poly(ctx, pts, "#ffd94d");
  }
  // snowman — scarf tell
  ell(ctx, 150, 392, 42, 10, "rgba(160,190,220,.55)");
  circ(ctx, 150, 362, 34, "#ffffff");
  circ(ctx, 150, 312, 25, "#ffffff");
  circ(ctx, 150, 272, 19, "#ffffff");
  ctx.strokeStyle = "rgba(160,190,220,.8)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(150, 362, 34, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(150, 312, 25, 0, TAU); ctx.stroke();
  rr(ctx, 128, 246, 44, 9, 4, "#33424f");
  rr(ctx, 136, 218, 28, 30, 4, "#33424f");
  rr(ctx, 136, 238, 28, 8, 3, "#d64541");
  circ(ctx, 143, 268, 2.8, "#22303c"); circ(ctx, 157, 268, 2.8, "#22303c");
  poly(ctx, [[150, 272], [176, 277], [150, 280]], "#f28c28");
  ctx.strokeStyle = "#22303c"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(150, 280, 8, 0.25, Math.PI - 0.25); ctx.stroke();
  const scarf = changed.has("snowman-scarf") ? "#1d8a99" : "#d64541";
  rr(ctx, 128, 290, 44, 13, 6, scarf);
  rr(ctx, 160, 300, 13, 30, 5, scarf);
  line(ctx, 161, 322, 172, 322, "#fff3d6", 3.4);
  circ(ctx, 150, 322, 3.6, "#33424f"); circ(ctx, 150, 340, 3.6, "#33424f");
  line(ctx, 128, 312, 94, 288, "#7a5230", 4.4);
  line(ctx, 104, 296, 92, 282, "#7a5230", 3.4);
  line(ctx, 174, 310, 206, 292, "#7a5230", 4.4);
  line(ctx, 196, 298, 208, 284, "#7a5230", 3.4);
  // sled — colour tell
  const sled = changed.has("sled-colour") ? "#3f7fbf" : "#d64541";
  ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 4.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(196, 388); ctx.lineTo(282, 388);
  ctx.quadraticCurveTo(298, 388, 296, 374); ctx.stroke();
  line(ctx, 214, 388, 214, 372, "#8a5a34", 4.4);
  line(ctx, 262, 388, 262, 372, "#8a5a34", 4.4);
  for (let i = 0; i < 4; i++) rr(ctx, 202 + i * 4, 356 + i * 5, 84 - i * 6, 7, 3.5, sled);
  ctx.strokeStyle = "#5a4632"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(286, 366); ctx.quadraticCurveTo(306, 358, 314, 368); ctx.stroke();
  ell(ctx, 240, 398, 56, 7, "rgba(160,190,220,.5)");
  // fence + footprints
  for (const fx of [24, 52, 80]) { rr(ctx, fx, 372, 8, 34, 3, "#a9743f"); ell(ctx, fx + 4, 372, 7, 4, "#ffffff"); }
  line(ctx, 18, 384, 94, 384, "#96683a", 5);
  ctx.fillStyle = "rgba(140,175,210,.7)";
  for (const [x, y] of [[330, 404], [306, 396], [284, 404]]) ell(ctx, x, y, 7, 3.6, "rgba(140,175,210,.7)", 0.3);
  // falling snow
  ctx.fillStyle = "rgba(255,255,255,.9)";
  for (let i = 0; i < 46; i++) {
    const x = ((i * 97 + Math.sin(t + i) * 14) % 560 + 560) % 560;
    const y = ((i * 61 + t * (16 + (i % 5) * 5)) % 420 + 420) % 420;
    circ(ctx, x, y, 1.6 + (i % 3) * 0.8, "rgba(255,255,255,.9)");
  }
}

const PAINTERS = { harbour: paintHarbour, cafe: paintCafe, market: paintMarket, cabin: paintCabin };

export function paintScene(ctx, levelId, changed, t) {
  ctx.clearRect(0, 0, 560, 420);
  PAINTERS[levelId](ctx, changed, t);
}
