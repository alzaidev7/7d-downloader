(function () {
  const fmtSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const MAX_IMG_BYTES = 10 * 1024 * 1024;   // 10 MB
  const MAX_PDF_BYTES = 25 * 1024 * 1024;   // 25 MB
  const MAX_VID_BYTES = 25 * 1024 * 1024;   // 25 MB

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === "1") return resolve();
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () => reject(new Error("Gagal memuat library.")));
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.crossOrigin = "anonymous";
      s.onload = () => {
        s.dataset.loaded = "1";
        resolve();
      };
      s.onerror = () => reject(new Error("Gagal memuat library dari CDN. Cek koneksi internet."));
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
  // 1. PAS FOTO (/pas-foto/)
  // ============================================================
  const pfInput = document.getElementById("pfInput");
  if (pfInput) {
    const pfPick = document.getElementById("pfPickBtn");
    const pfChange = document.getElementById("pfChangeBtn");
    const pfEmpty = document.getElementById("pfEmpty");
    const pfStage = document.getElementById("pfStage");
    const pfCanvas = document.getElementById("pfCanvas");
    const pfBgColor = document.getElementById("pfBgColor");
    const pfDl = document.getElementById("pfDownload");
    const pfErr = document.getElementById("pfError");
    const pfInfo = document.getElementById("pfInfo");
    const pfOpenRmbg = document.getElementById("pfOpenRmbgBtn");

    let pfImg = null;
    let bgHex = "#db1514"; // Merah pas foto
    let sizeMode = "3x4";
    let layoutMode = "single";
    let outUrl = null;

    pfOpenRmbg?.addEventListener("click", () => {
      if (typeof window.__7dActivateTab === "function") {
        window.__7dActivateTab("removebg", true);
      } else {
        location.href = "/remove-bg/";
      }
    });

    document.querySelectorAll("#pfBgChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#pfBgChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        bgHex = c.dataset.bg || "#db1514";
        if (pfBgColor) pfBgColor.value = bgHex;
        renderPasFoto();
      });
    });

    pfBgColor?.addEventListener("input", () => {
      bgHex = pfBgColor.value || "#db1514";
      document.querySelectorAll("#pfBgChips .tl-chip").forEach((x) => x.classList.remove("active"));
      renderPasFoto();
    });

    document.querySelectorAll("#pfSizeChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#pfSizeChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        sizeMode = c.dataset.size || "3x4";
        renderPasFoto();
      });
    });

    document.querySelectorAll("#pfLayoutChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#pfLayoutChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        layoutMode = c.dataset.layout || "single";
        renderPasFoto();
      });
    });

    function drawCover(ctx, img, dx, dy, dw, dh) {
      const ir = img.width / img.height;
      const dr = dw / dh;
      let sw = img.width;
      let sh = img.height;
      let sx = 0;
      let sy = 0;
      if (ir > dr) {
        sw = img.height * dr;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / dr;
        sy = Math.max(0, (img.height - sh) * 0.25); // sedikit fokus ke atas/kepala
      }
      ctx.fillStyle = bgHex;
      ctx.fillRect(dx, dy, dw, dh);
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }

    function renderPasFoto() {
      if (!pfImg || !pfCanvas) return;
      const ctx = pfCanvas.getContext("2d");
      // 300 DPI: 3x4 cm ≈ 354x472 px, 4x6 cm ≈ 472x709 px, 4R (10.2x15.2 cm) ≈ 1200x1800 px
      const unitW = sizeMode === "4x6" ? 472 : 354;
      const unitH = sizeMode === "4x6" ? 709 : 472;

      if (layoutMode === "single") {
        pfCanvas.width = unitW;
        pfCanvas.height = unitH;
        drawCover(ctx, pfImg, 0, 0, unitW, unitH);
        if (pfInfo) pfInfo.textContent = `Satuan ${sizeMode} • ${unitW}×${unitH} px (300 DPI)`;
      } else {
        // Lembar cetak 4R (landscape 1800x1200)
        pfCanvas.width = 1800;
        pfCanvas.height = 1200;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pfCanvas.width, pfCanvas.height);
        const gap = 24;
        const cols = sizeMode === "4x6" ? 3 : 4;
        const rows = sizeMode === "4x6" ? 1 : 2;
        const totalW = cols * unitW + (cols - 1) * gap;
        const totalH = rows * unitH + (rows - 1) * gap;
        const startX = (pfCanvas.width - totalW) / 2;
        const startY = (pfCanvas.height - totalH) / 2;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = startX + c * (unitW + gap);
            const y = startY + r * (unitH + gap);
            drawCover(ctx, pfImg, x, y, unitW, unitH);
            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, unitW, unitH);
          }
        }
        const count = cols * rows;
        if (pfInfo) pfInfo.textContent = `Lembar 4R berisi ${count} foto ${sizeMode} • 1800×1200 px`;
      }
    }

    pfPick?.addEventListener("click", () => pfInput.click());
    pfChange?.addEventListener("click", () => pfInput.click());
    pfInput.addEventListener("change", () => {
      const f = pfInput.files[0];
      pfInput.value = "";
      if (!f) return;
      showErr(pfErr, "");
      if (!f.type.startsWith("image/")) return showErr(pfErr, "File harus berupa gambar (JPG/PNG/WebP).");
      if (f.size > MAX_IMG_BYTES) return showErr(pfErr, "Ukuran foto melebihi batas 10 MB.");
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          pfImg = img;
          pfEmpty.classList.add("is-hidden");
          pfStage.classList.remove("is-hidden");
          renderPasFoto();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(f);
    });

    pfDl?.addEventListener("click", (e) => {
      e.preventDefault();
      if (!pfImg) return;
      pfCanvas.toBlob((blob) => {
        if (!blob) return showErr(pfErr, "Gagal membuat file pas foto.");
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = outUrl;
        a.download = layoutMode === "single" ? `pas-foto-${sizeMode}.png` : `pas-foto-4r-${sizeMode}.png`;
        a.click();
      }, "image/png");
    });
  }

  // ============================================================
  // 2. LINK WHATSAPP (/link-wa/)
  // ============================================================
  const waPhone = document.getElementById("waPhone");
  if (waPhone) {
    const waMsg = document.getElementById("waMessage");
    const waGen = document.getElementById("waGenBtn");
    const waOutBox = document.getElementById("waResult");
    const waLinkInput = document.getElementById("waLinkOutput");
    const waCopy = document.getElementById("waCopyBtn");
    const waOpen = document.getElementById("waOpenLink");
    const waErr = document.getElementById("waError");
    const waInfo = document.getElementById("waInfo");

    function buildWaLink() {
      showErr(waErr, "");
      if (waInfo) waInfo.textContent = "";
      let digits = (waPhone.value || "").replace(/\D+/g, "");
      if (!digits) {
        waOutBox?.classList.add("is-hidden");
        return showErr(waErr, "Masukkan nomor WhatsApp terlebih dahulu.");
      }
      if (digits.startsWith("0")) digits = "62" + digits.slice(1);
      else if (digits.startsWith("8")) digits = "62" + digits;
      if (digits.length < 9 || digits.length > 16) {
        waOutBox?.classList.add("is-hidden");
        return showErr(waErr, "Nomor tidak valid. Contoh: 081234567890 atau 6281234567890.");
      }
      const msg = (waMsg?.value || "").trim();
      const url = msg
        ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/${digits}`;
      if (waLinkInput) waLinkInput.value = url;
      if (waOpen) waOpen.href = url;
      waOutBox?.classList.remove("is-hidden");
    }

    waGen?.addEventListener("click", buildWaLink);
    waCopy?.addEventListener("click", async () => {
      const val = waLinkInput?.value || "";
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        if (waInfo) waInfo.textContent = "Tautan berhasil disalin.";
      } catch {
        waLinkInput?.select();
        document.execCommand?.("copy");
        if (waInfo) waInfo.textContent = "Tautan disalin.";
      }
    });
  }

  // ============================================================
  // 3. OCR (INDONESIA + INGGRIS) — TESSERACT.JS (/ocr/)
  // ============================================================
  const ocrInput = document.getElementById("ocrInput");
  if (ocrInput) {
    const ocrPick = document.getElementById("ocrPickBtn");
    const ocrChange = document.getElementById("ocrChangeBtn");
    const ocrEmpty = document.getElementById("ocrEmpty");
    const ocrStage = document.getElementById("ocrStage");
    const ocrPreview = document.getElementById("ocrPreview");
    const ocrBtn = document.getElementById("ocrRunBtn");
    const ocrCancel = document.getElementById("ocrCancelBtn");
    const ocrProg = document.getElementById("ocrProgress");
    const ocrBar = document.getElementById("ocrProgressBar");
    const ocrTxt = document.getElementById("ocrProgressText");
    const ocrErr = document.getElementById("ocrError");
    const ocrOut = document.getElementById("ocrOutput");
    const ocrCopy = document.getElementById("ocrCopyBtn");
    const ocrInfo = document.getElementById("ocrInfo");
    const ocrDl = document.getElementById("ocrDownloadBtn");

    let ocrFile = null;
    let origUrl = null;
    let lang = "ind+eng";
    let activeWorker = null;
    let cancelled = false;

    document.querySelectorAll("#ocrLangChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#ocrLangChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        lang = c.dataset.lang || "ind+eng";
      });
    });

    ocrPick?.addEventListener("click", () => ocrInput.click());
    ocrChange?.addEventListener("click", () => ocrInput.click());
    ocrInput.addEventListener("change", () => {
      const f = ocrInput.files[0];
      ocrInput.value = "";
      if (!f) return;
      showErr(ocrErr, "");
      if (!f.type.startsWith("image/")) return showErr(ocrErr, "Pilih file gambar JPG, PNG, atau WebP.");
      if (f.size > MAX_IMG_BYTES) return showErr(ocrErr, "Ukuran gambar melebihi batas 10 MB.");
      ocrFile = f;
      if (origUrl) URL.revokeObjectURL(origUrl);
      origUrl = URL.createObjectURL(f);
      if (ocrPreview) ocrPreview.src = origUrl;
      ocrEmpty.classList.add("is-hidden");
      ocrStage.classList.remove("is-hidden");
      if (ocrOut) ocrOut.value = "";
      if (ocrInfo) ocrInfo.textContent = "";
      ocrDl?.classList.add("is-hidden");
    });

    ocrCancel?.addEventListener("click", async () => {
      cancelled = true;
      try {
        await activeWorker?.terminate();
      } catch {}
      activeWorker = null;
    });

    ocrBtn?.addEventListener("click", async () => {
      if (!ocrFile) return showErr(ocrErr, "Pilih foto terlebih dahulu.");
      cancelled = false;
      showErr(ocrErr, "");
      if (ocrInfo) ocrInfo.textContent = "";
      ocrBtn.disabled = true;
      ocrCancel?.classList.remove("is-hidden");
      setProgress(ocrProg, ocrBar, ocrTxt, 5, "Memuat Tesseract.js dari CDN...");

      try {
        if (!window.Tesseract) {
          await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
        }
        if (cancelled) throw new Error("CANCELLED");

        setProgress(ocrProg, ocrBar, ocrTxt, 15, `Menyiapkan model bahasa (${lang})...`);
        const worker = await window.Tesseract.createWorker(lang, 1, {
          logger: (m) => {
            if (cancelled) return;
            if (m.status === "recognizing text" && typeof m.progress === "number") {
              setProgress(
                ocrProg,
                ocrBar,
                ocrTxt,
                30 + Math.round(m.progress * 68),
                `Membaca teks... ${Math.round(m.progress * 100)}%`
              );
            } else if (m.status) {
              setProgress(ocrProg, ocrBar, ocrTxt, 25, m.status);
            }
          },
        });
        activeWorker = worker;
        if (cancelled) {
          await worker.terminate();
          throw new Error("CANCELLED");
        }

        const { data } = await worker.recognize(ocrFile);
        await worker.terminate();
        activeWorker = null;

        const text = (data?.text || "").trim();
        if (ocrOut) ocrOut.value = text;
        setProgress(ocrProg, ocrBar, ocrTxt, 100, text ? "Teks berhasil diekstrak." : "Tidak ada teks terbaca.");
        ocrDl?.classList.remove("is-hidden");
      } catch (err) {
        hideProgress(ocrProg);
        if (err.message === "CANCELLED") {
          if (ocrInfo) ocrInfo.textContent = "Proses OCR dibatalkan.";
        } else {
          showErr(ocrErr, "Gagal membaca teks: " + err.message);
        }
      } finally {
        ocrBtn.disabled = false;
        ocrCancel?.classList.add("is-hidden");
      }
    });

    ocrCopy?.addEventListener("click", async () => {
      const val = ocrOut?.value || "";
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        if (ocrInfo) ocrInfo.textContent = "Teks berhasil disalin.";
      } catch {
        ocrOut?.select();
        document.execCommand?.("copy");
        if (ocrInfo) ocrInfo.textContent = "Teks disalin.";
      }
    });

    ocrDl?.addEventListener("click", () => {
      const val = ocrOut?.value || "";
      if (!val) return;
      const blob = new Blob([val], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hasil-ocr-7downloader.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  // ============================================================
  // 4. VIDEO KE MP3 — FFMPEG.WASM (/video-ke-mp3/)
  // ============================================================
  const v2mInput = document.getElementById("v2mInput");
  if (v2mInput) {
    const v2mPick = document.getElementById("v2mPickBtn");
    const v2mChange = document.getElementById("v2mChangeBtn");
    const v2mEmpty = document.getElementById("v2mEmpty");
    const v2mStage = document.getElementById("v2mStage");
    const v2mName = document.getElementById("v2mFileName");
    const v2mMeta = document.getElementById("v2mFileMeta");
    const v2mBtn = document.getElementById("v2mRunBtn");
    const v2mCancel = document.getElementById("v2mCancelBtn");
    const v2mProg = document.getElementById("v2mProgress");
    const v2mBar = document.getElementById("v2mProgressBar");
    const v2mTxt = document.getElementById("v2mProgressText");
    const v2mErr = document.getElementById("v2mError");
    const v2mInfo = document.getElementById("v2mInfo");
    const v2mDl = document.getElementById("v2mDownload");

    let vidFile = null;
    let outUrl = null;
    let bitrate = "128k";
    let cancelled = false;
    let activeFfmpeg = null;

    document.querySelectorAll("#v2mBitrateChips .tl-chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll("#v2mBitrateChips .tl-chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        bitrate = c.dataset.bitrate || "128k";
      });
    });

    v2mPick?.addEventListener("click", () => v2mInput.click());
    v2mChange?.addEventListener("click", () => v2mInput.click());
    v2mInput.addEventListener("change", () => {
      const f = v2mInput.files[0];
      v2mInput.value = "";
      if (!f) return;
      showErr(v2mErr, "");
      v2mDl?.classList.add("is-hidden");
      if (!f.type.startsWith("video/") && !/\.(mp4|webm|mov|mkv)$/i.test(f.name)) {
        return showErr(v2mErr, "File harus berupa video (MP4, WebM, MOV, MKV).");
      }
      if (f.size > MAX_VID_BYTES) {
        return showErr(v2mErr, "Ukuran video melebihi batas 25 MB agar browser HP tidak hang.");
      }
      vidFile = f;
      if (v2mName) v2mName.textContent = f.name;
      if (v2mMeta) v2mMeta.textContent = fmtSize(f.size);
      v2mEmpty.classList.add("is-hidden");
      v2mStage.classList.remove("is-hidden");
      if (v2mInfo) v2mInfo.textContent = "";
    });

    v2mCancel?.addEventListener("click", () => {
      cancelled = true;
      try {
        activeFfmpeg?.terminate?.();
      } catch {}
      activeFfmpeg = null;
    });

    v2mBtn?.addEventListener("click", async () => {
      if (!vidFile) return showErr(v2mErr, "Pilih file video terlebih dahulu.");
      cancelled = false;
      showErr(v2mErr, "");
      v2mDl?.classList.add("is-hidden");
      v2mBtn.disabled = true;
      v2mCancel?.classList.remove("is-hidden");
      setProgress(v2mProg, v2mBar, v2mTxt, 5, "Memuat ffmpeg.wasm dari CDN (±25 MB pertama kali)...");

      try {
        if (!window.FFmpegWASM) {
          await loadScript("https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd/ffmpeg.js");
        }
        if (cancelled) throw new Error("CANCELLED");

        const { FFmpeg } = window.FFmpegWASM;
        const ffmpeg = new FFmpeg();
        activeFfmpeg = ffmpeg;

        ffmpeg.on("progress", ({ progress }) => {
          if (cancelled || typeof progress !== "number") return;
          setProgress(
            v2mProg,
            v2mBar,
            v2mTxt,
            25 + Math.round(progress * 70),
            `Mengonversi ke MP3... ${Math.round(progress * 100)}%`
          );
        });

        setProgress(v2mProg, v2mBar, v2mTxt, 15, "Menyiapkan mesin audio ffmpeg...");
        const coreBase = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";
        await ffmpeg.load({
          coreURL: `${coreBase}/ffmpeg-core.js`,
          wasmURL: `${coreBase}/ffmpeg-core.wasm`,
        });
        if (cancelled) throw new Error("CANCELLED");

        const inExt = (vidFile.name.split(".").pop() || "mp4").replace(/[^a-z0-9]/gi, "").toLowerCase();
        const inName = `input.${inExt}`;
        const outName = "output.mp3";
        const buf = new Uint8Array(await vidFile.arrayBuffer());
        await ffmpeg.writeFile(inName, buf);
        await ffmpeg.exec(["-i", inName, "-vn", "-ab", bitrate, "-ar", "44100", outName]);

        if (cancelled) throw new Error("CANCELLED");
        const data = await ffmpeg.readFile(outName);
        const blob = new Blob([data.buffer], { type: "audio/mpeg" });
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);

        const baseName = vidFile.name.replace(/\.[^.]+$/, "");
        v2mDl.href = outUrl;
        v2mDl.download = `${baseName}.mp3`;
        v2mDl.classList.remove("is-hidden");
        if (v2mInfo) v2mInfo.textContent = `Selesai! MP3 ${bitrate} • ${fmtSize(blob.size)}`;
        setProgress(v2mProg, v2mBar, v2mTxt, 100, "MP3 siap diunduh.");
        try { ffmpeg.terminate?.(); } catch {}
        activeFfmpeg = null;
      } catch (err) {
        hideProgress(v2mProg);
        if (err.message === "CANCELLED") {
          if (v2mInfo) v2mInfo.textContent = "Konversi dibatalkan.";
        } else {
          showErr(v2mErr, "Gagal mengonversi video: " + err.message);
        }
      } finally {
        v2mBtn.disabled = false;
        v2mCancel?.classList.add("is-hidden");
      }
    });
  }

  // ============================================================
  // 5. KOMPRES PDF (HASIL TERBATAS) (/kompres-pdf/)
  // ============================================================
  const cpInput = document.getElementById("cpInput");
  if (cpInput) {
    const cpPick = document.getElementById("cpPickBtn");
    const cpChange = document.getElementById("cpChangeBtn");
    const cpEmpty = document.getElementById("cpEmpty");
    const cpStage = document.getElementById("cpStage");
    const cpName = document.getElementById("cpFileName");
    const cpMeta = document.getElementById("cpFileMeta");
    const cpBtn = document.getElementById("cpRunBtn");
    const cpCancel = document.getElementById("cpCancelBtn");
    const cpProg = document.getElementById("cpProgress");
    const cpBar = document.getElementById("cpProgressBar");
    const cpTxt = document.getElementById("cpProgressText");
    const cpErr = document.getElementById("cpError");
    const cpInfo = document.getElementById("cpInfo");
    const cpDl = document.getElementById("cpDownload");

    let pdfFile = null;
    let outUrl = null;
    let cancelled = false;

    cpPick?.addEventListener("click", () => cpInput.click());
    cpChange?.addEventListener("click", () => cpInput.click());
    cpInput.addEventListener("change", () => {
      const f = cpInput.files[0];
      cpInput.value = "";
      if (!f) return;
      showErr(cpErr, "");
      cpDl?.classList.add("is-hidden");
      if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
        return showErr(cpErr, "File harus berformat PDF.");
      }
      if (f.size > MAX_PDF_BYTES) {
        return showErr(cpErr, "Ukuran PDF melebihi batas 25 MB.");
      }
      pdfFile = f;
      if (cpName) cpName.textContent = f.name;
      if (cpMeta) cpMeta.textContent = fmtSize(f.size);
      cpEmpty.classList.add("is-hidden");
      cpStage.classList.remove("is-hidden");
      if (cpInfo) cpInfo.textContent = "";
    });

    cpCancel?.addEventListener("click", () => { cancelled = true; });

    cpBtn?.addEventListener("click", async () => {
      if (!pdfFile) return showErr(cpErr, "Pilih file PDF terlebih dahulu.");
      cancelled = false;
      showErr(cpErr, "");
      cpDl?.classList.add("is-hidden");
      cpBtn.disabled = true;
      cpCancel?.classList.remove("is-hidden");
      setProgress(cpProg, cpBar, cpTxt, 15, "Memuat library PDF...");

      try {
        if (!window.PDFLib) {
          await loadScript("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js");
        }
        if (cancelled) throw new Error("CANCELLED");

        setProgress(cpProg, cpBar, cpTxt, 45, "Membersihkan metadata & menyusun ulang struktur PDF...");
        const buf = await pdfFile.arrayBuffer();
        const { PDFDocument } = window.PDFLib;
        const doc = await PDFDocument.load(buf);
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setProducer("7Downloader");
        doc.setCreator("");

        if (cancelled) throw new Error("CANCELLED");
        const bytes = await doc.save({ useObjectStreams: true });
        const blob = new Blob([bytes], { type: "application/pdf" });
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);

        const diff = Math.round((1 - blob.size / pdfFile.size) * 100);
        const note = diff > 0
          ? `Turun ${diff}% (${fmtSize(pdfFile.size)} → ${fmtSize(blob.size)})`
          : `Ukuran hampir sama (${fmtSize(pdfFile.size)} → ${fmtSize(blob.size)}). PDF berisi gambar scan biasanya sudah terkompres.`;
        cpDl.href = outUrl;
        cpDl.download = `kompres-${pdfFile.name}`;
        cpDl.classList.remove("is-hidden");
        if (cpInfo) cpInfo.textContent = note;
        setProgress(cpProg, cpBar, cpTxt, 100, "Selesai.");
      } catch (err) {
        hideProgress(cpProg);
        if (err.message === "CANCELLED") {
          if (cpInfo) cpInfo.textContent = "Proses dibatalkan.";
        } else {
          showErr(cpErr, "Gagal memproses PDF: " + err.message);
        }
      } finally {
        cpBtn.disabled = false;
        cpCancel?.classList.add("is-hidden");
      }
    });
  }
})();
