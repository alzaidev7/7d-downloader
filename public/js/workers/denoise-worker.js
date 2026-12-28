// Web Worker Penjernih Suara (RNNoise WASM ready + DSP Spectral Gate fallback)
// Semua proses berjalan lokal di thread terpisah agar UI HP tidak lag.

const FRAME_SIZE = 480; // 10 ms @ 48 kHz (standar RNNoise)
let aborted = false;

self.onmessage = async (e) => {
  const { type, samples, sampleRate } = e.data || {};
  if (type === "cancel") {
    aborted = true;
    return;
  }
  if (type !== "process" || !samples) return;

  aborted = false;
  try {
    // 1. Coba muat RNNoise WASM lokal jika file sudah diletakkan di /js/workers/rnnoise.wasm
    let usedEngine = "rnnoise-wasm";
    let output = null;

    try {
      const res = await fetch("/js/workers/rnnoise.wasm", { cache: "force-cache" });
      if (!res.ok) throw new Error("WASM belum tersedia");
      const wasmBytes = await res.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(wasmBytes, {});
      const ex = instance.exports;

      if (
        typeof ex.rnnoise_create === "function" &&
        typeof ex.rnnoise_process_frame === "function" &&
        typeof ex.malloc === "function" &&
        typeof ex.free === "function" &&
        ex.memory
      ) {
        const state = ex.rnnoise_create(0);
        const ptrIn = ex.malloc(FRAME_SIZE * 4);
        const ptrOut = ex.malloc(FRAME_SIZE * 4);
        output = new Float32Array(samples.length);
        const totalFrames = Math.ceil(samples.length / FRAME_SIZE);

        for (let f = 0; f < totalFrames; f++) {
          if (aborted) {
            ex.free(ptrIn);
            ex.free(ptrOut);
            if (typeof ex.rnnoise_destroy === "function") ex.rnnoise_destroy(state);
            self.postMessage({ type: "cancelled" });
            return;
          }
          const offset = f * FRAME_SIZE;
          const heapIn = new Float32Array(ex.memory.buffer, ptrIn, FRAME_SIZE);
          heapIn.fill(0);
          for (let i = 0; i < FRAME_SIZE && offset + i < samples.length; i++) {
            heapIn[i] = samples[offset + i] * 32767;
          }
          ex.rnnoise_process_frame(state, ptrOut, ptrIn);
          const heapOut = new Float32Array(ex.memory.buffer, ptrOut, FRAME_SIZE);
          for (let i = 0; i < FRAME_SIZE && offset + i < samples.length; i++) {
            output[offset + i] = Math.max(-1, Math.min(1, heapOut[i] / 32767));
          }
          if (f % 100 === 0 || f === totalFrames - 1) {
            self.postMessage({
              type: "progress",
              pct: Math.round(((f + 1) / totalFrames) * 100),
              engine: usedEngine,
            });
          }
        }
        ex.free(ptrIn);
        ex.free(ptrOut);
        if (typeof ex.rnnoise_destroy === "function") ex.rnnoise_destroy(state);
      } else {
        throw new Error("Export RNNoise tidak sesuai");
      }
    } catch {
      // 2. Fallback DSP lokal: High-pass filter + adaptive noise gate (100% offline)
      usedEngine = "dsp-fallback";
      output = await runDspDenoise(samples, sampleRate);
      if (aborted) {
        self.postMessage({ type: "cancelled" });
        return;
      }
    }

    self.postMessage(
      { type: "done", samples: output, sampleRate, engine: usedEngine },
      [output.buffer]
    );
  } catch (err) {
    self.postMessage({ type: "error", message: err?.message || "Gagal memproses audio." });
  }
};

async function runDspDenoise(input, sampleRate) {
  const len = input.length;
  const out = new Float32Array(len);

  // High-pass ~80 Hz sederhana untuk mengurangi dengung/angin rendah
  const rc = 1 / (2 * Math.PI * 80);
  const dt = 1 / sampleRate;
  const alpha = rc / (rc + dt);
  let prevIn = 0;
  let prevOut = 0;
  for (let i = 0; i < len; i++) {
    const val = alpha * (prevOut + input[i] - prevIn);
    prevIn = input[i];
    prevOut = val;
    out[i] = val;
  }

  // Estimasi noise floor dari 20% frame paling pelan
  const blockSize = Math.max(256, Math.round(sampleRate * 0.02));
  const numBlocks = Math.ceil(len / blockSize);
  const rmsList = new Float32Array(numBlocks);

  for (let b = 0; b < numBlocks; b++) {
    const start = b * blockSize;
    const end = Math.min(len, start + blockSize);
    let sum = 0;
    for (let i = start; i < end; i++) sum += out[i] * out[i];
    rmsList[b] = Math.sqrt(sum / Math.max(1, end - start));
  }

  const sorted = Array.from(rmsList).sort((a, b) => a - b);
  const noiseFloor = Math.max(0.004, (sorted[Math.floor(sorted.length * 0.2)] || 0.005) * 2.2);

  // Smooth noise gate per frame
  let gain = 1;
  for (let b = 0; b < numBlocks; b++) {
    if (aborted) return out;
    const targetGain = rmsList[b] < noiseFloor ? 0.12 : 1.0;
    const start = b * blockSize;
    const end = Math.min(len, start + blockSize);
    for (let i = start; i < end; i++) {
      gain += (targetGain - gain) * 0.04;
      out[i] *= gain;
    }
    if (b % 50 === 0 || b === numBlocks - 1) {
      self.postMessage({
        type: "progress",
        pct: Math.round(((b + 1) / numBlocks) * 100),
        engine: "dsp-fallback",
      });
    }
  }
  return out;
}
