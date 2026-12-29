(() => {
  const TESSERACT_CDN = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
  const FONTS = [
    "Open Sans", "Anton", "Roboto", "Poppins", "Montserrat", "Inter",
    "Plus Jakarta Sans", "Oswald", "Bebas Neue", "Playfair Display", "Comic Neue", "System UI",
  ];
  const WEIGHTS = [
    ["400", "Regular"], ["500", "Medium"], ["600", "Semi Bold"], ["700", "Bold"], ["800", "Extra Bold"],
  ];
  const LANGS = [
    ["eng+ind", "Indonesia + Inggris"], ["ind", "Indonesia saja"], ["eng", "Inggris saja"],
  ];
  const BOX_MODES = [
    ["adapt", "Adapt (Otomatis)"], ["transparent", "Transparan"], ["custom", "Warna Kustom"],
  ];
  const TEXT_MODES = [
    ["auto", "Auto (Kontras)"], ["custom", "Warna Kustom"],
  ];

  const fileInput = document.getElementById("ttFileInput");
  const dropzone = document.getElementById("ttDropzone");
  const editorWrap = document.getElementById("ttEditorWrap");
  const canvas = document.getElementById("ttCanvas");
  const ctx = canvas.getContext("2d");
  const btnDownload = document.getElementById("ttBtnDownload");
  const btnUndo = document.getElementById("ttBtnUndo");
  const btnRedo = document.getElementById("ttBtnRedo");
  const btnRerun = document.getElementById("ttBtnRerun");
  const btnClear = document.getElementById("ttBtnClear");
  const btnAdd = document.getElementById("ttBtnAdd");
  const btnCancel = document.getElementById("ttBtnCancel");
  const langBtn = document.getElementById("ttLangBtn");
  const langLabel = document.getElementById("ttLangLabel");
  const minConfEl = document.getElementById("ttMinConf");
  const minConfVal = document.getElementById("ttMinConfVal");
  const settingsSummary = document.getElementById("ttSettingsSummary");
  const toggleBoxesBtn = document.getElementById("ttToggleBoxes");
  const countEl = document.getElementById("ttCount");
  const listEl = document.getElementById("ttList");
  const inspectorEl = document.getElementById("ttInspector");
  const modalEl = document.getElementById("ttModal");
  const progressText = document.getElementById("ttProgressText");
  const progressFill = document.getElementById("ttProgressFill");

  // Custom Liquid Sheet Picker
  const sheetBackdrop = document.getElementById("ttSheetBackdrop");
  const sheetTitle = document.getElementById("ttSheetTitle");
  const sheetList = document.getElementById("ttSheetList");
  const sheetClose = document.getElementById("ttSheetClose");

  let baseImg = null;
  let ocrData = { words: [], lines: [], blocks: [] };
  let items = [];
  let mode = "words";
  let selectedId = null;
  let inspectorTab = "text"; // text | style | color
  let showBoxes = true;
  let langVal = "eng+ind";
  let cancelRequested = false;
  let activeWorker = null;
  let workerLang = null;
  let nextManualId = 1;
  let historyStack = [];
  let redoStack = [];
  function snapshot() {
    return JSON.stringify(items);
  }
  function pushHistory() {
    const s = snapshot();
    if (historyStack[historyStack.length - 1] !== s) {
      historyStack.push(s);
      if (historyStack.length > 40) historyStack.shift();
      redoStack = [];
      updateUndoRedoUI();
    }
  }
  function updateUndoRedoUI() {
    if (btnUndo) btnUndo.disabled = historyStack.length === 0;
    if (btnRedo) btnRedo.disabled = redoStack.length === 0;
  }
  if (btnUndo) {
    btnUndo.addEventListener("click", () => {
      if (!historyStack.length) return;
      redoStack.push(snapshot());
      items = JSON.parse(historyStack.pop());
      if (!items.some((x) => x.id === selectedId)) selectedId = null;
      updateUndoRedoUI();
      renderAll();
    });
  }
  if (btnRedo) {
    btnRedo.addEventListener("click", () => {
      if (!redoStack.length) return;
      historyStack.push(snapshot());
      items = JSON.parse(redoStack.pop());
      if (!items.some((x) => x.id === selectedId)) selectedId = null;
      updateUndoRedoUI();
      renderAll();
    });
  }


  function openPicker({ title, options, current, onSelect, fontPreview = false }) {
    sheetTitle.textContent = title;
    sheetList.innerHTML = "";
    options.forEach(([val, label]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tt-sheet-opt" + (String(val) === String(current) ? " active" : "");
      if (fontPreview && val !== "System UI") {
        btn.style.fontFamily = `'${val}', sans-serif`;
      }
      const txt = document.createElement("span");
      txt.textContent = label;
      btn.appendChild(txt);
      if (String(val) === String(current)) {
        const dot = document.createElement("span");
        dot.style.fontSize = "12px";
        dot.textContent = "Aktif";
        btn.appendChild(dot);
      }
      btn.addEventListener("click", () => {
        onSelect(val, label);
        closePicker();
      });
      sheetList.appendChild(btn);
    });
    sheetBackdrop.classList.add("show");
  }

  function closePicker() {
    sheetBackdrop.classList.remove("show");
  }
  sheetClose.addEventListener("click", closePicker);
  sheetBackdrop.addEventListener("click", (e) => {
    if (e.target === sheetBackdrop) closePicker();
  });

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src; s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Gagal memuat alat deteksi teks"));
      document.head.appendChild(s);
    });
  }

  function updateSummary() {
    const found = LANGS.find(([v]) => v === langVal);
    const label = found ? found[1] : langVal;
    langLabel.textContent = label;
    minConfVal.textContent = `${minConfEl.value}%`;
    settingsSummary.textContent = `${label} · min ${minConfEl.value}%`;
  }

  function makeItem(raw, id) {
    return {
      id,
      original: raw.text || "",
      replacement: "",
      conf: Math.round(raw.confidence ?? 100),
      bbox: { x0: raw.bbox.x0, y0: raw.bbox.y0, x1: raw.bbox.x1, y1: raw.bbox.y1 },
      font: "Open Sans",
      weight: "400",
      size: 0,
      padding: 4,
      letterSpacing: 0,
      lineHeight: 1.2,
      boxMode: "adapt",
      boxColor: "#ffffff",
      textMode: "auto",
      textColor: "#0f172a",
      outline: false,
      align: "center",
      upper: false,
    };
  }

  function applyFilterAndMode() {
    const minConf = Number(minConfEl.value || 0);
    const manual = items.filter((it) => String(it.id).startsWith("m_"));
    const src = ocrData[mode] || [];
    const filtered = src
      .filter((x) => (x.text || "").trim().length > 0 && Math.round(x.confidence || 0) >= minConf)
      .map((x, idx) => makeItem(x, `${mode}_${idx}`));
    items = [...filtered, ...manual];
    if (!items.some((x) => x.id === selectedId)) selectedId = null;
    renderAll();
  }

  function sampleBgColor(bbox) {
    if (!baseImg) return { r: 255, g: 255, b: 255, hex: "#ffffff" };
    const off = document.createElement("canvas");
    off.width = canvas.width; off.height = canvas.height;
    const octx = off.getContext("2d");
    octx.drawImage(baseImg, 0, 0, off.width, off.height);
    const midX = (bbox.x0 + bbox.x1) / 2;
    const midY = (bbox.y0 + bbox.y1) / 2;
    const pts = [
      [Math.max(0, bbox.x0 - 3), Math.max(0, bbox.y0 - 3)],
      [Math.min(off.width - 1, midX), Math.max(0, bbox.y0 - 3)],
      [Math.min(off.width - 1, bbox.x1 + 3), Math.max(0, bbox.y0 - 3)],
      [Math.max(0, bbox.x0 - 3), Math.min(off.height - 1, midY)],
      [Math.min(off.width - 1, bbox.x1 + 3), Math.min(off.height - 1, midY)],
      [Math.max(0, bbox.x0 - 3), Math.min(off.height - 1, bbox.y1 + 3)],
      [Math.min(off.width - 1, midX), Math.min(off.height - 1, bbox.y1 + 3)],
      [Math.min(off.width - 1, bbox.x1 + 3), Math.min(off.height - 1, bbox.y1 + 3)],
    ];
    let r = 0, g = 0, b = 0;
    for (const [x, y] of pts) {
      const d = octx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
      r += d[0]; g += d[1]; b += d[2];
    }
    r = Math.round(r / pts.length); g = Math.round(g / pts.length); b = Math.round(b / pts.length);
    const hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
    return { r, g, b, hex };
  }

  function contrastColor(rgb) {
    const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return lum > 0.55 ? "#0f172a" : "#ffffff";
  }

  function renderCanvas(exportMode = false) {
    if (!baseImg) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);

    for (const it of items) {
      const { x0, y0, x1, y1 } = it.bbox;
      const w = Math.max(12, x1 - x0);
      const h = Math.max(12, y1 - y0);
      const pad = it.padding || 0;
      const text = (it.replacement || "").trim();

      if (text) {
        const displayText = it.upper ? text.toUpperCase() : text;
        const fontFam = it.font === "System UI" ? "system-ui, -apple-system, sans-serif" : `'${it.font}', sans-serif`;

        // Hitung ukuran font otomatis agar tinggi huruf pas dengan tinggi teks asli
        let fontSize = it.size > 0 ? it.size : Math.max(11, Math.round(h * 1.05));
        ctx.font = `${it.weight} ${fontSize}px ${fontFam}`;
        if (it.size === 0) {
          const probe = ctx.measureText("Hg");
          const actualH = (probe.actualBoundingBoxAscent || 0) + (probe.actualBoundingBoxDescent || 0);
          if (actualH > 0) {
            fontSize = Math.max(11, Math.round(fontSize * (h / actualH) * 0.96));
            ctx.font = `${it.weight} ${fontSize}px ${fontFam}`;
          }
        }

        ctx.textBaseline = "middle";
        ctx.textAlign = it.align;
        if ("letterSpacing" in ctx) ctx.letterSpacing = `${it.letterSpacing}px`;

        const lines = displayText.split("\n");
        const isManual = String(it.id).startsWith("m_");
        const measuredW = Math.max(...lines.map((ln) => ctx.measureText(ln).width), 12);
        const measuredH = Math.max(fontSize, fontSize * (it.lineHeight || 1.2) * lines.length);
        const drawBoxW = (isManual ? measuredW : Math.max(w, measuredW)) + pad * 2;
        const drawBoxH = (isManual ? measuredH : Math.max(h, measuredH)) + pad * 2;
        const drawBoxX = it.align === "left"
          ? x0 - pad
          : it.align === "right"
            ? x1 + pad - drawBoxW
            : (x0 + w / 2) - drawBoxW / 2;
        const drawBoxY = (y0 + h / 2) - drawBoxH / 2;

        // Tutup teks asli (OCR) atau sesuaikan rapat ke ukuran teks (manual)
        const bg = sampleBgColor(it.bbox);
        if (it.boxMode === "adapt") {
          ctx.fillStyle = bg.hex;
          ctx.fillRect(drawBoxX, drawBoxY, drawBoxW, drawBoxH);
        } else if (it.boxMode === "custom") {
          ctx.fillStyle = it.boxColor;
          ctx.fillRect(drawBoxX, drawBoxY, drawBoxW, drawBoxH);
        }

        const fill = it.textMode === "auto"
          ? contrastColor(it.boxMode === "custom"
            ? {
                r: parseInt(it.boxColor.slice(1, 3), 16),
                g: parseInt(it.boxColor.slice(3, 5), 16),
                b: parseInt(it.boxColor.slice(5, 7), 16),
              }
            : bg)
          : it.textColor;

        const step = fontSize * (it.lineHeight || 1.2);
        const totalH = step * lines.length;
        let startY = y0 + h / 2 - totalH / 2 + step / 2;
        const drawX = it.align === "left" ? x0 : it.align === "right" ? x1 : x0 + w / 2;

        for (const line of lines) {
          if (it.outline) {
            ctx.lineWidth = Math.max(2, Math.round(fontSize * 0.14));
            ctx.strokeStyle = fill === "#ffffff" ? "#000000" : "#ffffff";
            ctx.strokeText(line, drawX, startY);
          }
          ctx.fillStyle = fill;
          ctx.fillText(line, drawX, startY);
          startY += step;
        }
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      }

      if (!exportMode && showBoxes) {
        ctx.strokeStyle = it.id === selectedId ? "#059669" : "rgba(239,68,68,0.82)";
        ctx.lineWidth = it.id === selectedId ? 2.5 : 1.5;
        ctx.strokeRect(x0, y0, w, h);
      }
    }
  }

  function badgeClass(conf) {
    if (conf >= 80) return "tt-badge";
    if (conf >= 50) return "tt-badge mid";
    return "tt-badge low";
  }

  function mkPickerField(label, valueText, onClick) {
    const wrap = document.createElement("div");
    wrap.className = "tt-field";
    const lbl = document.createElement("span");
    lbl.textContent = label;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tt-picker-btn";
    btn.innerHTML = `<span>${valueText}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>`;
    btn.addEventListener("click", onClick);
    wrap.append(lbl, btn);
    return wrap;
  }

  function mkRange(labelText, min, max, step, val, fmt, onChange) {
    const wrap = document.createElement("label");
    wrap.className = "tt-field";
    const span = document.createElement("span");
    span.textContent = `${labelText}: ${fmt(val)}`;
    const r = document.createElement("input");
    r.type = "range"; r.className = "tt-range";
    r.min = min; r.max = max; r.step = step; r.value = val;
    r.addEventListener("input", () => {
      const v = Number(r.value);
      span.textContent = `${labelText}: ${fmt(v)}`;
      onChange(v);
      renderCanvas();
    });
    wrap.append(span, r);
    return wrap;
  }

  function renderInspector() {
    const it = items.find((x) => x.id === selectedId);
    if (!it) {
      inspectorEl.classList.add("tt-hidden");
      inspectorEl.innerHTML = "";
      return;
    }
    inspectorEl.classList.remove("tt-hidden");
    inspectorEl.innerHTML = "";

    const head = document.createElement("div");
    head.className = "tt-inspector-head";
    const title = document.createElement("span");
    title.className = "tt-inspector-title";
    title.textContent = it.replacement || it.original || "Teks Manual";
    const right = document.createElement("div");
    right.style.cssText = "display:flex;align-items:center;gap:6px;";
    const badge = document.createElement("span");
    badge.className = badgeClass(it.conf);
    badge.textContent = `${it.conf}%`;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button"; closeBtn.className = "tt-mini-btn"; closeBtn.textContent = "Selesai";
    closeBtn.addEventListener("click", () => { selectedId = null; renderAll(); });
    right.append(badge, closeBtn);
    head.append(title, right);
    inspectorEl.appendChild(head);

    const subtabs = document.createElement("div");
    subtabs.className = "tt-subtabs";
    [["text", "Teks"], ["style", "Gaya"], ["color", "Warna"], ["pos", "Posisi"]].forEach(([key, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tt-subtab" + (inspectorTab === key ? " active" : "");
      b.textContent = label;
      b.addEventListener("click", () => { inspectorTab = key; renderInspector(); });
      subtabs.appendChild(b);
    });
    inspectorEl.appendChild(subtabs);

    const panel = document.createElement("div");
    panel.className = "tt-panel";

    if (inspectorTab === "text") {
      const inp = document.createElement("input");
      inp.type = "text"; inp.className = "tt-input";
      inp.placeholder = "Ketik teks pengganti...";
      inp.value = it.replacement;
      inp.addEventListener("focus", pushHistory);
      inp.addEventListener("input", () => {
        it.replacement = inp.value;
        title.textContent = it.replacement || it.original || "Teks Manual";
        renderCanvas();
      });
      panel.appendChild(inp);

      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;";
      const grp = document.createElement("div");
      grp.style.cssText = "display:flex;gap:6px;";

      const btnUp = document.createElement("button");
      btnUp.type = "button"; btnUp.className = "tt-mini-btn" + (it.upper ? " active" : ""); btnUp.textContent = "Aa";
      btnUp.addEventListener("click", () => { pushHistory(); it.upper = !it.upper; btnUp.classList.toggle("active", it.upper); renderCanvas(); });

      const alignLabel = { left: "Kiri", center: "Tengah", right: "Kanan" };
      const btnAl = document.createElement("button");
      btnAl.type = "button"; btnAl.className = "tt-mini-btn"; btnAl.textContent = alignLabel[it.align];
      btnAl.addEventListener("click", () => {
        pushHistory();
        it.align = it.align === "left" ? "center" : it.align === "center" ? "right" : "left";
        btnAl.textContent = alignLabel[it.align];
        renderCanvas();
      });
      grp.append(btnUp, btnAl);

      const btnDel = document.createElement("button");
      btnDel.type = "button"; btnDel.className = "tt-btn tt-btn-danger"; btnDel.style.padding = "7px 11px";
      btnDel.textContent = "Hapus";
      btnDel.addEventListener("click", () => {
        pushHistory();
        items = items.filter((x) => x.id !== it.id);
        selectedId = null;
        renderAll();
      });
      row.append(grp, btnDel);
      panel.appendChild(row);
    } else if (inspectorTab === "style") {
      const g1 = document.createElement("div");
      g1.className = "tt-grid-2";
      const weightLabel = (WEIGHTS.find(([v]) => v === it.weight) || WEIGHTS[0])[1];
      g1.append(
        mkPickerField("Font", it.font, () => openPicker({
          title: "Pilih Font",
          options: FONTS.map((f) => [f, f]),
          current: it.font,
          fontPreview: true,
          onSelect: (val) => { pushHistory(); it.font = val; renderCanvas(); renderInspector(); },
        })),
        mkPickerField("Ketebalan", weightLabel, () => openPicker({
          title: "Pilih Ketebalan",
          options: WEIGHTS,
          current: it.weight,
          onSelect: (val) => { pushHistory(); it.weight = val; renderCanvas(); renderInspector(); },
        }))
      );
      panel.appendChild(g1);

      const g2 = document.createElement("div");
      g2.className = "tt-grid-2";
      g2.append(
        mkRange("Ukuran", 0, 140, 1, it.size, (v) => (v === 0 ? "auto" : `${v}px`), (v) => { it.size = v; }),
        mkRange("Padding", 0, 24, 1, it.padding, (v) => `${v}px`, (v) => { it.padding = v; }),
        mkRange("Spasi", -2, 16, 0.5, it.letterSpacing, (v) => `${v}`, (v) => { it.letterSpacing = v; }),
        mkRange("Baris", 0.8, 2.5, 0.1, it.lineHeight, (v) => v.toFixed(1), (v) => { it.lineHeight = v; })
      );
      panel.appendChild(g2);
    } else if (inspectorTab === "pos") {
      const w = it.bbox.x1 - it.bbox.x0;
      const bh = it.bbox.y1 - it.bbox.y0;
      const coordRow = document.createElement("div");
      coordRow.className = "tt-coord-row";

      const xWrap = document.createElement("label");
      xWrap.className = "tt-field";
      xWrap.innerHTML = "<span>X (px)</span>";
      const xInp = document.createElement("input");
      xInp.type = "number"; xInp.className = "tt-input"; xInp.style.padding = "8px 10px";
      xInp.value = Math.round(it.bbox.x0);
      xWrap.appendChild(xInp);

      const yWrap = document.createElement("label");
      yWrap.className = "tt-field";
      yWrap.innerHTML = "<span>Y (px)</span>";
      const yInp = document.createElement("input");
      yInp.type = "number"; yInp.className = "tt-input"; yInp.style.padding = "8px 10px";
      yInp.value = Math.round(it.bbox.y0);
      yWrap.appendChild(yInp);

      const centerBtn = document.createElement("button");
      centerBtn.type = "button";
      centerBtn.className = "tt-mini-btn";
      centerBtn.style.minHeight = "38px";
      centerBtn.textContent = "Tengah";

      function applyXY(nx, ny, record = false) {
        if (record) pushHistory();
        const cx = Math.max(0, Math.min(Math.max(0, canvas.width - w), nx));
        const cy = Math.max(0, Math.min(Math.max(0, canvas.height - bh), ny));
        it.bbox.x0 = Math.round(cx);
        it.bbox.y0 = Math.round(cy);
        it.bbox.x1 = Math.round(cx + w);
        it.bbox.y1 = Math.round(cy + bh);
        xInp.value = it.bbox.x0;
        yInp.value = it.bbox.y0;
        renderCanvas(false);
      }

      xInp.addEventListener("focus", pushHistory);
      yInp.addEventListener("focus", pushHistory);
      xInp.addEventListener("input", () => applyXY(Number(xInp.value) || 0, it.bbox.y0));
      yInp.addEventListener("input", () => applyXY(it.bbox.x0, Number(yInp.value) || 0));
      centerBtn.addEventListener("click", () => applyXY((canvas.width - w) / 2, (canvas.height - bh) / 2, true));

      coordRow.append(xWrap, yWrap, centerBtn);
      panel.appendChild(coordRow);

      const padEl = document.createElement("div");
      padEl.className = "tt-trackpad";
      padEl.textContent = "Geser di sini untuk memindahkan teks";
      let padDrag = null;
      padEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        padDrag = { sx: e.clientX, sy: e.clientY, ox: it.bbox.x0, oy: it.bbox.y0, moved: false };
        padEl.setPointerCapture(e.pointerId);
      });
      padEl.addEventListener("pointermove", (e) => {
        if (!padDrag) return;
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const scaleX = rect.width ? canvas.width / rect.width : 1;
        const scaleY = rect.height ? canvas.height / rect.height : 1;
        const dx = (e.clientX - padDrag.sx) * scaleX;
        const dy = (e.clientY - padDrag.sy) * scaleY;
        if (!padDrag.moved && Math.hypot(dx, dy) > 2) {
          pushHistory();
          padDrag.moved = true;
        }
        applyXY(padDrag.ox + dx, padDrag.oy + dy);
      });
      const stopPad = (e) => {
        if (!padDrag) return;
        if (padEl.hasPointerCapture(e.pointerId)) padEl.releasePointerCapture(e.pointerId);
        padDrag = null;
      };
      padEl.addEventListener("pointerup", stopPad);
      padEl.addEventListener("pointercancel", stopPad);
      panel.appendChild(padEl);
    } else {
      const g = document.createElement("div");
      g.className = "tt-grid-2";
      const boxLbl = (BOX_MODES.find(([v]) => v === it.boxMode) || BOX_MODES[0])[1];
      const txtLbl = (TEXT_MODES.find(([v]) => v === it.textMode) || TEXT_MODES[0])[1];

      const bField = mkPickerField("Warna Kotak", boxLbl, () => openPicker({
        title: "Warna Kotak Latar",
        options: BOX_MODES,
        current: it.boxMode,
        onSelect: (val) => { pushHistory(); it.boxMode = val; renderCanvas(); renderInspector(); },
      }));
      if (it.boxMode === "custom") {
        const c = document.createElement("input");
        c.type = "color"; c.value = it.boxColor;
        c.style.cssText = "width:100%;height:36px;border-radius:10px;border:2px solid #0f172a;cursor:pointer;";
        c.addEventListener("input", () => { it.boxColor = c.value; renderCanvas(); });
        bField.appendChild(c);
      }

      const tField = mkPickerField("Warna Teks", txtLbl, () => openPicker({
        title: "Warna Teks",
        options: TEXT_MODES,
        current: it.textMode,
        onSelect: (val) => { pushHistory(); it.textMode = val; renderCanvas(); renderInspector(); },
      }));
      if (it.textMode === "custom") {
        const c = document.createElement("input");
        c.type = "color"; c.value = it.textColor;
        c.style.cssText = "width:100%;height:36px;border-radius:10px;border:2px solid #0f172a;cursor:pointer;";
        c.addEventListener("input", () => { it.textColor = c.value; renderCanvas(); });
        tField.appendChild(c);
      }
      g.append(bField, tField);
      panel.appendChild(g);

      const toggleRow = document.createElement("div");
      toggleRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;";

      const bgToggle = document.createElement("button");
      bgToggle.type = "button";
      const hasBg = it.boxMode !== "transparent";
      bgToggle.className = "tt-toggle-pill" + (hasBg ? " active" : "");
      bgToggle.textContent = hasBg ? "Background: Ada" : "Background: Tidak ada";
      bgToggle.addEventListener("click", () => {
        pushHistory();
        it.boxMode = hasBg ? "transparent" : "adapt";
        renderCanvas();
        renderInspector();
      });

      const outBtn = document.createElement("button");
      outBtn.type = "button";
      outBtn.className = "tt-toggle-pill" + (it.outline ? " active" : "");
      outBtn.textContent = it.outline ? "Outline Teks: Aktif" : "Outline Teks: Nonaktif";
      outBtn.addEventListener("click", () => { pushHistory(); it.outline = !it.outline; renderCanvas(); renderInspector(); });

      toggleRow.append(bgToggle, outBtn);
      panel.appendChild(toggleRow);
    }

    inspectorEl.appendChild(panel);
  }

  function renderList() {
    countEl.textContent = String(items.length);
    if (!items.length) {
      listEl.innerHTML = `<div class="tt-empty">Belum ada teks terdeteksi. Coba tekan Deteksi Ulang atau + Teks.</div>`;
      return;
    }
    listEl.innerHTML = "";
    for (const it of items) {
      const chip = document.createElement("button");
      chip.type = "button";
      const edited = (it.replacement || "").trim().length > 0;
      chip.className = "tt-chip" + (it.id === selectedId ? " selected" : "") + (edited ? " edited" : "");
      const safe = (it.replacement || it.original || "Teks").replace(/</g, "&lt;");
      chip.innerHTML = `<span class="tt-chip-text">${safe}</span><span class="${badgeClass(it.conf)}">${it.conf}%</span>`;
      chip.addEventListener("click", () => {
        selectedId = it.id;
        inspectorTab = "text";
        renderAll();
        inspectorEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      listEl.appendChild(chip);
    }
  }

  function renderAll() {
    renderCanvas(false);
    renderInspector();
    renderList();
  }

  async function runOcr() {
    if (!baseImg) return;
    cancelRequested = false;
    progressFill.style.width = "5%";
    progressText.textContent = "5%";
    modalEl.classList.add("show");
    try {
      await loadScript(TESSERACT_CDN);
      if (cancelRequested) return;
      const cacheKey = `7d_tt_ocr_cached_${langVal}`;
      const isCached = localStorage.getItem(cacheKey) === "1" || (activeWorker && workerLang === langVal);
      const modalDesc = modalEl.querySelector("p");
      if (modalDesc) {
        modalDesc.textContent = isCached
          ? "Membaca tulisan di gambar menggunakan model yang sudah tersimpan..."
          : "Model bahasa diunduh sekali saat pertama dipakai.";
      }

      if (!activeWorker || workerLang !== langVal) {
        if (activeWorker) {
          try { await activeWorker.terminate(); } catch {}
          activeWorker = null;
        }
        activeWorker = await window.Tesseract.createWorker(langVal, 1, {
          logger: (m) => {
            if (typeof m.progress === "number") {
              const pct = Math.min(100, Math.round(m.progress * 100));
              progressFill.style.width = `${pct}%`;
              progressText.textContent = `${pct}%`;
            }
          },
        });
        workerLang = langVal;
      }
      const res = await activeWorker.recognize(canvas.toDataURL("image/png"));
      try { localStorage.setItem(cacheKey, "1"); } catch {}
      if (cancelRequested) return;
      ocrData = { words: res.data.words || [], lines: res.data.lines || [], blocks: res.data.blocks || [] };
      applyFilterAndMode();
    } catch (err) {
      if (!cancelRequested) alert("Deteksi teks gagal: " + (err?.message || err));
    } finally {
      modalEl.classList.remove("show");
    }
  }

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      baseImg = img;
      const maxW = 1280;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      // Sembunyikan paksa kotak Pilih Foto setelah gambar dipilih
      if (dropzone) {
        dropzone.classList.add("tt-hidden");
        dropzone.style.setProperty("display", "none", "important");
      }
      if (editorWrap) editorWrap.classList.remove("tt-hidden");

      btnDownload.disabled = false;
      btnRerun.disabled = false;
      btnClear.disabled = false;
      ocrData = { words: [], lines: [], blocks: [] };
      items = [];
      selectedId = null;
      renderAll();
      runOcr();
    };
    img.src = url;
  });

  btnRerun.addEventListener("click", runOcr);
  btnClear.addEventListener("click", () => {
    pushHistory();
    ocrData = { words: [], lines: [], blocks: [] };
    items = []; selectedId = null; renderAll();
  });
  btnCancel.addEventListener("click", async () => {
    cancelRequested = true;
    modalEl.classList.remove("show");
    if (activeWorker) {
      try { await activeWorker.terminate(); } catch {}
      activeWorker = null;
    }
  });
  btnAdd.addEventListener("click", () => {
    if (!baseImg) return;
    pushHistory();
    const cw = canvas.width, ch = canvas.height;
    const it = makeItem({
      text: "Teks Baru", confidence: 100,
      bbox: { x0: Math.round(cw * 0.2), y0: Math.round(ch * 0.42), x1: Math.round(cw * 0.8), y1: Math.round(ch * 0.52) },
    }, `m_${nextManualId++}`);
    it.replacement = "Teks Baru";
    it.boxMode = "transparent";
    items.push(it);
    selectedId = it.id;
    inspectorTab = "text";
    renderAll();
  });
  btnDownload.addEventListener("click", () => {
    if (!baseImg) return;
    renderCanvas(true);
    const a = document.createElement("a");
    a.download = `timpa-teks-${Date.now()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    renderCanvas(false);
  });

  let dragState = null;
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!baseImg) return;
    const { x, y } = getCanvasPos(e);
    // Prioritaskan item yang sedang dipilih, atau cari dari atas (terbaru)
    let hit = items.find((it) => it.id === selectedId && x >= it.bbox.x0 && x <= it.bbox.x1 && y >= it.bbox.y0 && y <= it.bbox.y1);
    if (!hit) {
      hit = [...items].reverse().find((it) => x >= it.bbox.x0 && x <= it.bbox.x1 && y >= it.bbox.y0 && y <= it.bbox.y1);
    }
    if (!hit) {
      selectedId = null;
      renderAll();
      return;
    }
    selectedId = hit.id;
    inspectorTab = "text";
    dragState = {
      id: hit.id,
      startX: x,
      startY: y,
      orig: { ...hit.bbox },
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
    renderAll();
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!dragState || !baseImg) return;
    e.preventDefault();
    const { x, y } = getCanvasPos(e);
    const dx = x - dragState.startX;
    const dy = y - dragState.startY;
    if (!dragState.moved && Math.hypot(dx, dy) > 3) {
      pushHistory();
      dragState.moved = true;
    }
    if (!dragState.moved) return;
    const it = items.find((item) => item.id === dragState.id);
    if (!it) return;
    const w = dragState.orig.x1 - dragState.orig.x0;
    const h = dragState.orig.y1 - dragState.orig.y0;
    const nx0 = Math.max(0, Math.min(canvas.width - w, dragState.orig.x0 + dx));
    const ny0 = Math.max(0, Math.min(canvas.height - h, dragState.orig.y0 + dy));
    it.bbox.x0 = Math.round(nx0);
    it.bbox.y0 = Math.round(ny0);
    it.bbox.x1 = Math.round(nx0 + w);
    it.bbox.y1 = Math.round(ny0 + h);
    renderCanvas(false);
  });

  function endDrag(e) {
    if (!dragState) return;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    dragState = null;
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  document.querySelectorAll(".tt-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tt-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.mode;
      applyFilterAndMode();
    });
  });

  toggleBoxesBtn.addEventListener("click", () => {
    showBoxes = !showBoxes;
    toggleBoxesBtn.classList.toggle("active", showBoxes);
    toggleBoxesBtn.setAttribute("aria-pressed", String(showBoxes));
    toggleBoxesBtn.textContent = showBoxes ? "Kotak: Aktif" : "Kotak: Mati";
    renderCanvas(false);
  });

  langBtn.addEventListener("click", () => openPicker({
    title: "Bahasa Deteksi",
    options: LANGS,
    current: langVal,
    onSelect: (val) => { langVal = val; updateSummary(); },
  }));

  minConfEl.addEventListener("input", () => { updateSummary(); applyFilterAndMode(); });
  updateSummary();
})();
