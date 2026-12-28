(function () {
  function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) =>
      Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return (
      "#" +
      [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, "0")).join("")
    );
  }

  function hexToHsl(hex) {
    let clean = (hex || "#000000").replace("#", "").trim();
    if (clean.length === 3) clean = clean.split("").map((c) => c + c).join("");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { h: 0, s: 80, l: 50 };
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h *= 60;
    }
    return { h, s: s * 100, l: l * 100 };
  }

  const PRESETS = [
    "#18181b", "#fafafa", "#b91c1c", "#1e3a5f",
    "#166534", "#b45309", "#475569", "#5c3d2e",
  ];

  let activeInput = null;
  let state = { h: 0, s: 84, l: 50 };

  // Buat backdrop & modal sekali saja
  const backdrop = document.createElement("div");
  backdrop.className = "cw-backdrop is-hidden";

  const modal = document.createElement("div");
  modal.className = "cw-modal is-hidden";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-label", "Pilih Warna");
  modal.innerHTML = `
    <div class="cw-handle" aria-hidden="true"></div>
    <div class="cw-head">
      <strong>Pilih Warna</strong>
      <button type="button" class="cw-close" aria-label="Tutup">×</button>
    </div>
    <div class="cw-wheel-wrap">
      <canvas class="cw-canvas" width="240" height="240"></canvas>
      <div class="cw-knob" aria-hidden="true"></div>
    </div>
    <div class="cw-light-row">
      <span>Kecerahan</span>
      <input type="range" class="cw-light-slider" min="0" max="100" value="50" />
    </div>
    <div class="cw-presets">
      ${PRESETS.map(
        (c) => `<button type="button" class="cw-swatch" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`
      ).join("")}
    </div>
    <div class="cw-preview-row">
      <div class="cw-preview-chip"></div>
      <input type="text" class="cw-hex-input" maxlength="7" placeholder="#000000" aria-label="Kode HEX" />
    </div>
    <div class="cw-actions">
      <button type="button" class="cw-btn cw-btn-cancel">Batal</button>
      <button type="button" class="cw-btn cw-btn-apply">Pakai Warna</button>
    </div>
  `;
  document.body.append(backdrop, modal);

  const canvas = modal.querySelector(".cw-canvas");
  const ctx = canvas.getContext("2d");
  const knob = modal.querySelector(".cw-knob");
  const wheelWrap = modal.querySelector(".cw-wheel-wrap");
  const lightSlider = modal.querySelector(".cw-light-slider");
  const previewChip = modal.querySelector(".cw-preview-chip");
  const hexInput = modal.querySelector(".cw-hex-input");

  function drawWheel() {
    const size = canvas.width;
    const r = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Hue ring
    for (let angle = 0; angle < 360; angle += 1) {
      const start = ((angle - 1) * Math.PI) / 180;
      const end = ((angle + 1) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.arc(r, r, r, start, end);
      ctx.closePath();
      ctx.fillStyle = `hsl(${angle}, 100%, 50%)`;
      ctx.fill();
    }

    // Saturation white radial center
    const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(r, r, r, 0, Math.PI * 2);
    ctx.fill();

    // Dark overlay based on lightness
    if (state.l < 50) {
      const darkAlpha = (50 - state.l) / 50;
      ctx.fillStyle = `rgba(0,0,0,${darkAlpha})`;
      ctx.beginPath();
      ctx.arc(r, r, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function syncUI(fromHex = false) {
    const hex = hslToHex(state.h, state.s, state.l);
    previewChip.style.background = hex;
    knob.style.background = hex;
    if (!fromHex) hexInput.value = hex.toUpperCase();
    lightSlider.value = Math.round(state.l);

    const rad = (state.h * Math.PI) / 180;
    const dist = (state.s / 100) * 50; // % of radius
    knob.style.left = `${50 + Math.cos(rad) * dist}%`;
    knob.style.top = `${50 + Math.sin(rad) * dist}%`;
  }

  function pickFromEvent(e) {
    const rect = wheelWrap.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = pt.clientX - cx;
    const dy = pt.clientY - cy;
    const maxR = rect.width / 2;
    const dist = Math.min(maxR, Math.hypot(dx, dy));
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    state.h = deg;
    state.s = (dist / maxR) * 100;
    if (state.l === 0 || state.l === 100) state.l = 50;
    drawWheel();
    syncUI();
  }

  let dragging = false;
  wheelWrap.addEventListener("mousedown", (e) => { dragging = true; pickFromEvent(e); });
  window.addEventListener("mousemove", (e) => { if (dragging) pickFromEvent(e); });
  window.addEventListener("mouseup", () => { dragging = false; });
  wheelWrap.addEventListener("touchstart", (e) => { dragging = true; e.preventDefault(); pickFromEvent(e); }, { passive: false });
  wheelWrap.addEventListener("touchmove", (e) => { if (dragging) { e.preventDefault(); pickFromEvent(e); } }, { passive: false });
  window.addEventListener("touchend", () => { dragging = false; });

  lightSlider.addEventListener("input", () => {
    state.l = Number(lightSlider.value);
    drawWheel();
    syncUI();
  });

  modal.querySelectorAll(".cw-swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      state = hexToHsl(sw.dataset.color);
      drawWheel();
      syncUI();
    });
  });

  hexInput.addEventListener("input", () => {
    const val = hexInput.value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      state = hexToHsl(val);
      drawWheel();
      syncUI(true);
    }
  });

  function openPicker(input) {
    activeInput = input;
    state = hexToHsl(input.value || "#dc2626");
    drawWheel();
    syncUI();
    backdrop.classList.remove("is-hidden");
    modal.classList.remove("is-hidden");
  }

  function closePicker() {
    backdrop.classList.add("is-hidden");
    modal.classList.add("is-hidden");
    activeInput = null;
  }

  backdrop.addEventListener("click", closePicker);
  modal.querySelector(".cw-close").addEventListener("click", closePicker);
  modal.querySelector(".cw-btn-cancel").addEventListener("click", closePicker);
  modal.querySelector(".cw-btn-apply").addEventListener("click", () => {
    if (activeInput) {
      const hex = hslToHex(state.h, state.s, state.l);
      activeInput.value = hex;
      activeInput.dispatchEvent(new Event("input", { bubbles: true }));
      activeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
    closePicker();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.classList.contains("is-hidden")) closePicker();
  });

  // Intercept klik pada semua input[type="color"].tl-color
  document.addEventListener(
    "click",
    (e) => {
      const target = e.target.closest('input[type="color"].tl-color');
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      openPicker(target);
    },
    true
  );
})();
