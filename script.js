const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let w = 0, h = 0, centerX = 0, centerY = 0;

function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  centerX = w >> 1;
  centerY = h >> 1;
}
resize();
window.addEventListener("resize", resize);

// Oscillation
let t = 0;
let currentRadius = 0;

// FIXED RADII (literal)
const BASE = 90;
const AMP  = 55;

// Dynamic target radius (difficulty)
let targetRadius = 120;

// Scoring
let runScore = 0;
let bestScore = 0;

// State
let holding = false;
let flashColor = null;
let flashTimer = 0;

// Halo pulse
let haloRadius = 0;
let haloActive = false;

// Score pulse
let scorePulse = 0;
let scorePulseActive = false;

const bestDisplay = document.getElementById("bestDisplay");
const lastDisplay = document.getElementById("lastDisplay");

// INPUT

function onHoldStart() {
  holding = true;
}

function onHoldEnd() {
  if (!holding) return;
  holding = false;

  const diff = Math.abs(currentRadius - targetRadius);
  const maxDiff = AMP;

  let accuracy = maxDiff - diff;
  if (accuracy < 0) accuracy = 0;

  let score = (accuracy * 100) / maxDiff | 0;

  let flash = "#333";
  let gained = 0;

  if (score > 95) {
    flash = "white";
    gained = 100;
    haloActive = true;
    haloRadius = 0;
    scorePulseActive = true;
    scorePulse = 0;
  } else if (score > 70) {
    flash = "#B7E3C0";
    gained = 60;
    scorePulseActive = true;
    scorePulse = 0;
  } else if (score > 40) {
    flash = "#8FB7D9";
    gained = 30;
  } else {
    runScore = 0;
    updateUI();
    flashColor = "#333";
    flashTimer = 12;
    lastDisplay.classList.remove("last-glow");
    return;
  }

  runScore += gained;

  if (runScore > bestScore) {
    bestScore = runScore;
    haloActive = true;
    haloRadius = 0;
  }

  updateUI();

  flashColor = flash;
  flashTimer = 12;

  if (gained >= 60) {
    lastDisplay.classList.add("last-glow");
  } else {
    lastDisplay.classList.remove("last-glow");
  }
}

window.addEventListener("mousedown", onHoldStart);
window.addEventListener("mouseup", onHoldEnd);
window.addEventListener("mouseleave", onHoldEnd);

window.addEventListener("touchstart", e => {
  e.preventDefault();
  onHoldStart();
}, { passive: false });

window.addEventListener("touchend", e => {
  e.preventDefault();
  onHoldEnd();
}, { passive: false });

// UI

function updateUI() {
  bestDisplay.textContent = `Best: ${bestScore}`;
  lastDisplay.textContent = runScore;

  if (bestScore >= 10000) {
    bestDisplay.style.color = "#E8DFAF";
  } else if (bestScore >= 1000) {
    bestDisplay.style.color = "#8CCFA3";
  } else if (bestScore >= 100) {
    bestDisplay.style.color = "#B7E3C0";
  } else {
    bestDisplay.style.color = "#ffffffcc";
  }
}

// LOOP

function update() {
  t += 0.03;

  // Oscillation
  currentRadius = BASE + Math.sin(t) * AMP;

  // Difficulty tiers
  if (runScore >= 10000) {
    targetRadius = 90;
  } else if (runScore >= 1000) {
    targetRadius = 105;
  } else {
    targetRadius = 120;
  }

  if (flashTimer > 0) flashTimer--;

  // Halo pulse
  if (haloActive) {
    haloRadius += 4;
    if (haloRadius > 140) haloActive = false;
  }

  // Score pulse
  if (scorePulseActive) {
    scorePulse += 1;
    if (scorePulse > 8) scorePulseActive = false;
  }

  draw();
  requestAnimationFrame(update);
}

function draw() {
  ctx.clearRect(0, 0, w, h);

  // Halo pulse
  if (haloActive) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, haloRadius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255," + (1 - haloRadius / 140) + ")";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // APPROACH GLOW (subtle brightness when close)
  let glow = 0;
  const approachDiff = Math.abs(currentRadius - targetRadius);
  if (approachDiff < 12) glow = 0.12;
  else if (approachDiff < 25) glow = 0.06;

  // Target ring
  ctx.beginPath();
  ctx.arc(centerX, centerY, targetRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255," + (0.13 + glow) + ")";
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Oscillating circle
  ctx.beginPath();
  ctx.arc(centerX, centerY, currentRadius, 0, Math.PI * 2);

  if (flashTimer > 0 && flashColor) {
    ctx.strokeStyle = flashColor;
  } else if (holding) {
    ctx.strokeStyle = "#B7E3C0";
  } else {
    ctx.strokeStyle = "#cccccc";
  }

  ctx.lineWidth = holding ? 5 : 3;
  ctx.stroke();

  // SCORE PULSE (run number grows slightly)
  if (scorePulseActive) {
    lastDisplay.style.transform = "translateX(-50%) scale(1.12)";
  } else {
    lastDisplay.style.transform = "translateX(-50%) scale(1)";
  }
}

update();