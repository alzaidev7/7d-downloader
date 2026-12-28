(function () {
  const fmtSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // === 1. KOMPRES FOTO ===
  const compInput = document.getElementById("toolCompInput");
  const compPickBtn = document.getElementById("compPickBtn");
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

  if (compInput && compPickBtn) {
    let compFile = null;
    let compImg = null;
    let compResultUrl = null;
    let compOrigUrl = null;
    let compScale = 1;
    let compFormat = "image/jpeg";
    let showingOrig = true;

    const updateTargetDim = () => {
      if (!compImg || !compTargetDim) return;
      const w = Math.max(1, Math.round(compImg.width * compScale));
      const h = Math.max(1, Math.round(compImg.height * compScale));
      compTargetDim.textContent = `${w}×${h} px`;
    };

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
          if (compThumb) compThumb.src = compOrigUrl;
          showingOrig = true;
          if (compBadge) compBadge.textContent = "Asli";
          compToggleOrig?.classList.add("is-hidden");
          if (compName) compName.textContent = file.name;
          if (compMeta) compMeta.textContent = `${img.width}×${img.height} px • ${fmtSize(file.size)}`;
          updateTargetDim();
          compEmpty?.classList.add("is-hidden");
          compStage?.classList.remove("is-hidden");
          compDownload?.classList.add("is-hidden");
          if (compInfo) compInfo.textContent = "";
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    compToggleOrig?.addEventListener("click", () => {
      if (!compOrigUrl || !compResultUrl || !compThumb) return;
      showingOrig = !showingOrig;
      compThumb.src = showingOrig ? compOrigUrl : compResultUrl;
      if (compBadge) compBadge.textContent = showingOrig ? "Asli" : "Hasil";
      compToggleOrig.textContent = showingOrig ? "Lihat Hasil" : "Lihat Asli";
    });

    compPickBtn.addEventListener("click", () => compInput.click());
    compChange?.addEventListener("click", () => compInput.click());
    compInput.addEventListener("change", () => {
      loadCompFile(compInput.files[0]);
      compInput.value = "";
    });
    compQuality?.addEventListener("input", () => {
      if (compQualityVal) compQualityVal.textContent = compQuality.value + "%";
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
          if (compThumb) compThumb.src = compResultUrl;
          showingOrig = false;
          if (compBadge) compBadge.textContent = "Hasil";
          if (compToggleOrig) {
            compToggleOrig.textContent = "Lihat Asli";
            compToggleOrig.classList.remove("is-hidden");
          }
          const diff = Math.round((1 - blob.size / compFile.size) * 100);
          const badge = diff > 0 ? `-${diff}% lebih kecil` : `+${Math.abs(diff)}%`;
          if (compInfo) compInfo.textContent = `Hasil: ${w}×${h} px • ${fmtSize(blob.size)} (${badge})`;
          if (compDownload) {
            compDownload.href = compResultUrl;
            const ext = compFormat === "image/webp" ? "webp" : "jpg";
            compDownload.download = `kompres-${w}x${h}-${compQuality.value}pct.${ext}`;
            compDownload.classList.remove("is-hidden");
          }
        },
        compFormat,
        q
      );
    });
  }

  // === 2. GABUNG PDF ===
  const pdfInput = document.getElementById("toolPdfInput");
  const pdfPickBtn = document.getElementById("pdfPickBtn");
  const pdfEmpty = document.getElementById("pdfEmpty");
  const pdfStage = document.getElementById("pdfStage");
  const pdfList = document.getElementById("pdfFileList");
  const pdfAddBtn = document.getElementById("pdfAddMoreBtn");
  const pdfBtn = document.getElementById("toolPdfBtn");
  const pdfInfo = document.getElementById("toolPdfInfo");

  if (pdfInput && pdfPickBtn) {
    let pdfFiles = [];
    let pdfUrl = null;

    function renderPdfList() {
      if (!pdfList) return;
      pdfList.innerHTML = "";
      if (!pdfFiles.length) {
        pdfEmpty?.classList.remove("is-hidden");
        pdfStage?.classList.add("is-hidden");
        if (pdfInfo) pdfInfo.textContent = "";
        return;
      }
      pdfEmpty?.classList.add("is-hidden");
      pdfStage?.classList.remove("is-hidden");
      const total = pdfFiles.reduce((a, f) => a + f.size, 0);
      pdfFiles.forEach((f, idx) => {
        const row = document.createElement("div");
        row.className = "tl-pdf-row";
        const meta = document.createElement("div");
        meta.className = "tl-pdf-meta";
        const st = document.createElement("strong");
        st.textContent = `${idx + 1}. ${f.name}`;
        const sp = document.createElement("span");
        sp.textContent = fmtSize(f.size);
        meta.append(st, sp);
        const del = document.createElement("button");
        del.type = "button";
        del.className = "tl-pdf-del";
        del.setAttribute("aria-label", "Hapus");
        del.textContent = "×";
        row.append(meta, del);
        row.querySelector(".tl-pdf-del").addEventListener("click", () => {
          pdfFiles.splice(idx, 1);
          renderPdfList();
        });
        pdfList.appendChild(row);
      });
      if (pdfInfo) pdfInfo.textContent = `${pdfFiles.length} file PDF • Total ${fmtSize(total)}`;
      if (pdfBtn) pdfBtn.disabled = pdfFiles.length < 2;
    }

    pdfPickBtn.addEventListener("click", () => pdfInput.click());
    pdfAddBtn?.addEventListener("click", () => pdfInput.click());
    pdfInput.addEventListener("change", () => {
      const incoming = Array.from(pdfInput.files || []);
      pdfInput.value = "";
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
      if (total > 25 * 1024 * 1024) return alert("Total ukuran melebihi 25 MB.");
      pdfBtn.disabled = true;
      if (pdfInfo) pdfInfo.textContent = "Menggabungkan PDF...";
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
        if (pdfInfo) pdfInfo.textContent = `Selesai! ${pdfFiles.length} PDF digabung (${fmtSize(blob.size)})`;
      } catch (err) {
        if (pdfInfo) pdfInfo.textContent = "Gagal: " + err.message;
      } finally {
        pdfBtn.disabled = pdfFiles.length < 2;
      }
    });
  }
})();
