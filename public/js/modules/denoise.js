(function () {
  const input = document.getElementById("dnInput");
  if (!input) return;

  const MAX_SECONDS = 10 * 60; // 10 menit
  const TARGET_SR = 48000;     // Standar RNNoise 48 kHz

  const pickBtn = document.getElementById("dnPickBtn");
  const changeBtn = document.getElementById("dnChangeBtn");
  const empty = document.getElementById("dnEmpty");
  const stage = document.getElementById("dnStage");
  const fileName = document.getElementById("dnFileName");
  const fileMeta = document.getElementById("dnFileMeta");
  const runBtn = document.getElementById("dnRunBtn");
  const cancelBtn = document.getElementById("dnCancelBtn");
  const prog = document.getElementById("dnProgress");
  const progBar = document.getElementById("dnProgressBar");
  const progTxt = document.getElementById("dnProgressText");
  const errEl = document.getElementById("dnError");
  const infoEl = document.getElementById("dnInfo");
  const beforeWrap = document.getElementById("dnBeforeWrap");
  const afterWrap = document.getElementById("dnAfterWrap");
  const audioBefore = document.getElementById("dnAudioBefore");
  const audioAfter = document.getElementById("dnAudioAfter");
  const dlBtn = document.getElementById("dnDownload");

  let audioFile = null;
  let origUrl = null;
  let outUrl = null;
  let worker = null;

  const fmtTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const fmtSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  function showErr(msg) {
    errEl.textContent = msg || "";
    errEl.classList.toggle("is-hidden", !msg);
  }

  function setProgress(pct, msg) {
    prog.classList.remove("is-hidden");
    progBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    progTxt.textContent = msg;
  }

  function encodeWavMono16(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);

    let off = 44;
    for (let i = 0; i < samples.length; i++, off += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  async function decodeToMono48k(file) {
    const arr = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const decoded = await ctx.decodeAudioData(arr);
    await ctx.close?.();

    if (decoded.duration > MAX_SECONDS) {
      throw new Error(`Durasi audio ${fmtTime(decoded.duration)} melebihi batas maksimal 10:00.`);
    }

    // Mixdown mono
    const len = decoded.length;
    const mono = new Float32Array(len);
    const chCount = decoded.numberOfChannels;
    for (let c = 0; c < chCount; c++) {
      const data = decoded.getChannelData(c);
      for (let i = 0; i < len; i++) mono[i] += data[i] / chCount;
    }

    // Resample ke 48 kHz menggunakan OfflineAudioContext
    if (decoded.sampleRate === TARGET_SR) {
      return { samples: mono, sampleRate: TARGET_SR, duration: decoded.duration };
    }
    const targetLen = Math.ceil(decoded.duration * TARGET_SR);
    const offCtx = new OfflineAudioContext(1, targetLen, TARGET_SR);
    const buf = offCtx.createBuffer(1, mono.length, decoded.sampleRate);
    buf.copyToChannel(mono, 0);
    const src = offCtx.createBufferSource();
    src.buffer = buf;
    src.connect(offCtx.destination);
    src.start(0);
    const rendered = await offCtx.startRendering();
    return {
      samples: rendered.getChannelData(0).slice(),
      sampleRate: TARGET_SR,
      duration: decoded.duration,
    };
  }

  pickBtn?.addEventListener("click", () => input.click());
  changeBtn?.addEventListener("click", () => input.click());

  input.addEventListener("change", () => {
    const f = input.files[0];
    input.value = "";
    if (!f) return;
    showErr("");
    infoEl.textContent = "";
    afterWrap.classList.add("is-hidden");
    dlBtn.classList.add("is-hidden");
    prog.classList.add("is-hidden");

    if (/\.amr$/i.test(f.name) || /amr/i.test(f.type)) {
      return showErr("Format .amr tidak didukung browser. Ubah dulu ke MP3, WAV, atau M4A lalu coba lagi.");
    }
    if (!f.type.startsWith("audio/") && !/\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(f.name)) {
      return showErr("File harus berupa audio (MP3, WAV, M4A, OGG, WebM, FLAC).");
    }

    audioFile = f;
    if (origUrl) URL.revokeObjectURL(origUrl);
    origUrl = URL.createObjectURL(f);
    audioBefore.src = origUrl;
    beforeWrap.classList.remove("is-hidden");

    fileName.textContent = f.name;
    fileMeta.textContent = fmtSize(f.size);
    empty.classList.add("is-hidden");
    stage.classList.remove("is-hidden");
  });

  cancelBtn?.addEventListener("click", () => {
    if (worker) {
      worker.postMessage({ type: "cancel" });
      worker.terminate();
      worker = null;
    }
    prog.classList.add("is-hidden");
    runBtn.disabled = false;
    cancelBtn.classList.add("is-hidden");
    infoEl.textContent = "Proses dibatalkan.";
  });

  runBtn?.addEventListener("click", async () => {
    if (!audioFile) return showErr("Pilih file audio terlebih dahulu.");
    showErr("");
    infoEl.textContent = "";
    afterWrap.classList.add("is-hidden");
    dlBtn.classList.add("is-hidden");
    runBtn.disabled = true;
    cancelBtn.classList.remove("is-hidden");
    setProgress(5, "Membaca & menyiapkan audio (48 kHz)...");

    try {
      const { samples, sampleRate, duration } = await decodeToMono48k(audioFile);
      fileMeta.textContent = `${fmtSize(audioFile.size)} • ${fmtTime(duration)}`;

      if (worker) worker.terminate();
      worker = new Worker("/js/workers/denoise-worker.js");

      worker.onmessage = (ev) => {
        const msg = ev.data || {};
        if (msg.type === "progress") {
          const label = msg.engine === "rnnoise-wasm" ? "RNNoise WASM" : "Filter Noise Lokal";
          setProgress(10 + Math.round(msg.pct * 0.85), `Menjernihkan (${label})... ${msg.pct}%`);
        } else if (msg.type === "cancelled") {
          prog.classList.add("is-hidden");
          infoEl.textContent = "Proses dibatalkan.";
          cleanupWorker();
        } else if (msg.type === "error") {
          prog.classList.add("is-hidden");
          showErr(msg.message || "Gagal memproses audio.");
          cleanupWorker();
        } else if (msg.type === "done") {
          setProgress(98, "Menyusun file WAV...");
          const wavBlob = encodeWavMono16(msg.samples, msg.sampleRate);
          if (outUrl) URL.revokeObjectURL(outUrl);
          outUrl = URL.createObjectURL(wavBlob);
          audioAfter.src = outUrl;
          afterWrap.classList.remove("is-hidden");

          const base = audioFile.name.replace(/\.[^.]+$/, "");
          dlBtn.href = outUrl;
          dlBtn.download = `${base}-jernih.wav`;
          dlBtn.classList.remove("is-hidden");

          const engineLabel = msg.engine === "rnnoise-wasm" ? "RNNoise WASM" : "Filter DSP Lokal";
          infoEl.textContent = `Selesai (${engineLabel}) • ${fmtSize(wavBlob.size)} (WAV 16-bit 48 kHz)`;
          setProgress(100, "Audio jernih siap diputar & diunduh.");
          cleanupWorker();
        }
      };

      worker.onerror = (e) => {
        prog.classList.add("is-hidden");
        showErr("Error Web Worker: " + (e.message || "tidak diketahui"));
        cleanupWorker();
      };

      worker.postMessage({ type: "process", samples, sampleRate }, [samples.buffer]);
    } catch (err) {
      prog.classList.add("is-hidden");
      const msg = err?.message || "";
      if (/decode audio/i.test(msg)) {
        showErr("Format atau codec audio ini tidak didukung browser. Gunakan MP3, WAV, M4A, OGG, atau WebM.");
      } else {
        showErr(msg || "Gagal membaca file audio.");
      }
      cleanupWorker();
    }
  });

  function cleanupWorker() {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    runBtn.disabled = false;
    cancelBtn.classList.add("is-hidden");
  }
})();
