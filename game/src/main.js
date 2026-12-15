// main.js — Twin Tales game flow: two painted panels, one ticking clock.
// Click a difference in either picture; find them all before time runs out.
import { LEVELS, PANEL_W, PANEL_H } from "./scenes.js";
import { paintScene } from "./paint.js";
import {
  playFind, playMiss, playHint, playTick, playWin, playLose, playClick,
  setMuted, isMuted, unlockAudio,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = [
  { canvas: $("panel-left"), twin: false },
  { canvas: $("panel-right"), twin: true },
];
for (const panel of panels) {
  panel.ctx = panel.canvas.getContext("2d");
  panel.scene = document.createElement("canvas");
  panel.scene.width = PANEL_W;
  panel.scene.height = PANEL_H;
  panel.sceneCtx = panel.scene.getContext("2d");
}

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const game = {
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  foundAt: new Map(),
  timeLeft: 0,
  score: 0,
  totalScore: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintId: null,
  hintUntil: 0,
  streak: 0,
  lastFindAt: -99,
  wrongMarks: [],
  floaters: [],
  confetti: [],
  state: "playing", // playing | paused | won | lost
  mouse: null,      // { panel, x, y }
  magnifierHeld: false,
  magnifierLocked: false,
  crosshair: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  completed: new Set(),
  lastTickSecond: -1,
  startedAt: performance.now(),
};
try {
  game.completed = new Set(JSON.parse(localStorage.getItem("twin-tales-done") ?? "[]"));
} catch { /* private mode: progress just will not persist */ }

function remaining() {
  return game.level.differences.filter((d) => !game.found.has(d.id));
}
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function setMessage(text) { $("message").textContent = text; }
let toastTimer = 0;
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 1900);
}

/* ---------------- level setup ---------------- */
function buildLevelPicker() {
  const picker = $("level-picker");
  picker.innerHTML = "";
  LEVELS.forEach((level, i) => {
    const btn = document.createElement("button");
    btn.className = "level-dot" + (i === game.levelIndex ? " active" : "");
    btn.innerHTML = `${i + 1}. ${level.name}${game.completed.has(level.id) ? ' <span class="done">✓</span>' : ""}`;
    btn.title = `${level.tagline} · ${level.differences.length} differences`;
    btn.addEventListener("click", () => { unlockAudio(); playClick(); startLevel(i); });
    picker.appendChild(btn);
  });
}

function startLevel(index) {
  game.levelIndex = index;
  game.level = LEVELS[index];
  game.found = new Set();
  game.foundAt = new Map();
  game.timeLeft = game.level.seconds;
  game.score = 0;
  game.mistakes = 0;
  game.hintsLeft = game.level.hints;
  game.hintId = null;
  game.streak = 0;
  game.lastFindAt = -99;
  game.wrongMarks = [];
  game.floaters = [];
  game.confetti = [];
  game.state = "playing";
  game.lastTickSecond = -1;
  $("overlay").hidden = true;
  $("btn-pause").textContent = "❚❚ Pause";
  buildLevelPicker();
  setMessage(game.level.intro + " A wrong click costs 5 seconds!");
  updateHud();
}

function updateHud() {
  const total = game.level.differences.length;
  const left = total - game.found.size;
  $("level-name").textContent = game.level.name;
  $("level-sub").textContent = game.level.tagline;
  $("remaining-count").textContent = left;
  $("found-count").textContent = `found ${game.found.size} of ${total}`;
  $("timer-text").textContent = fmtTime(game.timeLeft);
  $("timer-fill").style.width = `${Math.max(0, (game.timeLeft / game.level.seconds) * 100)}%`;
  $("hud-timer").classList.toggle("danger", game.timeLeft <= 15 && game.state === "playing");
  $("score-text").textContent = (game.totalScore + game.score).toLocaleString("en-US");
  $("mistakes-text").textContent = `mistakes ${game.mistakes}`;
  $("hint-count").textContent = game.hintsLeft > 0 ? `${game.hintsLeft} left · H` : "none left";
  $("btn-hint").disabled = game.hintsLeft <= 0 || game.state !== "playing";
  $("streak-label").textContent = game.streak >= 2
    ? `🔥 streak ×${game.streak} — keep going!`
    : left === 1 ? "just one more hiding…" : "click either picture";
  const pips = $("pips");
  pips.innerHTML = "";
  game.level.differences.forEach((d) => {
    const pip = document.createElement("span");
    pip.className = "pip" + (game.found.has(d.id) ? " found" : "");
    pip.textContent = "✓";
    pips.appendChild(pip);
  });
}

/* ---------------- guessing ---------------- */
function guess(panelIndex, x, y) {
  if (game.state !== "playing") return;
  unlockAudio();
  const now = performance.now() / 1000;
  const hit = remaining().find((d) => Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    game.found.add(hit.id);
    game.foundAt.set(hit.id, now);
    game.streak = now - game.lastFindAt <= 7 ? game.streak + 1 : 1;
    game.lastFindAt = now;
    const points = 100 + (game.streak - 1) * 25;
    game.score += points;
    if (game.hintId === hit.id) game.hintId = null;
    game.floaters.push({ panel: panelIndex, x: hit.x, y: hit.y - 30, text: `+${points}`, born: now });
    playFind(game.streak);
    toast(`✓ ${hit.label}`);
    const left = remaining().length;
    setMessage(left > 0
      ? `${hit.label}. ${left} still hiding…`
      : `${hit.label}. That was the last one!`);
    updateHud();
    if (left === 0) winLevel();
  } else {
    const already = game.level.differences.some(
      (d) => game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { setMessage("You already found that one — keep hunting!"); return; }
    game.mistakes += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMarks.push({ panel: panelIndex, x, y, born: now });
    playMiss();
    toast("✗ Not there — minus 5 seconds");
    setMessage("No difference there. The clock took 5 seconds for that!");
    updateHud();
    if (game.timeLeft <= 0) loseLevel();
  }
}

function useHint() {
  if (game.state !== "playing" || game.hintsLeft <= 0) return;
  unlockAudio();
  const left = remaining();
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintId = pick.id;
  game.hintUntil = performance.now() / 1000 + 2.8;
  playHint();
  toast("💡 Look inside the dashed ring!");
  setMessage("A hint! Follow the pulsing ring before it fades.");
  updateHud();
}

function winLevel() {
  game.state = "won";
  const bonus = Math.ceil(game.timeLeft) * 10;
  game.score += bonus;
  game.totalScore += game.score;
  game.score = 0;
  game.completed.add(game.level.id);
  try { localStorage.setItem("twin-tales-done", JSON.stringify([...game.completed])); } catch { /* ignore */ }
  playWin();
  spawnConfetti();
  buildLevelPicker();
  updateHud();
  const stars = game.mistakes <= 1 ? 3 : game.mistakes <= 4 ? 2 : 1;
  const last = game.levelIndex === LEVELS.length - 1;
  setTimeout(() => showOverlay({
    stars,
    title: last ? "You finished Twin Tales!" : `${game.level.name} complete!`,
    text: last
      ? "Every twin, untwinned. You have a truly eagle eye."
      : "Every difference found. The twin gives up its secrets.",
    stats: [
      [fmtTime(game.timeLeft), "time to spare"],
      [`+${bonus}`, "time bonus"],
      [game.mistakes, "mistakes"],
    ],
    nextLabel: last ? "Play again from Level 1" : "Next scene →",
  }), shotMode ? 0 : 1100);
}

function loseLevel() {
  game.state = "lost";
  game.totalScore += game.score;
  game.score = 0;
  playLose();
  updateHud();
  const left = remaining().length;
  showOverlay({
    stars: 0,
    title: "Time's up!",
    text: `${left} difference${left === 1 ? "" : "s"} stayed hidden — the dashed rings show where.`,
    stats: [
      [`${game.found.size}/${game.level.differences.length}`, "found"],
      [game.mistakes, "mistakes"],
      [game.totalScore.toLocaleString("en-US"), "total score"],
    ],
    nextLabel: "Try this scene again",
  });
}

function showOverlay({ stars, title, text, stats, nextLabel }) {
  $("overlay-stars").textContent = "★★★☆☆☆".slice(3 - stars, 6 - stars);
  $("overlay-stars").style.color = stars ? "" : "#c9b98d";
  $("overlay-title").textContent = title;
  $("overlay-text").textContent = text;
  $("overlay-stats").innerHTML = stats
    .map(([value, label]) => `<div><b>${value}</b><span>${label}</span></div>`).join("");
  $("btn-next").textContent = nextLabel;
  $("overlay").hidden = false;
}

function spawnConfetti() {
  const colours = ["#e4572e", "#f2a541", "#2e9e5b", "#3f9db8", "#e56b8a", "#ffd94d"];
  for (let i = 0; i < 130; i++) {
    game.confetti.push({
      panel: i % 2,
      x: Math.random() * PANEL_W,
      y: -20 - Math.random() * 180,
      vx: (Math.random() - 0.5) * 46,
      vy: 92 + Math.random() * 110,
      size: 5 + Math.random() * 7,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 7,
      colour: colours[i % colours.length],
    });
  }
}

/* ---------------- drawing ---------------- */
function drawMarker(ctx, d, now) {
  const age = now - (game.foundAt.get(d.id) ?? now);
  const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
  const r = Math.min(34, Math.max(24, d.r)) * pop;
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#2e9e5b"; ctx.lineWidth = 4; ctx.stroke();
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = "#2e9e5b"; ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 5, by + 0.5); ctx.lineTo(bx - 1.6, by + 4); ctx.lineTo(bx + 5.4, by - 4);
  ctx.stroke();
}

function drawPanel(panel, panelIndex, now, sceneTime) {
  const { ctx } = panel;
  const changed = panel.twin
    ? new Set(game.level.differences.map((d) => d.id))
    : new Set();
  paintScene(panel.sceneCtx, game.level.id, changed, sceneTime);
  ctx.drawImage(panel.scene, 0, 0);

  // hint ring on both pictures
  if (game.hintId && now < game.hintUntil && game.state === "playing") {
    const d = game.level.differences.find((item) => item.id === game.hintId);
    if (d && !game.found.has(d.id)) {
      const pulse = 1 + Math.sin(now * 7) * 0.13;
      ctx.beginPath(); ctx.arc(d.x, d.y, 40 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 7;
      ctx.setLineDash([11, 9]); ctx.lineDashOffset = -now * 34; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, 40 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#f2a541"; ctx.lineWidth = 4; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // revealed answers after a loss
  if (game.state === "lost") {
    for (const d of remaining()) {
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(34, Math.max(24, d.r)), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 6;
      ctx.setLineDash([8, 7]); ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(34, Math.max(24, d.r)), 0, Math.PI * 2);
      ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 3.6; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const d of game.level.differences) {
    if (game.found.has(d.id)) drawMarker(ctx, d, now);
  }
  // wrong-click crosses
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.born < 0.85);
  for (const mark of game.wrongMarks) {
    if (mark.panel !== panelIndex) continue;
    const age = now - mark.born;
    const s = 13 * (1 + Math.max(0, 0.3 - age));
    ctx.strokeStyle = `rgba(217,43,43,${1 - age / 0.85})`;
    ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s); ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s); ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
  }
  // floating score text
  game.floaters = game.floaters.filter((f) => now - f.born < 1.15);
  for (const floater of game.floaters) {
    if (floater.panel !== panelIndex) continue;
    const age = now - floater.born;
    ctx.font = "900 24px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.9)";
    const y = floater.y - age * 42;
    ctx.strokeText(floater.text, floater.x, y);
    ctx.fillStyle = "#1f7040";
    ctx.fillText(floater.text, floater.x, y);
  }
  // confetti
  for (const piece of game.confetti) {
    if (piece.panel !== panelIndex) continue;
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rot);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    ctx.restore();
  }
  // keyboard crosshair
  if (game.crosshair.visible && game.crosshair.panel === panelIndex && game.state === "playing") {
    const { x, y } = game.crosshair;
    ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 27, y); ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y); ctx.lineTo(x + 27, y);
    ctx.moveTo(x, y - 27); ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 27);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#e4572e"; ctx.fill();
  }
  // magnifier lens
  const lensOn = (game.magnifierHeld || game.magnifierLocked) &&
    game.mouse && game.mouse.panel === panelIndex && game.state === "playing";
  if (lensOn) {
    const { x, y } = game.mouse;
    const R = 76, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panel.scene,
      x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
      x - R, y - R, R * 2, R * 2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.strokeStyle = "#22303c"; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, R - 4, 0, Math.PI * 2);
    ctx.strokeStyle = "#f2a541"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "rgba(228,87,46,.85)"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y);
    ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14);
    ctx.stroke();
    line2(ctx, x + R * 0.68, y + R * 0.68, x + R * 0.68 + 30, y + R * 0.68 + 30);
  }
  if (game.state === "paused") {
    ctx.fillStyle = "rgba(20,38,44,.62)";
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.fillStyle = "#fdf6e9";
    ctx.font = "900 40px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("❚❚ Paused", PANEL_W / 2, PANEL_H / 2);
    ctx.font = "700 16px 'Trebuchet MS', sans-serif";
    ctx.fillText("press P to keep hunting", PANEL_W / 2, PANEL_H / 2 + 34);
  }
}
function line2(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = "#22303c"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

/* ---------------- main loop ---------------- */
let lastFrame = performance.now();
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (game.state === "playing" && !shotMode) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      playTick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      updateHud();
      loseLevel();
    } else if (Math.floor(now * 4) !== Math.floor((now - dt) * 4)) {
      updateHud();
    }
  }
  for (const piece of game.confetti) {
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.rot += piece.vr * dt;
    piece.vx += Math.sin(now * 3 + piece.y * 0.05) * 22 * dt;
  }
  game.confetti = game.confetti.filter((p) => p.y < PANEL_H + 30);
  const sceneTime = shotMode ? 2.35 : (nowMs - game.startedAt) / 1000;
  panels.forEach((panel, i) => drawPanel(panel, i, shotMode ? 1000 : now, sceneTime));
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}
panels.forEach((panel, i) => {
  panel.canvas.addEventListener("pointermove", (event) => {
    const point = panelPoint(event, panel.canvas);
    game.mouse = { panel: i, ...point };
    game.crosshair.visible = false;
  });
  panel.canvas.addEventListener("pointerleave", () => {
    if (game.mouse?.panel === i) game.mouse = null;
  });
  panel.canvas.addEventListener("click", (event) => {
    const point = panelPoint(event, panel.canvas);
    guess(i, point.x, point.y);
  });
});

function togglePause() {
  if (game.state === "playing") {
    game.state = "paused";
    $("btn-pause").textContent = "▶ Resume";
  } else if (game.state === "paused") {
    game.state = "playing";
    $("btn-pause").textContent = "❚❚ Pause";
  }
  updateHud();
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (event.key === "Shift") game.magnifierHeld = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "tab", " "].includes(key)) {
    event.preventDefault();
  }
  const step = event.altKey ? 4 : 15;
  const cross = game.crosshair;
  if (key.startsWith("arrow")) {
    cross.visible = true;
    if (key === "arrowleft") cross.x = Math.max(8, cross.x - step);
    if (key === "arrowright") cross.x = Math.min(PANEL_W - 8, cross.x + step);
    if (key === "arrowup") cross.y = Math.max(8, cross.y - step);
    if (key === "arrowdown") cross.y = Math.min(PANEL_H - 8, cross.y + step);
  } else if (key === "tab") {
    cross.panel = cross.panel === 0 ? 1 : 0;
    cross.visible = true;
  } else if (key === "enter" || key === " ") {
    if (game.state === "playing") guess(cross.panel, cross.x, cross.y);
    else if (!$("overlay").hidden) $("btn-next").click();
  } else if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "r") startLevel(game.levelIndex);
  else if (key === "z") {
    game.magnifierLocked = !game.magnifierLocked;
    toast(game.magnifierLocked ? "🔍 Magnifier on" : "Magnifier off");
  } else if (key === "m") toggleSound();
  else if (["1", "2", "3", "4"].includes(key)) startLevel(Number(key) - 1);
});
window.addEventListener("keyup", (event) => {
  if (event.key === "Shift") game.magnifierHeld = false;
});

function toggleSound() {
  setMuted(!isMuted());
  $("btn-sound").classList.toggle("off", isMuted());
  $("btn-sound").textContent = isMuted() ? "♪ Muted" : "♪ Sound";
  if (!isMuted()) playClick();
}
$("btn-hint").addEventListener("click", useHint);
$("btn-pause").addEventListener("click", () => { unlockAudio(); togglePause(); });
$("btn-restart").addEventListener("click", () => { unlockAudio(); playClick(); startLevel(game.levelIndex); });
$("btn-sound").addEventListener("click", () => { unlockAudio(); toggleSound(); });
$("btn-again").addEventListener("click", () => startLevel(game.levelIndex));
$("btn-next").addEventListener("click", () => {
  if (game.state === "lost") startLevel(game.levelIndex);
  else startLevel((game.levelIndex + 1) % LEVELS.length);
});

/* ---------------- screenshot presets (real renders, mid-hunt) ---------------- */
const SHOT_PRESETS = {
  cover: { level: 0, found: 3, timeLeft: 84, score: 375, mistakes: 1, streak: 2 },
  cafe: { level: 1, found: 4, timeLeft: 63, score: 525, mistakes: 1, streak: 3 },
  market: { level: 2, found: 5, timeLeft: 47, score: 650, mistakes: 2, streak: 2, hint: true },
  cabin: { level: 3, found: 8, timeLeft: 29, score: 950, mistakes: 1, streak: 4 },
};
function applyShotPreset(name) {
  const preset = SHOT_PRESETS[name];
  if (!preset) return;
  startLevel(preset.level);
  const now = 1000;
  game.level.differences.slice(0, preset.found).forEach((d, i) => {
    game.found.add(d.id);
    game.foundAt.set(d.id, now - 20 + i);
  });
  game.timeLeft = preset.timeLeft;
  game.score = preset.score;
  game.mistakes = preset.mistakes;
  game.streak = preset.streak;
  game.hintsLeft = preset.hint ? 2 : 3;
  if (preset.hint) {
    game.hintId = remaining()[0]?.id ?? null;
    game.hintUntil = now + 999;
  }
  const left = remaining().length;
  setMessage(`${left} differences still hiding in ${game.level.name} — can you spot them?`);
  updateHud();
}

startLevel(0);
if (shotMode) applyShotPreset(shotMode);
requestAnimationFrame(frame);
