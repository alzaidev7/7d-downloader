async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  if (!["GET", "POST", "OPTIONS"].includes(request.method)) {
    return Response.json({ ok: false, error: "Method tidak diizinkan." }, { status: 405 });
  }

  // 1. Validasi Origin & batas ukuran awal untuk POST
  if (request.method === "POST") {
    const origin = request.headers.get("Origin");
    if (!origin || origin !== url.origin) {
      return Response.json({ ok: false, error: "Origin tidak diizinkan." }, { status: 403 });
    }
    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (Number.isFinite(contentLength) && contentLength > 6 * 1024 * 1024) {
      return Response.json({ ok: false, error: "Ukuran permintaan melebihi batas." }, { status: 413 });
    }
  }

  // 2. Rate limiting D1 (5 req/menit untuk upload-qr, 25 req/menit lainnya)
  if (request.method === "POST" && env.DB) {
    const isUploadQr = url.pathname === "/api/upload-qr";
    const limit = isUploadQr ? 5 : 25;
    const rawIp = request.headers.get("CF-Connecting-IP") || "unknown";
    const ipHash = await sha256Hex(rawIp);
    const now = Math.floor(Date.now() / 1000);
    const windowBucket = Math.floor(now / 60);
    const bucketKey = isUploadQr
      ? `rl:qr:${ipHash}:${windowBucket}`
      : `rl:${ipHash}:${windowBucket}`;

    try {
      const row = await env.DB.prepare(
        `INSERT INTO rate_limits (bucket_key, count, reset_at)
         VALUES (?1, 1, ?2)
         ON CONFLICT(bucket_key) DO UPDATE SET count = count + 1
         RETURNING count`
      )
        .bind(bucketKey, (windowBucket + 1) * 60)
        .first();

      // Pembersihan ringan baris lama agar tabel tidak membengkak
      if (Math.random() < 0.05) {
        env.DB.prepare(`DELETE FROM rate_limits WHERE reset_at < ?1`)
          .bind(now)
          .run()
          .catch(() => {});
      }

      if (row && row.count > limit) {
        return Response.json(
          { ok: false, error: "Terlalu banyak permintaan. Coba lagi 1 menit lagi." },
          { status: 429 }
        );
      }
    } catch {
      if (isUploadQr) {
        return Response.json(
          { ok: false, error: "Layanan unggah sedang sibuk. Coba lagi sebentar." },
          { status: 503 }
        );
      }
    }
  }

  const response = await next();
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
