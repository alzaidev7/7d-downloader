(function () {
  const fmtSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const MAX_IMG_BYTES = 10 * 1024 * 1024;   // 10 MB per foto
  const MAX_PDF_BYTES = 25 * 1024 * 1024;   // 25 MB per PDF

  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      s.onload = () => resolve(window.PDFLib);
      s.onerror = () => reject(new Error("Gagal memuat library PDF. Periksa koneksi internet."));
      document.head.appendChild(s);
    });
  }

  function setProgress(wrap, bar, textEl, pct, msg) {
    if (!wrap) return;
    wrap.classList.remove("is-hidden");
    if (bar) bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    if (textEl) textEl.textContent = msg;
  }

  function hideProgress(wrap) {
    wrap?.classList.add("is-hidden");
  }

  function showErr(el, msg) {
    if (!el) return;
    el.textContent = msg || "";
    el.classList.toggle("is-hidden", !msg);
  }

  // ============================================================
  // 1. FOTO KE PDF (/foto-ke-pdf/)
  // ============================================================
  const f2pInput = document.getElementById("f2pInput");
  if (f2pInput) {
    const f2pPick = document.getElementById("f2pPickBtn");
    const f2pAdd = document.getElementById("f2pAddBtn");
    const f2pEmpty = document.getElementById("f2pEmpty");
    const f2pStage = document.getElementById("f2pStage");
    const f2pList = document.getElementById("f2pList");
    const f2pBtn = document.getElementById("f2pConvertBtn");
    const f2pCancel = document.getElementById("f2pCancelBtn");
    const f2pProg = document.getElementById("f2pProgress");
    const f2pBar = document.getElementById("f2pProgressBar");
    const f2pProgTxt = document.getElementById("f2pProgressText");
    const f2pErr = document.getElementById("f2pError");
    const f2pInfo = document.getElementById("f2pInfo");
    const f2pDl = document.getElementById("f2pDownload");

    let files = [];
    let cancelFlag = false;
    let outUrl = null;
    let fitMode = "a4";

    document.querySelectorAll("#f2pSizeChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#f2pSizeChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        fitMode = c.dataset.fit || "a4";
      });
    });

    function renderList() {
      f2pList.innerHTML = "";
      showErr(f2pErr, "");
      if (!files.length) {
        f2pEmpty.classList.remove("is-hidden");
        f2pStage.classList.add("is-hidden");
        return;
      }
      f2pEmpty.classList.add("is-hidden");
      f2pStage.classList.remove("is-hidden");
      const total = files.reduce((a, f) => a + f.size, 0);
      files.forEach((f, idx) => {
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
          files.splice(idx, 1);
          f2pDl.classList.add("is-hidden");
          renderList();
        });
        f2pList.appendChild(row);
      });
      f2pInfo.textContent = `${files.length} foto • Total ${fmtSize(total)}`;
    }

    f2pPick?.addEventListener("click", () => f2pInput.click());
    f2pAdd?.addEventListener("click", () => f2pInput.click());
    const readFileAsDataUrl = (file) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(`Tidak bisa membaca file "${file.name}".`));
        reader.readAsDataURL(file);
      });

    f2pInput.addEventListener("change", async () => {
      const incoming = Array.from(f2pInput.files || []);
      f2pInput.value = "";
      showErr(f2pErr, "");
      for (const f of incoming) {
        if (!f.type.startsWith("image/")) {
          showErr(f2pErr, `File "${f.name}" bukan gambar.`);
          continue;
        }
        if (f.size > MAX_IMG_BYTES) {
          showErr(f2pErr, `File "${f.name}" melebihi batas 10 MB per foto.`);
          continue;
        }
        try {
          const dataUrl = await readFileAsDataUrl(f);
          files.push({ name: f.name, size: f.size, dataUrl });
        } catch (err) {
          showErr(f2pErr, err.message);
        }
      }
      renderList();
    });

    f2pCancel?.addEventListener("click", () => {
      cancelFlag = true;
    });

    f2pBtn?.addEventListener("click", async () => {
      if (!files.length) return showErr(f2pErr, "Pilih minimal 1 foto.");
      const total = files.reduce((a, f) => a + f.size, 0);
      if (total > MAX_PDF_BYTES) return showErr(f2pErr, "Total ukuran foto melebihi batas 25 MB.");

      cancelFlag = false;
      showErr(f2pErr, "");
      f2pDl.classList.add("is-hidden");
      f2pBtn.disabled = true;
      f2pCancel.classList.remove("is-hidden");
      setProgress(f2pProg, f2pBar, f2pProgTxt, 5, "Memuat library PDF...");

      try {
        const { PDFDocument } = await loadPdfLib();
        const pdfDoc = await PDFDocument.create();

        for (let i = 0; i < files.length; i++) {
          if (cancelFlag) throw new Error("CANCELLED");
          const f = files[i];
          setProgress(
            f2pProg,
            f2pBar,
            f2pProgTxt,
            10 + Math.round((i / files.length) * 80),
            `Memproses foto ${i + 1} dari ${files.length}...`
          );

          // Decode dari dataUrl di memori agar aman dibaca berulang kali
          const img = await new Promise((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = () => reject(new Error(`Foto "${f.name}" gagal dibaca atau format tidak didukung.`));
            el.src = f.dataUrl;
          });
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const jpgBlob = await new Promise((r, rej) =>
            canvas.toBlob((b) => (b ? r(b) : rej(new Error(`Gagal mengonversi "${f.name}".`))), "image/jpeg", 0.9)
          );
          const jpgBytes = await jpgBlob.arrayBuffer();
          const jpgImg = await pdfDoc.embedJpg(jpgBytes);

          if (fitMode === "a4") {
            const pageW = 595.28;
            const pageH = 841.89;
            const margin = 20;
            const scale = Math.min(
              (pageW - margin * 2) / jpgImg.width,
              (pageH - margin * 2) / jpgImg.height
            );
            const drawW = jpgImg.width * scale;
            const drawH = jpgImg.height * scale;
            const page = pdfDoc.addPage([pageW, pageH]);
            page.drawImage(jpgImg, {
              x: (pageW - drawW) / 2,
              y: (pageH - drawH) / 2,
              width: drawW,
              height: drawH,
            });
          } else {
            const page = pdfDoc.addPage([jpgImg.width, jpgImg.height]);
            page.drawImage(jpgImg, { x: 0, y: 0, width: jpgImg.width, height: jpgImg.height });
          }
        }

        if (cancelFlag) throw new Error("CANCELLED");
        setProgress(f2pProg, f2pBar, f2pProgTxt, 95, "Menyusun file PDF...");
        const bytes = await pdfDoc.save();
        const blob = new Blob([bytes], { type: "application/pdf" });
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);

        f2pDl.href = outUrl;
        f2pDl.download = "foto-ke-pdf-7downloader.pdf";
        f2pDl.classList.remove("is-hidden");
        f2pInfo.textContent = `Selesai! ${files.length} halaman • ${fmtSize(blob.size)}`;
        setProgress(f2pProg, f2pBar, f2pProgTxt, 100, "PDF siap diunduh.");
      } catch (err) {
        if (err.message === "CANCELLED") {
          hideProgress(f2pProg);
          f2pInfo.textContent = "Proses dibatalkan.";
        } else {
          hideProgress(f2pProg);
          showErr(f2pErr, "Gagal membuat PDF: " + err.message);
        }
      } finally {
        f2pBtn.disabled = false;
        f2pCancel.classList.add("is-hidden");
      }
    });
  }

  // ============================================================
  // 2. PISAH PDF (/pisah-pdf/)
  // ============================================================
  const spInput = document.getElementById("spInput");
  if (spInput) {
    const spPick = document.getElementById("spPickBtn");
    const spChange = document.getElementById("spChangeBtn");
    const spEmpty = document.getElementById("spEmpty");
    const spStage = document.getElementById("spStage");
    const spName = document.getElementById("spFileName");
    const spMeta = document.getElementById("spFileMeta");
    const spRange = document.getElementById("spRange");
    const spBtn = document.getElementById("spSplitBtn");
    const spCancel = document.getElementById("spCancelBtn");
    const spProg = document.getElementById("spProgress");
    const spBar = document.getElementById("spProgressBar");
    const spProgTxt = document.getElementById("spProgressText");
    const spErr = document.getElementById("spError");
    const spInfo = document.getElementById("spInfo");
    const spDl = document.getElementById("spDownload");

    let pdfBuf = null;
    let totalPages = 0;
    let cancelFlag = false;
    let outUrl = null;

    function parseRanges(str, max) {
      const pages = new Set();
      const parts = str.split(",").map((s) => s.trim()).filter(Boolean);
      for (const p of parts) {
        if (p.includes("-")) {
          const [a, b] = p.split("-").map((n) => parseInt(n.trim(), 10));
          if (!a || !b || a < 1 || b < 1 || a > max || b > max || a > b) {
            throw new Error(`Rentang "${p}" tidak valid (halaman tersedia: 1–${max}).`);
          }
          for (let i = a; i <= b; i++) pages.add(i - 1);
        } else {
          const n = parseInt(p, 10);
          if (!n || n < 1 || n > max) {
            throw new Error(`Halaman "${p}" tidak valid (tersedia: 1–${max}).`);
          }
          pages.add(n - 1);
        }
      }
      return Array.from(pages).sort((x, y) => x - y);
    }

    spPick?.addEventListener("click", () => spInput.click());
    spChange?.addEventListener("click", () => spInput.click());
    spCancel?.addEventListener("click", () => { cancelFlag = true; });

    spInput.addEventListener("change", async () => {
      const f = spInput.files[0];
      spInput.value = "";
      if (!f) return;
      showErr(spErr, "");
      spDl.classList.add("is-hidden");
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        return showErr(spErr, "File harus berformat PDF.");
      }
      if (f.size > MAX_PDF_BYTES) {
        return showErr(spErr, "Ukuran PDF melebihi batas 25 MB.");
      }
      setProgress(spProg, spBar, spProgTxt, 25, "Membaca jumlah halaman PDF...");
      try {
        const { PDFDocument } = await loadPdfLib();
        pdfBuf = await f.arrayBuffer();
        const doc = await PDFDocument.load(pdfBuf);
        totalPages = doc.getPageCount();
        spName.textContent = f.name;
        spMeta.textContent = `${totalPages} halaman • ${fmtSize(f.size)}`;
        spRange.value = totalPages > 1 ? `1-${Math.min(2, totalPages)}` : "1";
        spEmpty.classList.add("is-hidden");
        spStage.classList.remove("is-hidden");
        spInfo.textContent = "";
      } catch (err) {
        showErr(spErr, "Gagal membaca PDF: " + err.message);
      } finally {
        hideProgress(spProg);
      }
    });

    spBtn?.addEventListener("click", async () => {
      if (!pdfBuf || !totalPages) return showErr(spErr, "Pilih file PDF terlebih dahulu.");
      showErr(spErr, "");
      spDl.classList.add("is-hidden");
      let indices;
      try {
        indices = parseRanges(spRange.value || "1", totalPages);
        if (!indices.length) throw new Error("Masukkan minimal 1 halaman.");
      } catch (e) {
        return showErr(spErr, e.message);
      }

      cancelFlag = false;
      spBtn.disabled = true;
      spCancel.classList.remove("is-hidden");
      setProgress(spProg, spBar, spProgTxt, 20, "Mengekstrak halaman...");
      try {
        const { PDFDocument } = await loadPdfLib();
        const srcDoc = await PDFDocument.load(pdfBuf);
        const outDoc = await PDFDocument.create();
        for (let i = 0; i < indices.length; i++) {
          if (cancelFlag) throw new Error("CANCELLED");
          setProgress(spProg, spBar, spProgTxt, 20 + Math.round((i / indices.length) * 70), `Menyalin halaman ${indices[i] + 1}...`);
          const [page] = await outDoc.copyPages(srcDoc, [indices[i]]);
          outDoc.addPage(page);
        }
        const bytes = await outDoc.save();
        const blob = new Blob([bytes], { type: "application/pdf" });
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);
        spDl.href = outUrl;
        spDl.download = "pisah-pdf-7downloader.pdf";
        spDl.classList.remove("is-hidden");
        spInfo.textContent = `Selesai! ${indices.length} halaman diekstrak (${fmtSize(blob.size)})`;
        setProgress(spProg, spBar, spProgTxt, 100, "PDF hasil pisah siap diunduh.");
      } catch (err) {
        hideProgress(spProg);
        if (err.message === "CANCELLED") {
          spInfo.textContent = "Proses dibatalkan.";
        } else {
          showErr(spErr, "Gagal memisah PDF: " + err.message);
        }
      } finally {
        spBtn.disabled = false;
        spCancel.classList.add("is-hidden");
      }
    });
  }

  // ============================================================
  // 3. KONVERSI GAMBAR (/konversi-gambar/)
  // ============================================================
  const cvInput = document.getElementById("cvInput");
  if (cvInput) {
    const cvPick = document.getElementById("cvPickBtn");
    const cvChange = document.getElementById("cvChangeBtn");
    const cvEmpty = document.getElementById("cvEmpty");
    const cvStage = document.getElementById("cvStage");
    const cvThumb = document.getElementById("cvPreview");
    const cvName = document.getElementById("cvFileName");
    const cvMeta = document.getElementById("cvFileMeta");
    const cvBtn = document.getElementById("cvConvertBtn");
    const cvErr = document.getElementById("cvError");
    const cvInfo = document.getElementById("cvInfo");
    const cvDl = document.getElementById("cvDownload");

    let cvImg = null;
    let cvOrigName = "gambar";
    let cvFormat = "image/png";
    let outUrl = null;
    let origUrl = null;

    document.querySelectorAll("#cvFormatChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#cvFormatChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        cvFormat = c.dataset.format || "image/png";
      });
    });

    cvPick?.addEventListener("click", () => cvInput.click());
    cvChange?.addEventListener("click", () => cvInput.click());
    cvInput.addEventListener("change", () => {
      const f = cvInput.files[0];
      cvInput.value = "";
      if (!f) return;
      showErr(cvErr, "");
      if (!f.type.startsWith("image/")) return showErr(cvErr, "Pilih file gambar JPG, PNG, atau WebP.");
      if (f.size > MAX_IMG_BYTES) return showErr(cvErr, "Ukuran gambar melebihi batas 10 MB.");
      cvOrigName = f.name.replace(/\.[^.]+$/, "");
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          cvImg = img;
          if (origUrl) URL.revokeObjectURL(origUrl);
          origUrl = URL.createObjectURL(f);
          cvThumb.src = origUrl;
          cvName.textContent = f.name;
          cvMeta.textContent = `${img.width}×${img.height} px • ${fmtSize(f.size)}`;
          cvEmpty.classList.add("is-hidden");
          cvStage.classList.remove("is-hidden");
          cvDl.classList.add("is-hidden");
          cvInfo.textContent = "";
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(f);
    });

    cvBtn?.addEventListener("click", () => {
      if (!cvImg) return showErr(cvErr, "Pilih gambar terlebih dahulu.");
      const canvas = document.createElement("canvas");
      canvas.width = cvImg.width;
      canvas.height = cvImg.height;
      const ctx = canvas.getContext("2d");
      if (cvFormat === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(cvImg, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) return showErr(cvErr, "Gagal mengonversi gambar.");
          if (outUrl) URL.revokeObjectURL(outUrl);
          outUrl = URL.createObjectURL(blob);
          const ext = cvFormat === "image/webp" ? "webp" : cvFormat === "image/jpeg" ? "jpg" : "png";
          cvDl.href = outUrl;
          cvDl.download = `${cvOrigName}.${ext}`;
          cvDl.classList.remove("is-hidden");
          cvInfo.textContent = `Selesai! Format ${ext.toUpperCase()} • ${fmtSize(blob.size)}`;
        },
        cvFormat,
        0.92
      );
    });
  }

  // ============================================================
  // 4. TARGET UKURAN (KB) di KOMPRES FOTO (/kompres-foto/)
  // ============================================================
  const compTargetBtn = document.getElementById("compTargetKbBtn");
  const compTargetInput = document.getElementById("compTargetKb");
  const compTargetProg = document.getElementById("compProgress");
  const compTargetBar = document.getElementById("compProgressBar");
  const compTargetTxt = document.getElementById("compProgressText");
  const compTargetCancel = document.getElementById("compCancelBtn");

  if (compTargetBtn && compTargetInput) {
    let cancelKb = false;
    compTargetCancel?.addEventListener("click", () => { cancelKb = true; });

    compTargetBtn.addEventListener("click", async () => {
      const targetKb = Number(compTargetInput.value);
      const previewEl = document.getElementById("toolCompPreview");
      const dlEl = document.getElementById("toolCompDownload");
      const infoEl = document.getElementById("toolCompInfo");
      if (!targetKb || targetKb < 5) {
        return alert("Masukkan target ukuran minimal 5 KB.");
      }
      if (!previewEl || !previewEl.src) {
        return alert("Pilih foto terlebih dahulu.");
      }

      cancelKb = false;
      compTargetBtn.disabled = true;
      compTargetCancel?.classList.remove("is-hidden");
      setProgress(compTargetProg, compTargetBar, compTargetTxt, 15, `Mencari kualitas untuk ≤ ${targetKb} KB...`);

      try {
        const img = new Image();
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = rej;
          img.src = previewEl.dataset.origSrc || previewEl.src;
        });

        const targetBytes = targetKb * 1024;
        const activeFmt = document.querySelector("#compFormatChips .tl-chip.active")?.dataset.format || "image/jpeg";
        let scale = Number(document.querySelector("#compScaleChips .tl-chip.active")?.dataset.scale || 1);
        let bestBlob = null;
        let bestW = img.width;
        let bestH = img.height;

        for (let attempt = 0; attempt < 3; attempt++) {
          let lo = 0.05;
          let hi = 0.95;
          const w = Math.max(32, Math.round(img.width * scale));
          const h = Math.max(32, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);

          for (let step = 0; step < 6; step++) {
            if (cancelKb) throw new Error("CANCELLED");
            const mid = (lo + hi) / 2;
            const blob = await new Promise((r) => canvas.toBlob(r, activeFmt, mid));
            setProgress(
              compTargetProg,
              compTargetBar,
              compTargetTxt,
              20 + Math.round(((attempt * 6 + step) / 18) * 75),
              `Menguji kualitas ${Math.round(mid * 100)}% (${fmtSize(blob.size)})...`
            );
            if (blob.size <= targetBytes) {
              bestBlob = blob;
              bestW = w;
              bestH = h;
              lo = mid;
            } else {
              hi = mid;
            }
          }
          if (bestBlob) break;
          scale *= 0.65;
        }

        if (!bestBlob) {
          throw new Error(`Target ${targetKb} KB terlalu kecil untuk gambar ini. Coba naikkan target KB.`);
        }
        const url = URL.createObjectURL(bestBlob);
        previewEl.src = url;
        const badge = document.getElementById("compBadge");
        if (badge) badge.textContent = "Hasil";
        if (infoEl) infoEl.textContent = `Target tercapai: ${bestW}×${bestH} px • ${fmtSize(bestBlob.size)}`;
        if (dlEl) {
          const ext = activeFmt === "image/webp" ? "webp" : "jpg";
          dlEl.href = url;
          dlEl.download = `target-${targetKb}kb.${ext}`;
          dlEl.classList.remove("is-hidden");
        }
        setProgress(compTargetProg, compTargetBar, compTargetTxt, 100, "Selesai!");
      } catch (err) {
        hideProgress(compTargetProg);
        if (err.message !== "CANCELLED") alert(err.message);
      } finally {
        compTargetBtn.disabled = false;
        compTargetCancel?.classList.add("is-hidden");
      }
    });
  }

  // ============================================================
  // 5. WATERMARK KTP / DOKUMEN (/watermark-dokumen/)
  // ============================================================
  const wmInput = document.getElementById("wmInput");
  if (wmInput) {
    const wmPick = document.getElementById("wmPickBtn");
    const wmChange = document.getElementById("wmChangeBtn");
    const wmEmpty = document.getElementById("wmEmpty");
    const wmStage = document.getElementById("wmStage");
    const wmCanvas = document.getElementById("wmCanvas");
    const wmText = document.getElementById("wmText");
    const wmOpacity = document.getElementById("wmOpacity");
    const wmOpacityVal = document.getElementById("wmOpacityVal");
    const wmSize = document.getElementById("wmSize");
    const wmSizeVal = document.getElementById("wmSizeVal");
    const wmColor = document.getElementById("wmColor");
    const wmDl = document.getElementById("wmDownload");
    const wmErr = document.getElementById("wmError");

    let wmImg = null;
    let outUrl = null;

    function drawWatermark() {
      if (!wmImg || !wmCanvas) return;
      const ctx = wmCanvas.getContext("2d");
      wmCanvas.width = wmImg.width;
      wmCanvas.height = wmImg.height;
      ctx.drawImage(wmImg, 0, 0);

      const text = (wmText.value || "CONTOH - HANYA UNTUK VERIFIKASI").trim();
      const alpha = Number(wmOpacity.value) / 100;
      const scale = Number(wmSize.value) / 100;
      const fontSize = Math.max(14, Math.round(wmImg.width * 0.045 * scale));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = wmColor.value || "#dc2626";
      ctx.font = `700 ${fontSize}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.translate(wmCanvas.width / 2, wmCanvas.height / 2);
      ctx.rotate((-28 * Math.PI) / 180);

      const stepX = Math.max(200, text.length * fontSize * 0.72);
      const stepY = fontSize * 3.2;
      const diag = Math.hypot(wmCanvas.width, wmCanvas.height);
      for (let y = -diag; y <= diag; y += stepY) {
        for (let x = -diag; x <= diag; x += stepX) {
          ctx.fillText(text, x, y);
        }
      }
      ctx.restore();
    }

    wmPick?.addEventListener("click", () => wmInput.click());
    wmChange?.addEventListener("click", () => wmInput.click());
    wmInput.addEventListener("change", () => {
      const f = wmInput.files[0];
      wmInput.value = "";
      if (!f) return;
      showErr(wmErr, "");
      if (!f.type.startsWith("image/")) return showErr(wmErr, "File harus berupa gambar.");
      if (f.size > MAX_IMG_BYTES) return showErr(wmErr, "Ukuran foto melebihi batas 10 MB.");
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          wmImg = img;
          wmEmpty.classList.add("is-hidden");
          wmStage.classList.remove("is-hidden");
          drawWatermark();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(f);
    });

    [wmText, wmOpacity, wmSize, wmColor].forEach((el) => {
      el?.addEventListener("input", () => {
        if (wmOpacityVal) wmOpacityVal.textContent = wmOpacity.value + "%";
        if (wmSizeVal) wmSizeVal.textContent = wmSize.value + "%";
        drawWatermark();
      });
    });

    wmDl?.addEventListener("click", (e) => {
      if (!wmImg) { e.preventDefault(); return; }
      e.preventDefault();
      wmCanvas.toBlob((blob) => {
        if (!blob) return showErr(wmErr, "Gagal menyimpan gambar watermark.");
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = outUrl;
        a.download = "dokumen-watermark.png";
        a.click();
      }, "image/png");
    });
  }

  // ============================================================
  // 6. TANDA TANGAN DIGITAL PNG TRANSPARAN (/tanda-tangan/)
  // ============================================================
  const sigCanvas = document.getElementById("sigCanvas");
  if (sigCanvas) {
    const ctx = sigCanvas.getContext("2d");
    const sigColor = document.getElementById("sigColor");
    const sigWidth = document.getElementById("sigWidth");
    const sigUndo = document.getElementById("sigUndoBtn");
    const sigClear = document.getElementById("sigClearBtn");
    const sigDl = document.getElementById("sigDownloadBtn");

    let drawing = false;
    let history = [];

    function pushHistory() {
      history.push(sigCanvas.toDataURL("image/png"));
      if (history.length > 20) history.shift();
    }

    function getPos(e) {
      const rect = sigCanvas.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return {
        x: (pt.clientX - rect.left) * (sigCanvas.width / rect.width),
        y: (pt.clientY - rect.top) * (sigCanvas.height / rect.height),
      };
    }

    function startDraw(e) {
      e.preventDefault();
      pushHistory();
      drawing = true;
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = sigColor?.value || "#111827";
      ctx.lineWidth = Number(sigWidth?.value || 4);
    }

    function moveDraw(e) {
      if (!drawing) return;
      e.preventDefault();
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    function endDraw() {
      drawing = false;
    }

    sigCanvas.addEventListener("mousedown", startDraw);
    sigCanvas.addEventListener("mousemove", moveDraw);
    window.addEventListener("mouseup", endDraw);
    sigCanvas.addEventListener("touchstart", startDraw, { passive: false });
    sigCanvas.addEventListener("touchmove", moveDraw, { passive: false });
    window.addEventListener("touchend", endDraw);

    sigUndo?.addEventListener("click", () => {
      if (!history.length) return;
      const prev = history.pop();
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = prev;
    });

    sigClear?.addEventListener("click", () => {
      pushHistory();
      ctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
    });

    sigDl?.addEventListener("click", () => {
      sigCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "tanda-tangan-transparan.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
    });
  }
})();
