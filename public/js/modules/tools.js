(function () {
  const root = document.getElementById("tab-tools");
  if (!root) return;

  // Sub-tab switcher
  const subBtns = root.querySelectorAll(".tools-subtab");
  const panels = root.querySelectorAll(".tools-panel");
  subBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.subtab;
      subBtns.forEach((b) => b.classList.toggle("active", b === btn));
      panels.forEach((p) => {
        p.hidden = p.id !== "sub-" + target;
      });
    });
  });

  const fmtSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // === 1. KOMPRES FOTO (bisa sampai burik 5%) ===
  const compInput = document.getElementById("toolCompInput");
  const compQuality = document.getElementById("toolCompQuality");
  const compQualityVal = document.getElementById("toolCompQualityVal");
  const compFormat = document.getElementById("toolCompFormat");
  const compBtn = document.getElementById("toolCompBtn");
  const compInfo = document.getElementById("toolCompInfo");
  const compPreview = document.getElementById("toolCompPreview");
  const compDownload = document.getElementById("toolCompDownload");
  let compFile = null;
  let compUrl = null;

  if (compQuality) {
    compQuality.addEventListener("input", () => {
      compQualityVal.textContent = compQuality.value + "%";
    });
  }
  if (compInput) {
    compInput.addEventListener("change", () => {
      compFile = compInput.files[0] || null;
      compInfo.textContent = compFile
        ? `File dipilih: ${compFile.name} (${fmtSize(compFile.size)})`
        : "";
    });
  }
  if (compBtn) {
    compBtn.addEventListener("click", () => {
      if (!compFile) return alert("Pilih foto terlebih dahulu.");
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (e) => {
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const q = Number(compQuality.value) / 100;
          // Jika kualitas sangat rendah, turunkan sedikit resolusi biar makin kecil/burik
          const scale = q <= 0.15 ? 0.55 : q <= 0.3 ? 0.75 : 1;
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const mime = compFormat.value;
          canvas.toBlob(
            (blob) => {
              if (!blob) return alert("Gagal mengompres gambar.");
              if (compUrl) URL.revokeObjectURL(compUrl);
              compUrl = URL.createObjectURL(blob);
              compPreview.src = compUrl;
              compPreview.hidden = false;
              compDownload.href = compUrl;
              const ext = mime === "image/webp" ? "webp" : "jpg";
              compDownload.download = `kompres-${compQuality.value}pct.${ext}`;
              compDownload.hidden = false;
              const diff = Math.round((1 - blob.size / compFile.size) * 100);
              compInfo.textContent = `Awal: ${fmtSize(compFile.size)} → Hasil: ${fmtSize(blob.size)} (${diff > 0 ? "-" + diff + "%" : "+" + Math.abs(diff) + "%"}) • ${canvas.width}×${canvas.height}px`;
            },
            mime,
            q
          );
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(compFile);
    });
  }

  // === 2. IMAGE RESIZE ===
  const resInput = document.getElementById("toolResInput");
  const resW = document.getElementById("toolResW");
  const resH = document.getElementById("toolResH");
  const resLock = document.getElementById("toolResLock");
  const resBtn = document.getElementById("toolResBtn");
  const resInfo = document.getElementById("toolResInfo");
  const resPreview = document.getElementById("toolResPreview");
  const resDownload = document.getElementById("toolResDownload");
  let resFile = null;
  let resImg = null;
  let resRatio = 1;
  let resUrl = null;

  if (resInput) {
    resInput.addEventListener("change", () => {
      resFile = resInput.files[0] || null;
      if (!resFile) return;
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (e) => {
        img.onload = () => {
          resImg = img;
          resRatio = img.width / img.height;
          resW.value = img.width;
          resH.value = img.height;
          resInfo.textContent = `Ukuran asli: ${img.width}×${img.height}px (${fmtSize(resFile.size)})`;
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(resFile);
    });
  }
  if (resW) {
    resW.addEventListener("input", () => {
      if (resLock.checked && resRatio && resW.value) {
        resH.value = Math.max(1, Math.round(Number(resW.value) / resRatio));
      }
    });
  }
  if (resH) {
    resH.addEventListener("input", () => {
      if (resLock.checked && resRatio && resH.value) {
        resW.value = Math.max(1, Math.round(Number(resH.value) * resRatio));
      }
    });
  }
  if (resBtn) {
    resBtn.addEventListener("click", () => {
      if (!resImg) return alert("Pilih gambar terlebih dahulu.");
      const w = Math.max(1, Number(resW.value) || resImg.width);
      const h = Math.max(1, Number(resH.value) || resImg.height);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(resImg, 0, 0, w, h);
      canvas.toBlob((blob) => {
        if (!blob) return alert("Gagal meresize gambar.");
        if (resUrl) URL.revokeObjectURL(resUrl);
        resUrl = URL.createObjectURL(blob);
        resPreview.src = resUrl;
        resPreview.hidden = false;
        resDownload.href = resUrl;
        resDownload.download = `resize-${w}x${h}.png`;
        resDownload.hidden = false;
        resInfo.textContent = `Selesai: ${w}×${h}px (${fmtSize(blob.size)})`;
      }, "image/png");
    });
  }

  // === 3. PDF MERGER (lazy-load pdf-lib agar ringan) ===
  const pdfInput = document.getElementById("toolPdfInput");
  const pdfBtn = document.getElementById("toolPdfBtn");
  const pdfInfo = document.getElementById("toolPdfInfo");
  let pdfUrl = null;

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

  if (pdfInput) {
    pdfInput.addEventListener("change", () => {
      const files = Array.from(pdfInput.files || []);
      pdfInfo.textContent = files.length
        ? `${files.length} file PDF dipilih (${fmtSize(files.reduce((a, f) => a + f.size, 0))})`
        : "";
    });
  }
  if (pdfBtn) {
    pdfBtn.addEventListener("click", async () => {
      const files = Array.from(pdfInput.files || []);
      if (files.length < 2) return alert("Pilih minimal 2 file PDF.");
      const totalSize = files.reduce((a, f) => a + f.size, 0);
      if (totalSize > 25 * 1024 * 1024) {
        return alert("Total ukuran melebihi 25 MB agar browser HP tetap aman.");
      }
      pdfBtn.disabled = true;
      pdfInfo.textContent = "Memproses penggabungan PDF...";
      try {
        const { PDFDocument } = await loadPdfLib();
        const merged = await PDFDocument.create();
        for (const f of files) {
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
        pdfInfo.textContent = `Berhasil digabung: ${files.length} file (${fmtSize(blob.size)})`;
      } catch (err) {
        pdfInfo.textContent = "Gagal: " + err.message;
      } finally {
        pdfBtn.disabled = false;
      }
    });
  }
})();
