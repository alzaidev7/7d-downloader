(function () {
  const canvas = document.getElementById("swCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const inputEl = document.getElementById("swInput");
  const applyBtn = document.getElementById("swApplyBtn");
  const spinBtn = document.getElementById("swSpinBtn");
  const resetBtn = document.getElementById("swResetBtn");
  const removeChk = document.getElementById("swRemoveWinner");
  const errEl = document.getElementById("swError");
  const countEl = document.getElementById("swCount");
  const resultBox = document.getElementById("swResult");
  const modalBackdrop = document.getElementById("swModalBackdrop");
  const modalClose = document.getElementById("swModalClose");
  const modalOk = document.getElementById("swModalOk");
  const modalSpinAgain = document.getElementById("swModalSpinAgain");
  const winnerEl = document.getElementById("swWinnerName");
  const historyList = document.getElementById("swHistory");
  const historyEmpty = document.getElementById("swHistoryEmpty");
  const clearHistBtn = document.getElementById("swClearHistBtn");

  const LS_NAMES = "7d_sw_names_v1";
  const LS_REMOVE = "7d_sw_remove_v1";
  const DEFAULT_NAMES = ["Ali", "Budi", "Citra", "Dina", "Eka", "Fajar"];

  // Palet warna roda yang tegas dan mudah dibaca (bebas biru neon)
  const PALETTE = [
    "#2563eb", "#0f766e", "#b45309", "#be123c",
    "#4338ca", "#15803d", "#c2410c", "#334155",
  ];

  let originalNames = [];
  let activeNames = [];
  let history = [];
  let currentAngle = 0; // radian
  let spinning = false;

  function showErr(msg) {
    errEl.textContent = msg || "";
    errEl.classList.toggle("is-hidden", !msg);
  }

  function parseNames(raw) {
    return (raw || "")
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function updateCount() {
    countEl.textContent = `${activeNames.length} nama di roda`;
  }

  function saveState() {
    try {
      localStorage.setItem(LS_NAMES, inputEl.value);
      localStorage.setItem(LS_REMOVE, removeChk.checked ? "1" : "0");
    } catch {}
  }

  function secureRandomInt(max) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let val;
    do {
      crypto.getRandomValues(arr);
      val = arr[0];
    } while (val >= limit);
    return val % max;
  }

  function truncateLabel(text, maxLen) {
    if (text.length <= maxLen) return text;
    return text.slice(0, maxLen - 1) + "…";
  }

  function drawWheel() {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(cx, cy) - 10;

    ctx.clearRect(0, 0, w, h);

    if (!activeNames.length) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#27272a";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#18181b";
      ctx.stroke();
      ctx.fillStyle = "#f4f4f5";
      ctx.font = "700 20px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Isi minimal 2 nama", cx, cy);
      return;
    }

    const n = activeNames.length;
    const slice = (Math.PI * 2) / n;
    const fontSize = n > 28 ? 11 : n > 16 ? 13 : n > 10 ? 15 : 18;
    const maxChars = n > 24 ? 10 : n > 12 ? 12 : 16;

    for (let i = 0; i < n; i++) {
      const start = currentAngle + i * slice;
      const end = start + slice;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.stroke();

      // Label teks
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + slice / 2);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
      ctx.fillText(truncateLabel(activeNames[i], maxChars), r - 18, 0);
      ctx.restore();
    }

    // Lingkaran tengah
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#fafafa";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#18181b";
    ctx.stroke();
  }

  function renderHistory() {
    historyList.textContent = "";
    historyEmpty.classList.toggle("is-hidden", history.length > 0);
    history.forEach((name, idx) => {
      const li = document.createElement("li");
      li.className = "sw-hist-item";
      const num = document.createElement("span");
      num.className = "sw-hist-num";
      num.textContent = `#${history.length - idx}`;
      const txt = document.createElement("span");
      txt.textContent = name;
      li.append(num, txt);
      historyList.appendChild(li);
    });
  }

  function applyNamesFromInput() {
    if (spinning) return;
    const list = parseNames(inputEl.value);
    if (list.length < 2) {
      showErr("Masukkan minimal 2 nama (satu nama per baris).");
      return false;
    }
    if (list.length > 50) {
      showErr("Maksimal 50 nama agar roda tetap terbaca rapi.");
      return false;
    }
    showErr("");
    originalNames = list.slice();
    activeNames = list.slice();
    closeWinnerModal();
    currentAngle = 0;
    updateCount();
    drawWheel();
    saveState();
    return true;
  }

  function spin() {
    if (spinning) return;
    if (activeNames.length < 2) {
      showErr("Minimal butuh 2 nama tersisa untuk memutar. Tekan Ulang atau tambah nama.");
      return;
    }
    showErr("");
    spinning = true;
    spinBtn.disabled = true;
    applyBtn.disabled = true;
    resetBtn.disabled = true;
    closeWinnerModal();

    const n = activeNames.length;
    const winIdx = secureRandomInt(n);
    const winnerName = activeNames[winIdx];

    const slice = (Math.PI * 2) / n;
    const TWO_PI = Math.PI * 2;
    const pointerAngle = -Math.PI / 2; // Posisi jarum di atas (jam 12)

    const targetMod = ((pointerAngle - (winIdx + 0.5) * slice) % TWO_PI + TWO_PI) % TWO_PI;
    const currentMod = ((currentAngle % TWO_PI) + TWO_PI) % TWO_PI;
    const extraSpins = 5 + secureRandomInt(3); // 5–7 putaran penuh
    const delta = ((targetMod - currentMod + TWO_PI) % TWO_PI) + extraSpins * TWO_PI;

    const startAngle = currentAngle;
    const duration = 3500 + secureRandomInt(1500); // 3.5–5.0 detik
    const startTime = performance.now();

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      currentAngle = startAngle + delta * easeOutCubic(t);
      drawWheel();

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        currentAngle = startAngle + delta;
        drawWheel();
        spinning = false;
        spinBtn.disabled = false;
        applyBtn.disabled = false;
        resetBtn.disabled = false;

        openWinnerModal(winnerName);
        history.unshift(winnerName);
        renderHistory();

        if (removeChk.checked) {
          activeNames.splice(winIdx, 1);
          updateCount();
          // Gambar ulang dengan delay singkat agar user sempat melihat jarum berhenti di pemenang
          setTimeout(() => {
            if (!spinning) drawWheel();
          }, 900);
        }
      }
    }

    requestAnimationFrame(frame);
  }

  function openWinnerModal(name) {
    winnerEl.textContent = name;
    modalBackdrop?.classList.remove("is-hidden");
    resultBox.classList.remove("is-hidden");
  }

  function closeWinnerModal() {
    modalBackdrop?.classList.add("is-hidden");
    resultBox?.classList.add("is-hidden");
  }

  modalBackdrop?.addEventListener("click", closeWinnerModal);
  modalClose?.addEventListener("click", closeWinnerModal);
  modalOk?.addEventListener("click", closeWinnerModal);
  modalSpinAgain?.addEventListener("click", () => {
    closeWinnerModal();
    spin();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !resultBox.classList.contains("is-hidden")) {
      closeWinnerModal();
    }
  });

  applyBtn?.addEventListener("click", applyNamesFromInput);
  spinBtn?.addEventListener("click", spin);
  resetBtn?.addEventListener("click", () => {
    if (spinning) return;
    const list = originalNames.length >= 2 ? originalNames : parseNames(inputEl.value);
    if (list.length < 2) {
      showErr("Masukkan minimal 2 nama terlebih dahulu.");
      return;
    }
    showErr("");
    activeNames = list.slice();
    closeWinnerModal();
    currentAngle = 0;
    updateCount();
    drawWheel();
  });
  removeChk?.addEventListener("change", saveState);
  clearHistBtn?.addEventListener("click", () => {
    history = [];
    renderHistory();
  });

  // Load state dari localStorage
  try {
    const saved = localStorage.getItem(LS_NAMES);
    const savedRem = localStorage.getItem(LS_REMOVE);
    inputEl.value = saved && parseNames(saved).length >= 2 ? saved : DEFAULT_NAMES.join("\n");
    if (savedRem === "1") removeChk.checked = true;
  } catch {
    inputEl.value = DEFAULT_NAMES.join("\n");
  }
  applyNamesFromInput();
  renderHistory();
})();
