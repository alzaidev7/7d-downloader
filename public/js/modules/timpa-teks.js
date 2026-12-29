(() => {
  const TESSERACT_CDN = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
  const FONTS = [
    "Open Sans",
    "Anton",
    "Roboto",
    "Poppins",
    "Montserrat",
    "Inter",
    "Plus Jakarta Sans",
    "Oswald",
    "Bebas Neue",
    "Playfair Display",
    "Comic Neue",
    "System UI",
  ];
  const WEIGHTS = [
    ["400", "Regular"],
    ["500", "Medium"],
    ["600", "Semi Bold"],
    ["700", "Bold"],
    ["800", "Extra Bold"],
  ];

  const fileInput = document.getElementById("ttFileInput");
  const btnPick = document.getElementById("ttBtnPick");
  const btnDownload = document.getElementById("ttBtnDownload");
  const btnRerun = document.getElementById("ttBtnRerun");
  const btnClear = document.getElementById("ttBtnClear");
  const btnAdd = document.getElementById("ttBtnAdd");
  const btnCancel = document.getElementById("ttBtnCancel");
  const placeholder = document.getElementById("ttPlaceholder");
  const canvas = document.getElementById("ttCanvas");
  const ctx = canvas.getContext("2d");
  const langEl = document.getElementById("ttLang");
  const minConfEl = document.getElementById("ttMinConf");
  const minConfVal = document.getElementById("ttMinConfVal");
  const settingsSummary = document.getElementById("ttSettingsSummary");
  const showBoxesEl = document.getElementById("ttShowBoxes");
  const countEl = document.getElementById("ttCount");
  const listEl = document.getElementById("ttList");
  const modalEl = document.getElementById("ttModal");
  const progressText = document.getElementById("ttProgressText");
  const progressFill = document.getElementById("ttProgressFill");

  let baseImg = null;
  let ocrData = { words: [], lines: [], blocks: [] };
  let items = [];
  let mode = "words";
  let selectedId = null;
  let cancelRequested = false;
  let activeWorker = null;
  let nextManualId = 1;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => reject(new Error("Gagal memuat Tesseract.js"));
      document.head.appendChild(s);
    });
  }

  function updateSummary() {
    const label = langEl.options[langEl.selectedIndex].textContent;
    minConfVal.textContent = `${minConfEl.value}%`;
    settingsSummary.textContent = `${label} · min ${minConfEl.value}%`;
  }

  function makeItem(raw, id) {
    return {
      id,
      original: raw.text || "",
      replacement: "",
      conf: Math.round(raw.confidence ?? 100),
      bbox: {
        x0: raw.bbox.x0,
        y0: raw.bbox.y0,
        x1: raw.bbox.x1,
        y1: raw.bbox.y1,
      },
      font: "Open Sans",
      weight: "400",
      size: 0, // 0 = auto
      padding: 2,
      letterSpacing: 0,
      lineHeight: 1.2,
      boxMode: "adapt", // adapt | transparent | #hex
      boxColor: "#ffffff",
      textMode: "auto", // auto | #hex
      textColor: "#000000",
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
    off.width = canvas.width;
    off.height = canvas.height;
    const octx = off.getContext("2d");
    octx.drawImage(baseImg, 0, 0, off.width, off.height);
    const pts = [
      [Math.max(0, bbox.x0 - 2), Math.max(0, bbox.y0 - 2)],
      [Math.min(off.width - 1, bbox.x1 + 2), Math.max(0, bbox.y0 - 2)],
      [Math.max(0, bbox.x0 - 2), Math.min(off.height - 1, bbox.y1 + 2)],
      [Math.min(off.width - 1, bbox.x1 + 2), Math.min(off.height - 1, bbox.y1 + 2)],
    ];
    let r = 0, g = 0, b = 0;
    for (const [x, y] of pts) {
      const d = octx.getImageData(Math.round(x), Math.round(y), 1, 1).data;
      r += d[0]; g += d[1]; b += d[2];
    }
    r = Math.round(r / pts.length);
    g = Math.round(g / pts.length);
    b = Math.round(b / pts.length);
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
        const bg = sampleBgColor(it.bbox);
        if (it.boxMode === "adapt") {
          ctx.fillStyle = bg.hex;
          ctx.fillRect(x0 - pad, y0 - pad, w + pad * 2, h + pad * 2);
        } else if (it.boxMode === "custom") {
          ctx.fillStyle = it.boxColor;
          ctx.fillRect(x0 - pad, y0 - pad, w + pad * 2, h + pad * 2);
        }

        const displayText = it.upper ? text.toUpperCase() : text;
        const fontSize = it.size > 0 ? it.size : Math.max(10, Math.round(h * 0.82));
        const fontFam = it.font === "System UI" ? "system-ui, -apple-system, sans-serif" : `'${it.font}', sans-serif`;
        ctx.font = `${it.weight} ${fontSize}px ${fontFam}`;
        ctx.textBaseline = "middle";
        ctx.textAlign = it.align;
        if ("letterSpacing" in ctx) ctx.letterSpacing = `${it.letterSpacing}px`;

        const fill = it.textMode === "auto"
          ? contrastColor(it.boxMode === "custom"
            ? {
                r: parseInt(it.boxColor.slice(1, 3), 16),
                g: parseInt(it.boxColor.slice(3, 5), 16),
                b: parseInt(it.boxColor.slice(5, 7), 16),
              }
            : bg)
          : it.textColor;

        const lines = displayText.split("\n");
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

      if (!exportMode && showBoxesEl.checked) {
        ctx.strokeStyle = it.id === selectedId ? "#059669" : "rgba(239,68,68,0.85)";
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

  function renderList() {
    countEl.textContent = String(items.length);
    if (!items.length) {
      listEl.innerHTML = `<div class="tt-empty">Belum ada teks terdeteksi. Coba jalankan OCR ulang dengan pengaturan lain.</div>`;
      return;
    }
    listEl.innerHTML = "";
    for (const it of items) {
      const card = document.createElement("div");
      card.className = "tt-item" + (it.id === selectedId ? " selected" : "");

      const top = document.createElement("div");
      top.className = "tt-item-top";
      top.innerHTML = `<span style="font-weight:600;word-break:break-word;">${(it.replacement || it.original || "(Teks manual)").replace(/</g, "&lt;")}</span><span class="${badgeClass(it.conf)}">${it.conf}%</span>`;
      card.appendChild(top);

      if (it.id === selectedId) {
        const ed = document.createElement("div");
        ed.className = "tt-editor";

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Tulis teks pengganti";
        input.value = it.replacement;
        input.addEventListener("input", () => {
          it.replacement = input.value;
          renderCanvas();
          top.querySelector("span").textContent = it.replacement || it.original || "(Teks manual)";
        });
        ed.appendChild(input);

        const g1 = document.createElement("div");
        g1.className = "tt-grid-2";

        const fontSel = document.createElement("select");
        for (const f of FONTS) {
          const o = document.createElement("option");
          o.value = f; o.textContent = f;
          if (f === it.font) o.selected = true;
          fontSel.appendChild(o);
        }
        fontSel.addEventListener("change", () => { it.font = fontSel.value; renderCanvas(); });
        const fWrap = document.createElement("label");
        fWrap.className = "tt-field";
        fWrap.innerHTML = "<span>Font</span>";
        fWrap.appendChild(fontSel);

        const wtSel = document.createElement("select");
        for (const [val, label] of WEIGHTS) {
          const o = document.createElement("option");
          o.value = val; o.textContent = label;
          if (val === it.weight) o.selected = true;
          wtSel.appendChild(o);
        }
        wtSel.addEventListener("change", () => { it.weight = wtSel.value; renderCanvas(); });
        const wWrap = document.createElement("label");
        wWrap.className = "tt-field";
        wWrap.innerHTML = "<span>Ketebalan</span>";
        wWrap.appendChild(wtSel);
        g1.append(fWrap, wWrap);
        ed.appendChild(g1);

        const g2 = document.createElement("div");
        g2.className = "tt-grid-2";
        const mkRange = (labelText, min, max, step, val, fmt, onChange) => {
          const wrap = document.createElement("label");
          wrap.className = "tt-field";
          const span = document.createElement("span");
          span.textContent = `${labelText} ${fmt(val)}`;
          const r = document.createElement("input");
          r.type = "range"; r.min = min; r.max = max; r.step = step; r.value = val;
          r.addEventListener("input", () => {
            const v = Number(r.value);
            span.textContent = `${labelText} ${fmt(v)}`;
            onChange(v);
            renderCanvas();
          });
          wrap.append(span, r);
          return wrap;
        };
        g2.append(
          mkRange("Ukuran", 0, 140, 1, it.size, (v) => (v === 0 ? "auto" : `${v}px`), (v) => { it.size = v; }),
          mkRange("Padding", 0, 24, 1, it.padding, (v) => String(v), (v) => { it.padding = v; }),
          mkRange("Spasi", -2, 16, 0.5, it.letterSpacing, (v) => String(v), (v) => { it.letterSpacing = v; }),
          mkRange("Baris", 0.8, 2.5, 0.1, it.lineHeight, (v) => v.toFixed(1), (v) => { it.lineHeight = v; })
        );
        ed.appendChild(g2);

        const g3 = document.createElement("div");
        g3.className = "tt-grid-2";
        const boxModeSel = document.createElement("select");
        boxModeSel.innerHTML = `<option value="adapt">Adapt</option><option value="transparent">Transparan</option><option value="custom">Kustom</option>`;
        boxModeSel.value = it.boxMode;
        const boxColorInp = document.createElement("input");
        boxColorInp.type = "color"; boxColorInp.value = it.boxColor;
        boxColorInp.style.display = it.boxMode === "custom" ? "block" : "none";
        boxModeSel.addEventListener("change", () => {
          it.boxMode = boxModeSel.value;
          boxColorInp.style.display = it.boxMode === "custom" ? "block" : "none";
          renderCanvas();
        });
        boxColorInp.addEventListener("input", () => { it.boxColor = boxColorInp.value; renderCanvas(); });
        const bWrap = document.createElement("label");
        bWrap.className = "tt-field";
        bWrap.innerHTML = "<span>Warna kotak</span>";
        bWrap.append(boxModeSel, boxColorInp);

        const txtModeSel = document.createElement("select");
        txtModeSel.innerHTML = `<option value="auto">Auto</option><option value="custom">Kustom</option>`;
        txtModeSel.value = it.textMode;
        const txtColorInp = document.createElement("input");
        txtColorInp.type = "color"; txtColorInp.value = it.textColor;
        txtColorInp.style.display = it.textMode === "custom" ? "block" : "none";
        txtModeSel.addEventListener("change", () => {
          it.textMode = txtModeSel.value;
          txtColorInp.style.display = it.textMode === "custom" ? "block" : "none";
          renderCanvas();
        });
        txtColorInp.addEventListener("input", () => { it.textColor = txtColorInp.value; renderCanvas(); });
        const tWrap = document.createElement("label");
        tWrap.className = "tt-field";
        tWrap.innerHTML = "<span>Warna teks</span>";
        tWrap.append(txtModeSel, txtColorInp);
        g3.append(bWrap, tWrap);
        ed.appendChild(g3);

        const foot = document.createElement("div");
        foot.className = "tt-editor-foot";
        const grp = document.createElement("div");
        grp.className = "tt-group";

        const btnUp = document.createElement("button");
        btnUp.type = "button"; btnUp.className = "tt-mini-btn" + (it.upper ? " active" : ""); btnUp.textContent = "Aa";
        btnUp.addEventListener("click", () => { it.upper = !it.upper; btnUp.classList.toggle("active", it.upper); renderCanvas(); });

        const btnAl = document.createElement("button");
        btnAl.type = "button"; btnAl.className = "tt-mini-btn"; btnAl.textContent = it.align === "left" ? "L" : it.align === "right" ? "R" : "C";
        btnAl.addEventListener("click", () => {
          it.align = it.align === "left" ? "center" : it.align === "center" ? "right" : "left";
          btnAl.textContent = it.align === "left" ? "L" : it.align === "right" ? "R" : "C";
          renderCanvas();
        });

        const btnOut = document.createElement("button");
        btnOut.type = "button"; btnOut.className = "tt-mini-btn" + (it.outline ? " active" : ""); btnOut.textContent = "Outline";
        btnOut.addEventListener("click", () => { it.outline = !it.outline; btnOut.classList.toggle("active", it.outline); renderCanvas(); });

        grp.append(btnUp, btnAl, btnOut);

        const btnDel = document.createElement("button");
        btnDel.type = "button"; btnDel.className = "tt-mini-btn tt-btn-danger"; btnDel.textContent = "Hapus";
        btnDel.addEventListener("click", () => {
          items = items.filter((x) => x.id !== it.id);
          selectedId = null;
          renderAll();
        });

        foot.append(grp, btnDel);
        ed.appendChild(foot);
        card.appendChild(ed);
      } else {
        card.addEventListener("click", () => {
          selectedId = it.id;
          renderAll();
        });
      }

      listEl.appendChild(card);
    }
  }

  function renderAll() {
    renderCanvas(false);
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
      const worker = await window.Tesseract.createWorker(langEl.value, 1, {
        logger: (m) => {
          if (typeof m.progress === "number") {
            const pct = Math.min(100, Math.round(m.progress * 100));
            progressFill.style.width = `${pct}%`;
            progressText.textContent = `${pct}%`;
          }
        },
      });
      activeWorker = worker;
      const res = await worker.recognize(canvas.toDataURL("image/png"));
      await worker.terminate();
      activeWorker = null;
      if (cancelRequested) return;
      ocrData = {
        words: res.data.words || [],
        lines: res.data.lines || [],
        blocks: res.data.blocks || [],
      };
      applyFilterAndMode();
    } catch (err) {
      if (!cancelRequested) alert("OCR gagal dijalankan: " + (err?.message || err));
    } finally {
      modalEl.classList.remove("show");
    }
  }

  const dropzone = document.getElementById("ttDropzone");
  const stageEl = document.getElementById("ttStage");
  const loadedActions = document.getElementById("ttLoadedActions");
  const editorWrap = document.getElementById("ttEditorWrap");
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
      canvas.hidden = false;
      if (placeholder) placeholder.hidden = true;
      if (dropzone) dropzone.style.display = "none";
      if (stageEl) stageEl.style.display = "flex";
      if (loadedActions) loadedActions.style.display = "flex";
      if (editorWrap) editorWrap.style.display = "flex";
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
    ocrData = { words: [], lines: [], blocks: [] };
    items = [];
    selectedId = null;
    renderAll();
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
    if (!baseImg) return alert("Pilih gambar dulu.");
    const cw = canvas.width, ch = canvas.height;
    const it = makeItem({
      text: "Teks Baru",
      confidence: 100,
      bbox: { x0: Math.round(cw * 0.2), y0: Math.round(ch * 0.42), x1: Math.round(cw * 0.8), y1: Math.round(ch * 0.52) },
    }, `m_${nextManualId++}`);
    it.replacement = "Teks Baru";
    items.push(it);
    selectedId = it.id;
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

  canvas.addEventListener("click", (e) => {
    if (!baseImg) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const hit = items.find((it) => x >= it.bbox.x0 && x <= it.bbox.x1 && y >= it.bbox.y0 && y <= it.bbox.y1);
    selectedId = hit ? hit.id : null;
    renderAll();
  });

  document.querySelectorAll(".tt-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tt-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.mode;
      applyFilterAndMode();
    });
  });

  showBoxesEl.addEventListener("change", () => renderCanvas(false));
  langEl.addEventListener("change", updateSummary);
  minConfEl.addEventListener("input", () => { updateSummary(); applyFilterAndMode(); });
  updateSummary();
})();
