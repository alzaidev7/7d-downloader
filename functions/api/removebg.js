export async function onRequestPost(context) {
  const { request, env } = context;

  if (!env.EXTRACTOR_API_URL) {
    return Response.json(
      { ok: false, fallback: true, error: "EXTRACTOR_API_URL belum diatur." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const imageFile = formData.get("image");
    if (!imageFile || typeof imageFile === "string") {
      return Response.json({ ok: false, error: "File gambar tidak ditemukan." }, { status: 400 });
    }
    if (imageFile.size > 4 * 1024 * 1024) {
      return Response.json({ ok: false, error: "Ukuran gambar maksimal 4 MB." }, { status: 413 });
    }
    const headerBytes = new Uint8Array(await imageFile.slice(0, 12).arrayBuffer());
    const isJpeg = headerBytes[0] === 0xff && headerBytes[1] === 0xd8 && headerBytes[2] === 0xff;
    const isPng = headerBytes[0] === 0x89 && headerBytes[1] === 0x50 && headerBytes[2] === 0x4e && headerBytes[3] === 0x47;
    const isWebp =
      headerBytes[0] === 0x52 && headerBytes[1] === 0x49 && headerBytes[2] === 0x46 && headerBytes[3] === 0x46 &&
      headerBytes[8] === 0x57 && headerBytes[9] === 0x45 && headerBytes[10] === 0x42 && headerBytes[11] === 0x50;
    if (!isJpeg && !isPng && !isWebp) {
      return Response.json({ ok: false, error: "Format gambar tidak valid (hanya JPG, PNG, WebP)." }, { status: 415 });
    }

    const baseUrl = env.EXTRACTOR_API_URL.replace(/\/+$/, "");
    const headers = {};
    if (env.EXTRACTOR_API_KEY) {
      headers["Authorization"] = `Api-Key ${env.EXTRACTOR_API_KEY}`;
    }

    const upstreamForm = new FormData();
    upstreamForm.append("image", imageFile, "input.png");

    const res = await fetch(`${baseUrl}/remove-bg`, {
      method: "POST",
      headers,
      body: upstreamForm,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return Response.json(
        { ok: false, fallback: true, error: "Server AI sedang bangun, beralih ke mode lokal." },
        { status: 502 }
      );
    }

    const pngBuffer = await res.arrayBuffer();
    return new Response(pngBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { ok: false, fallback: true, error: "Gagal terhubung ke server AI." },
      { status: 502 }
    );
  }
}
