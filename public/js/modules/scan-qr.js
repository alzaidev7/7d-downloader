(function () {
  const camBtn = document.getElementById("sqCamBtn");
  if (!camBtn) return;

  const stopBtn = document.getElementById("sqStopBtn");
  const fileBtn = document.getElementById("sqFileBtn");
  const fileInput = document.getElementById("sqFileInput");
  const videoWrap = document.getElementById("sqVideoWrap");
  const videoEl = document.getElementById("sqVideo");
  const errEl = document.getElementById("sqError");
  const statusEl = document.getElementById("sqStatus");
  const resultBox = document.getElementById("sqResult");
  const resultText = document.getElementById("sqResultText");
  const copyBtn = document.getElementById("sqCopyBtn");
  const openLinkBtn = document.getElementById("sqOpenLink");
  const copyInfo = document.getElementById("sqCopyInfo");
  const qrisBox = document.getElementById("sqQrisBox");
  const qrisMerchant = document.getElementById("sqQrisMerchant");
  const qrisCity = document.getElementById("sqQrisCity");
  const qrisAmount = document.getElementById("sqQrisAmount");
  const qrisCrc = document.getElementById("sqQrisCrc");

  const scanCanvas = document.createElement("canvas");
  const scanCtx = scanCanvas.getContext("2d", { willReadFrequently: true });

  let stream = null;
  let rafId = null;
  let scanning = false;
  let detector = null;

  function showErr(msg) {
    errEl.textContent = msg || "";
    errEl.classList.toggle("is-hidden", !msg);
  }

  function setStatus(msg) {
    statusEl.textContent = msg || "";
    statusEl.classList.toggle("is-hidden", !msg);
  }

  function loadJsQr() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js";
      s.crossOrigin = "anonymous";
      s.onload = () => resolve(window.jsQR);
      s.onerror = () => reject(new Error("Gagal memuat pembaca QR cadangan (jsQR) dari CDN."));
      document.head.appendChild(s);
    });
  }

  function stopCamera() {
    scanning = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
    videoWrap.classList.add("is-hidden");
    stopBtn.classList.add("is-hidden");
    camBtn.classList.remove("is-hidden");
  }

  // Parser TLV EMVCo untuk QRIS
  function parseTlv(str) {
    const map = {};
    let i = 0;
    while (i + 4 <= str.length) {
      const tag = str.slice(i, i + 2);
      const len = parseInt(str.slice(i + 2, i + 4), 10);
      if (Number.isNaN(len) || len < 0 || i + 4 + len > str.length) break;
      map[tag] = str.slice(i + 4, i + 4 + len);
      i += 4 + len;
    }
    return map;
  }

  // CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF)
  function crc16Ccitt(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, "0");
  }

  function parseQris(payload) {
    if (!payload.startsWith("000201")) return null;
    const tlv = parseTlv(payload);
    if (!tlv["59"] && !tlv["63"]) return null;

    let crcStatus = "Tidak ditemukan";
    const crcIdx = payload.lastIndexOf("6304");
    if (crcIdx !== -1 && crcIdx + 8 <= payload.length) {
      const expected = crc16Ccitt(payload.slice(0, crcIdx + 4));
      const actual = payload.slice(crcIdx + 4, crcIdx + 8).toUpperCase();
      crcStatus = expected === actual ? `Valid (${actual})` : `Tidak cocok (${actual} ≠ ${expected})`;
    }

    return {
      merchant: tlv["59"] || "-",
      city: tlv["60"] || "-",
      amount: tlv["54"] || "",
      crc: crcStatus,
    };
  }

  function formatRupiah(numStr) {
    const n = Number(numStr);
    if (Number.isNaN(n)) return numStr;
    try {
      return "Rp " + n.toLocaleString("id-ID");
    } catch {
      return "Rp " + numStr;
    }
  }

  function handleResult(raw) {
    const text = (raw || "").trim();
    if (!text) return;

    stopCamera();
    showErr("");
    setStatus("QR berhasil terbaca.");
    copyInfo.textContent = "";
    resultText.textContent = text;
    resultBox.classList.remove("is-hidden");

    // Hanya izinkan http/https yang bisa dibuka (tidak auto-open)
    let safeHttpUrl = "";
    try {
      const parsed = new URL(text);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        safeHttpUrl = parsed.href;
      }
    } catch {}

    if (safeHttpUrl) {
      openLinkBtn.href = safeHttpUrl;
      openLinkBtn.classList.remove("is-hidden");
    } else {
      openLinkBtn.removeAttribute("href");
      openLinkBtn.classList.add("is-hidden");
    }

    // Deteksi QRIS (EMV)
    const qris = parseQris(text);
    if (qris) {
      qrisMerchant.textContent = qris.merchant;
      qrisCity.textContent = qris.city;
      qrisAmount.textContent = qris.amount ? formatRupiah(qris.amount) : "Tidak ditentukan (isi di aplikasi)";
      qrisCrc.textContent = qris.crc;
      qrisBox.classList.remove("is-hidden");
    } else {
      qrisBox.classList.add("is-hidden");
    }
  }

  async function decodeCanvas() {
    if ("BarcodeDetector" in window) {
      try {
        if (!detector) detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        const codes = await detector.detect(scanCanvas);
        if (codes && codes.length && codes[0].rawValue) {
          return codes[0].rawValue;
        }
      } catch {}
    }
    const jsQR = await loadJsQr();
    const imgData = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
    const code = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "dontInvert" });
    return code ? code.data : null;
  }

  async function scanLoop() {
    if (!scanning || !videoEl || videoEl.readyState < 2) {
      if (scanning) rafId = requestAnimationFrame(scanLoop);
      return;
    }
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    if (vw > 0 && vh > 0) {
      const scale = Math.min(1, 640 / vw);
      scanCanvas.width = Math.round(vw * scale);
      scanCanvas.height = Math.round(vh * scale);
      scanCtx.drawImage(videoEl, 0, 0, scanCanvas.width, scanCanvas.height);
      try {
        const res = await decodeCanvas();
        if (res) {
          handleResult(res);
          return;
        }
      } catch (err) {
        stopCamera();
        showErr(err.message || "Gagal memproses frame kamera.");
        return;
      }
    }
    if (scanning) rafId = requestAnimationFrame(scanLoop);
  }

  camBtn.addEventListener("click", async () => {
    showErr("");
    setStatus("Meminta izin kamera belakang...");
    resultBox.classList.add("is-hidden");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("");
      return showErr("Browser ini tidak mendukung akses kamera. Gunakan tombol Pilih dari Galeri.");
    }

    try {
      // Pastikan fallback jsQR siap jika BarcodeDetector tidak ada
      if (!("BarcodeDetector" in window)) {
        setStatus("Menyiapkan pembaca QR...");
        await loadJsQr();
      }
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      videoEl.srcObject = stream;
      await videoEl.play();
      scanning = true;
      videoWrap.classList.remove("is-hidden");
      camBtn.classList.add("is-hidden");
      stopBtn.classList.remove("is-hidden");
      setStatus("Arahkan kamera ke kode QR...");
      rafId = requestAnimationFrame(scanLoop);
    } catch (err) {
      stopCamera();
      setStatus("");
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        showErr("Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser atau gunakan Pilih dari Galeri.");
      } else if (err.name === "NotFoundError") {
        showErr("Kamera tidak ditemukan di perangkat ini.");
      } else {
        showErr("Tidak dapat membuka kamera: " + (err.message || "kesalahan tidak diketahui."));
      }
    }
  });

  stopBtn.addEventListener("click", () => {
    stopCamera();
    setStatus("Kamera dimatikan.");
  });

  fileBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const f = fileInput.files[0];
    fileInput.value = "";
    if (!f) return;
    stopCamera();
    showErr("");
    resultBox.classList.add("is-hidden");
    setStatus("Membaca kode QR dari gambar...");

    if (!f.type.startsWith("image/")) {
      setStatus("");
      return showErr("File harus berupa gambar (JPG, PNG, WebP).");
    }

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const rd = new FileReader();
        rd.onload = () => resolve(rd.result);
        rd.onerror = () => reject(new Error("Tidak bisa membaca file gambar."));
        rd.readAsDataURL(f);
      });
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Gambar gagal dibuka."));
        el.src = dataUrl;
      });

      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      scanCanvas.width = Math.round(img.width * scale);
      scanCanvas.height = Math.round(img.height * scale);
      scanCtx.drawImage(img, 0, 0, scanCanvas.width, scanCanvas.height);

      const res = await decodeCanvas();
      if (!res) {
        setStatus("");
        showErr("Kode QR tidak terbaca di gambar ini. Pastikan gambar jelas, tidak blur, dan tidak terpotong.");
      } else {
        handleResult(res);
      }
    } catch (err) {
      setStatus("");
      showErr(err.message || "Gagal memindai gambar QR.");
    }
  });

  copyBtn.addEventListener("click", async () => {
    const txt = resultText.textContent || "";
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      copyInfo.textContent = "Hasil berhasil disalin.";
    } catch {
      copyInfo.textContent = "Gagal menyalin otomatis. Tahan teks hasil untuk menyalin.";
    }
  });

  // Matikan kamera otomatis saat tab disembunyikan atau halaman ditutup
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopCamera();
  });
  window.addEventListener("pagehide", stopCamera);
  window.addEventListener("beforeunload", stopCamera);
})();
