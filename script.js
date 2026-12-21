const DURATION = 2 * 3600 + 21 * 60 + 33;
const START = 3 * 60 + 15;

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("#nav-links");
const demoToggle = document.querySelector("#demo-toggle");
const copyBtn = document.querySelector("#copy-overlay");

let current = START;
let paused = true;
let lastTick = performance.now();

function pad(value) {
  return String(value).padStart(2, "0");
}

function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatRemaining(totalSeconds) {
  return `-${formatTime(Math.max(0, DURATION - totalSeconds))}`;
}

function setPlayhead(fill, head, seconds) {
  const pct = Math.max(0, Math.min(100, (seconds / DURATION) * 100));
  if (fill) fill.style.width = `${pct}%`;
  if (head) head.style.left = `${pct}%`;
}

function render() {
  const elapsed = formatTime(current);
  const total = formatTime(DURATION);
  const clock = `${elapsed} / ${total}`;
  const remaining = formatRemaining(current);

  setPlayhead(document.querySelector("#hero-fill"), document.querySelector("#hero-head"), current);
  setPlayhead(document.querySelector("#demo-fill"), null, current);
  setPlayhead(document.querySelector("#demo-overlay-fill"), document.querySelector("#demo-overlay-head"), current);

  const heroTime = document.querySelector("#hero-time");
  const demoClock = document.querySelector("#demo-clock");
  const demoTime = document.querySelector("#demo-overlay-time");
  const demoRem = document.querySelector("#demo-overlay-rem");
  const demoTc = document.querySelector("#demo-overlay-tc");
  if (heroTime) heroTime.textContent = clock;
  if (demoClock) demoClock.textContent = clock;
  if (demoTime) demoTime.textContent = clock;
  if (demoRem) demoRem.textContent = remaining;
  if (demoTc) demoTc.textContent = `TC ${elapsed}:00`;

  document.querySelector("#hero-overlay")?.classList.toggle("is-paused", paused);
  document.querySelector("#demo-overlay")?.classList.toggle("is-paused", paused);
  if (demoToggle) demoToggle.textContent = paused ? "Play demo" : "Pause demo";
  const demoStatus = document.querySelector("#demo-status");
  if (demoStatus) demoStatus.textContent = paused ? "Paused" : "Playing";
}

function tick(now) {
  const delta = (now - lastTick) / 1000;
  lastTick = now;
  if (!paused) {
    current += delta;
    if (current >= DURATION) current = START;
  }
  render();
  requestAnimationFrame(tick);
}

navToggle?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

demoToggle?.addEventListener("click", () => {
  paused = !paused;
  render();
});

copyBtn?.addEventListener("click", async () => {
  const field = document.querySelector("#overlay-url");
  const url = field?.value ?? "";
  let copied = false;
  try {
    await navigator.clipboard.writeText(url);
    copied = true;
  } catch {
    const area = document.createElement("textarea");
    area.value = url;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    copied = document.execCommand("copy");
    area.remove();
  }
  if (!copied) field?.select();
  copyBtn.textContent = copied ? "Copied" : "Select the URL";
  setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
});

render();
requestAnimationFrame(tick);
