(function () {
  const root = document.getElementById("tab-tools");
  if (!root) return;

  const fmtSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // === SUB-TAB SWITCHER (Kompres / Resize / PDF) ===
  const subBtns = root.querySelectorAll(".tools-subtab");
  const panels = root.querySelectorAll(".tools-panel");
  subBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.subtab;
      subBtns.forEach((b) => b.classList.toggle("active", b === btn));
      panels.forEach((p) => {
        p.classList.toggle("is-hidden", p.id !== "sub-" + target);
      });
    });
  });

  // === 1. KOMPRES FOTO (chip custom, preview besar + bandingkan Asli/Hasil) ===
  const compInput = document.getElementById("toolCompInput");
  const compEmpty = document.getElementById("compEmpty");
  const compStage = document.getElementById("compStage");
  const compThumb = document.getElementById("toolCompPreview");
  const compBadge = document.getElementById("compBadge");
  const compName = document.getElementById("compFileName");
  const compMeta = document.getElementById("compFileMeta");
  const compTargetDim = document.getElementById("compTargetDim");
  const compToggleOrig = document.getElementById("compToggleOrig");
  const compChange = document.getElementById("compChangeBtn");
  const compQuality = document.getElementById("toolCompQuality");
  const compQualityVal = document.getElementById("toolCompQualityVal");
  const compBtn = document.getElementById("toolCompBtn");
  const compInfo = document.getElementById("toolCompInfo");
  const compDownload = document.getElementById("toolCompDownload");

  let compFile = null;
  let compImg = null;
  let compResultUrl = null;
  let compOrigUrl = null;
  let compScale = 1;
  let compFormat = "image/jpeg";
  let showingOrig = true;

  function updateTargetDim() {
    if (!compImg || !compTargetDim) return;
    const w = Math.max(1, Math.round(compImg.width * compScale));
    const h = Math.max(1, Math.round(compImg.height * compScale));
    compTargetDim.textContent = `${w}×${h} px`;
  }

  document.querySelectorAll("#compScaleChips .tl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#compScaleChips .tl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      compScale = Number(btn.dataset.scale) || 1;
      updateTargetDim();
    });
  });

  document.querySelectorAll("#compFormatChips .tl-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#compFormatChips .tl-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      compFormat = btn.dataset.format || "image/jpeg";
    });
  });

  function loadCompFile(file) {
    if (!file) return;
    compFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        compImg = img;
        if (compOrigUrl) URL.revokeObjectURL(compOrigUrl);
        compOrigUrl = URL.createObjectURL(file);
        compThumb.src = compOrigUrl;
        showingOrig = true;
        if (compBadge) compBadge.textContent = "Asli";
        compToggleOrig?.classList.add("is-hidden");
        compName.textContent = file.name;
        compMeta.textContent = `${img.width}×${img.height} px • ${fmtSize(file.size)}`;
        updateTargetDim();
        compEmpty.classList.add("is-hidden");
        compStage.classList.remove("is-hidden");
        compDownload.classList.add("is-hidden");
        compInfo.textContent = "";
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  compToggleOrig?.addEventListener("click", () => {
    if (!compOrigUrl || !compResultUrl) return;
    showingOrig = !showingOrig;
    compThumb.src = showingOrig ? compOrigUrl : compResultUrl;
    if (compBadge) compBadge.textContent = showingOrig ? "Asli" : "Hasil";
    compToggleOrig.textContent = showingOrig ? "Lihat Hasil" : "Lihat Asli";
  });

  compInput?.addEventListener("change", () => {
    loadCompFile(compInput.files[0]);
    compInput.value = "";
  });
  compChange?.addEventListener("click", () => compInput?.click());
  document.getElementById("compPickBtn")?.addEventListener("click", () => compInput?.click());
  compQuality?.addEventListener("input", () => {
    compQualityVal.textContent = compQuality.value + "%";
  });

  compBtn?.addEventListener("click", () => {
    if (!compImg || !compFile) return;
    const q = Number(compQuality.value) / 100;
    const w = Math.max(1, Math.round(compImg.width * compScale));
    const h = Math.max(1, Math.round(compImg.height * compScale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(compImg, 0, 0, w, h);

    canvas.toBlob(
      (blob) => {
        if (!blob) return alert("Gagal mengompres gambar.");
        if (compResultUrl) URL.revokeObjectURL(compResultUrl);
        compResultUrl = URL.createObjectURL(blob);
        compThumb.src = compResultUrl;
        showingOrig = false;
        if (compBadge) compBadge.textContent = "Hasil";
        if (compToggleOrig) {
          compToggleOrig.textContent = "Lihat Asli";
          compToggleOrig.classList.remove("is-hidden");
        }
        const diff = Math.round((1 - blob.size / compFile.size) * 100);
        const badge = diff > 0 ? `-${diff}% lebih kecil` : `+${Math.abs(diff)}%`;
        compInfo.textContent = `Hasil: ${w}×${h} px • ${fmtSize(blob.size)} (${badge})`;
        compDownload.href = compResultUrl;
        const ext = compFormat === "image/webp" ? "webp" : "jpg";
        compDownload.download = `kompres-${compQuality.value}pct.${ext}`;
        compDownload.classList.remove("is-hidden");
      },
      compFormat,
      q
    );
  });

  // === 2. RESIZE GAMBAR (2-step preview + atur resolusi px) ===
  const resInput = document.getElementById("toolResInput");
  const resEmpty = document.getElementById("resEmpty");
  const resStage = document.getElementById("resStage");
  const resThumb = document.getElementById("toolResPreview");
  const resName = document.getElementById("resFileName");
  const resMeta = document.getElementById("resFileMeta");
  const resChange = document.getElementById("resChangeBtn");
  const resW = document.getElementById("toolResW");
  const resH = document.getElementById("toolResH");
  const resLock = document.getElementById("toolResLock");
  const resBtn = document.getElementById("toolResBtn");
  const resInfo = document.getElementById("toolResInfo");
  const resDownload = document.getElementById("toolResDownload");

  let resImg = null;
  let resRatio = 1;
  let resResultUrl = null;
  let resOrigUrl = null;

  function loadResFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        resImg = img;
        resRatio = img.width / img.height;
        resW.value = img.width;
        resH.value = img.height;
        if (resOrigUrl) URL.revokeObjectURL(resOrigUrl);
        resOrigUrl = URL.createObjectURL(file);
        resThumb.src = resOrigUrl;
        resName.textContent = file.name;
        resMeta.textContent = `${img.width}×${img.height} px • ${fmtSize(file.size)}`;
        resEmpty.classList.add("is-hidden");
        resStage.classList.remove("is-hidden");
        resDownload.classList.add("is-hidden");
        resInfo.textContent = "";
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  resInput?.addEventListener("change", () => {
    loadResFile(resInput.files[0]);
    resInput.value = "";
  });
  resChange?.addEventListener("click", () => resInput?.click());
  document.getElementById("resPickBtn")?.addEventListener("click", () => resInput?.click());

  resW?.addEventListener("input", () => {
    if (resLock.checked && resRatio && resW.value) {
      resH.value = Math.max(1, Math.round(Number(resW.value) / resRatio));
    }
  });
  resH?.addEventListener("input", () => {
    if (resLock.checked && resRatio && resH.value) {
      resW.value = Math.max(1, Math.round(Number(resH.value) * resRatio));
    }
  });

  resBtn?.addEventListener("click", () => {
    if (!resImg) return;
    const w = Math.max(1, Number(resW.value) || resImg.width);
    const h = Math.max(1, Number(resH.value) || resImg.height);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(resImg, 0, 0, w, h);
    canvas.toBlob((blob) => {
      if (!blob) return alert("Gagal meresize gambar.");
      if (resResultUrl) URL.revokeObjectURL(resResultUrl);
      resResultUrl = URL.createObjectURL(blob);
      resThumb.src = resResultUrl;
      resInfo.textContent = `Selesai: ${w}×${h} px • ${fmtSize(blob.size)}`;
      resDownload.href = resResultUrl;
      resDownload.download = `resize-${w}x${h}.png`;
      resDownload.classList.remove("is-hidden");
    }, "image/png");
  });

  // === 3. GABUNG PDF (FIX: bisa tambah file berkali-kali + hapus per file) ===
  const pdfInput = document.getElementById("toolPdfInput");
  const pdfEmpty = document.getElementById("pdfEmpty");
  const pdfStage = document.getElementById("pdfStage");
  const pdfList = document.getElementById("pdfFileList");
  const pdfAddBtn = document.getElementById("pdfAddMoreBtn");
  const pdfBtn = document.getElementById("toolPdfBtn");
  const pdfInfo = document.getElementById("toolPdfInfo");

  let pdfFiles = [];
  let pdfUrl = null;

  function renderPdfList() {
    pdfList.innerHTML = "";
    if (!pdfFiles.length) {
      pdfEmpty.classList.remove("is-hidden");
      pdfStage.classList.add("is-hidden");
      pdfInfo.textContent = "";
      return;
    }
    pdfEmpty.classList.add("is-hidden");
    pdfStage.classList.remove("is-hidden");
    const total = pdfFiles.reduce((a, f) => a + f.size, 0);
    pdfFiles.forEach((f, idx) => {
      const row = document.createElement("div");
      row.className = "tl-pdf-row";
      row.innerHTML = `
        <div class="tl-pdf-meta">
          <strong>${idx + 1}. ${f.name.replace(/</g, "&lt;")}</strong>
          <span>${fmtSize(f.size)}</span>
        </div>
        <button type="button" class="tl-pdf-del" aria-label="Hapus">×</button>
      `;
      row.querySelector(".tl-pdf-del").addEventListener("click", () => {
        pdfFiles.splice(idx, 1);
        renderPdfList();
      });
      pdfList.appendChild(row);
    });
    pdfInfo.textContent = `${pdfFiles.length} file PDF • Total ${fmtSize(total)}`;
    pdfBtn.disabled = pdfFiles.length < 2;
  }

  document.getElementById("pdfPickBtn")?.addEventListener("click", () => pdfInput?.click());
  pdfAddBtn?.addEventListener("click", () => pdfInput?.click());
  pdfInput?.addEventListener("change", () => {
    const incoming = Array.from(pdfInput.files || []);
    pdfInput.value = ""; // wajib reset biar bisa pilih lagi
    if (!incoming.length) return;
    pdfFiles.push(...incoming);
    renderPdfList();
  });

  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      s.onload = () => resolve(window.PDFLib);
      s.onerror = () => reject(new Error("Gagal memuat library PDF."));
      document.head.appendChild(s);
    });
  }

  pdfBtn?.addEventListener("click", async () => {
    if (pdfFiles.length < 2) return alert("Tambahkan minimal 2 file PDF.");
    const total = pdfFiles.reduce((a, f) => a + f.size, 0);
    if (total > 25 * 1024 * 1024) {
      return alert("Total ukuran melebihi 25 MB.");
    }
    pdfBtn.disabled = true;
    pdfInfo.textContent = "Menggabungkan PDF...";
    try {
      const { PDFDocument } = await loadPdfLib();
      const merged = await PDFDocument.create();
      for (const f of pdfFiles) {
        const buf = await f.arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const bytes = await merged.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      pdfUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = pdfUrl;
      a.download = "merged-7downloader.pdf";
      a.click();
      pdfInfo.textContent = `Selesai! ${pdfFiles.length} PDF digabung (${fmtSize(blob.size)})`;
    } catch (err) {
      pdfInfo.textContent = "Gagal: " + err.message;
    } finally {
      pdfBtn.disabled = pdfFiles.length < 2;
    }
  });
})();
