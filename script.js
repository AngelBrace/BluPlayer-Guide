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

const playheadMock = document.querySelector("#playhead-mock");
const playheadEdit = document.querySelector("#playhead-edit");
const playheadReset = document.querySelector("#playhead-reset");
const playheadResize = document.querySelector("#playhead-resize");
const playheadHint = document.querySelector("#playhead-hint");
const playheadDefaults = {
  width: 420,
  height: 168,
  pieces: {
    banner: { left: 16, top: 28, width: 250, height: 52 },
    cover: { left: 278, top: 28, width: 52, height: 52 },
    text: { left: 16, top: 92, width: 180, height: 52 },
    clock: { left: 210, top: 92, width: 190, height: 52 }
  }
};

function applyPlayheadPiece(name, box) {
  const piece = playheadMock?.querySelector(`[data-piece="${name}"]`);
  if (!piece) return;
  piece.style.left = `${box.left}px`;
  piece.style.top = `${box.top}px`;
  piece.style.width = `${box.width}px`;
  piece.style.height = `${box.height}px`;
}

function resetPlayheadMock() {
  if (!playheadMock) return;
  playheadMock.style.width = `${playheadDefaults.width}px`;
  playheadMock.style.height = `${playheadDefaults.height}px`;
  Object.entries(playheadDefaults.pieces).forEach(([name, box]) => applyPlayheadPiece(name, box));
  playheadMock.classList.remove("is-editing");
  if (playheadEdit) playheadEdit.textContent = "Edit layout";
  if (playheadHint) playheadHint.textContent = "Drag the purple corner to resize the window. The pieces stay the same size.";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

playheadEdit?.addEventListener("click", () => {
  const editing = playheadMock.classList.toggle("is-editing");
  playheadEdit.textContent = editing ? "Finish editing" : "Edit layout";
  if (playheadHint) {
    playheadHint.textContent = editing
      ? "Drag a labeled piece to move it, or drag its purple corner to resize it."
      : "Drag the purple corner to resize the window. The pieces stay the same size.";
  }
});

playheadReset?.addEventListener("click", resetPlayheadMock);

playheadMock?.querySelectorAll(".playhead-piece").forEach((piece) => {
  const handle = document.createElement("span");
  handle.className = "playhead-piece-handle";
  piece.appendChild(handle);

  piece.addEventListener("pointerdown", (event) => {
    if (!playheadMock.classList.contains("is-editing")) return;
    if (event.target === handle) return;
    event.preventDefault();
    const startX = event.clientX;
    const startY = event.clientY;
    const startLeft = piece.offsetLeft;
    const startTop = piece.offsetTop;
    piece.setPointerCapture(event.pointerId);

    function onMove(moveEvent) {
      const maxLeft = playheadMock.clientWidth - piece.offsetWidth;
      const maxTop = playheadMock.clientHeight - piece.offsetHeight - 16;
      piece.style.left = `${clamp(startLeft + moveEvent.clientX - startX, 0, Math.max(0, maxLeft))}px`;
      piece.style.top = `${clamp(startTop + moveEvent.clientY - startY, 22, Math.max(22, maxTop))}px`;
    }

    function onUp() {
      piece.removeEventListener("pointermove", onMove);
      piece.removeEventListener("pointerup", onUp);
    }

    piece.addEventListener("pointermove", onMove);
    piece.addEventListener("pointerup", onUp);
  });

  handle.addEventListener("pointerdown", (event) => {
    if (!playheadMock.classList.contains("is-editing")) return;
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startY = event.clientY;
    const startWidth = piece.offsetWidth;
    const startHeight = piece.offsetHeight;
    handle.setPointerCapture(event.pointerId);

    function onMove(moveEvent) {
      const maxWidth = playheadMock.clientWidth - piece.offsetLeft;
      const maxHeight = playheadMock.clientHeight - piece.offsetTop - 16;
      piece.style.width = `${clamp(startWidth + moveEvent.clientX - startX, 48, Math.max(48, maxWidth))}px`;
      piece.style.height = `${clamp(startHeight + moveEvent.clientY - startY, 36, Math.max(36, maxHeight))}px`;
    }

    function onUp() {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
    }

    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
  });
});

playheadResize?.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  const startX = event.clientX;
  const startY = event.clientY;
  const startWidth = playheadMock.offsetWidth;
  const startHeight = playheadMock.offsetHeight;
  playheadResize.setPointerCapture(event.pointerId);

  function onMove(moveEvent) {
    const stageWidth = playheadMock.parentElement?.clientWidth ?? 560;
    playheadMock.style.width = `${clamp(startWidth + moveEvent.clientX - startX, 280, Math.min(560, stageWidth))}px`;
    playheadMock.style.height = `${clamp(startHeight + moveEvent.clientY - startY, 150, 280)}px`;
  }

  function onUp() {
    playheadResize.removeEventListener("pointermove", onMove);
    playheadResize.removeEventListener("pointerup", onUp);
  }

  playheadResize.addEventListener("pointermove", onMove);
  playheadResize.addEventListener("pointerup", onUp);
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
