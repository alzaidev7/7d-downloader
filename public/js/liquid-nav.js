(() => {
  // === SATU DAFTAR DATA MENU "LAINNYA" (dikelompokkan: PDF, Foto, Lainnya) ===
  const MORE_GROUPS = [
    {
      title: "PDF",
      items: [
        { tab: "pdf", label: "Gabung PDF", desc: "Satukan file PDF", href: "/gabung-pdf/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>` },
        { tab: "foto-pdf", label: "Foto ke PDF", desc: "Ubah foto jadi PDF", href: "/foto-ke-pdf/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>` },
        { tab: "pisah-pdf", label: "Pisah PDF", desc: "Ekstrak halaman", href: "/pisah-pdf/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M8 12h8"/><path d="M8 16h5"/></svg>` },
        { tab: "kompres-pdf", label: "Kompres PDF", desc: "Optimalkan lokal", href: "/kompres-pdf/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="m12 12 3 3-3 3"/><path d="M9 15h6"/></svg>` },
      ],
    },
    {
      title: "Foto",
      items: [
        { tab: "kompres", label: "Kompres Foto", desc: "Kecilkan & target KB", href: "/kompres-foto/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>` },
        { tab: "konversi", label: "Konversi", desc: "JPG, PNG, WebP", href: "/konversi-gambar/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>` },
        { tab: "watermark", label: "Watermark", desc: "Teks pengaman KTP", href: "/watermark-dokumen/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>` },
        { tab: "pas-foto", label: "Pas Foto", desc: "3×4, 4×6 & 4R", href: "/pas-foto/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18c1.2-2 3-3 5-3s3.8 1 5 3"/></svg>` },
      ],
    },
    {
      title: "Lainnya",
      items: [
        { tab: "tanda-tangan", label: "Tanda Tangan", desc: "PNG transparan", href: "/tanda-tangan/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>` },
        { tab: "link-wa", label: "Link WA", desc: "Tautan chat cepat", href: "/link-wa/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>` },
                        { tab: "spin-wheel", label: "Spin Wheel", desc: "Undi nama acak", href: "/spin-wheel/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.36 6.36"/><path d="M12 12 3 12"/><circle cx="12" cy="12" r="2"/></svg>` },
        { tab: "scan-qr", label: "Scan QR", desc: "Kamera & cek QRIS", href: "/scan-qr/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="4" height="4"/><rect x="13" y="7" width="4" height="4"/><rect x="7" y="13" width="4" height="4"/><path d="M13 13h4v4h-4z"/></svg>` },
        { tab: "penjernih-suara", label: "Penjernih Suara", desc: "Hapus noise audio", href: "/penjernih-suara/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>` },
        { tab: "ocr", label: "Foto ke Teks", desc: "Salin tulisan dari foto", href: "/ocr/",
          icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>` },
        { tab: "timpa-teks", label: "Timpa Teks", desc: "Ganti tulisan di foto", href: "/timpa-teks/", icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>` },
        { tab: "donasi", label: "Donasi", desc: "QRIS & Saweria", href: "/donasi/", icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>` },
      ],
    },
  ];
  const MORE_TOOLS = MORE_GROUPS.flatMap((g) => g.items);

  const ICONS = {
    downloader: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`,
    removebg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m3 15 5-5 4 4 3-3 6 6"/></svg>`,
    qrstudio: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h7"/></svg>`,
    brat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h14"/></svg>`,
    more: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
  };

  const ROUTES = {
    downloader: "/",
    removebg: "/remove-bg/",
    qrstudio: "/qr-studio/",
    brat: "/brat/",
    kompres: "/kompres-foto/",
    pdf: "/gabung-pdf/",
    "foto-pdf": "/foto-ke-pdf/",
    "pisah-pdf": "/pisah-pdf/",
    konversi: "/konversi-gambar/",
    watermark: "/watermark-dokumen/",
    "tanda-tangan": "/tanda-tangan/",
    "pas-foto": "/pas-foto/",
    "link-wa": "/link-wa/",
    ocr: "/ocr/",
    "timpa-teks": "/timpa-teks/",
    "donasi": "/donasi/",
    "penjernih-suara": "/penjernih-suara/",
    "spin-wheel": "/spin-wheel/",
    "scan-qr": "/scan-qr/",
    "kompres-pdf": "/kompres-pdf/",
  };
  const MORE_TAB_SET = new Set(MORE_TOOLS.map((t) => t.tab));
  const PATH_TO_TAB = Object.fromEntries(
    Object.entries(ROUTES).map(([k, v]) => [v.replace(/\/$/, "") || "/", k])
  );

  const FAQ_DATA = {"downloader": [["Platform apa saja yang didukung Media Downloader?", "Mendukung tautan publik dari TikTok (video MP4 tanpa watermark, slideshow foto, dan audio MP3), Instagram (Reels, Post, Carousel), serta video publik Facebook."], ["Apa bedanya tombol Download MP4 HD dan Standar?", "Keduanya sama-sama tanpa watermark. Tombol MP4 HD memberikan tautan resolusi tertinggi dengan dukungan iklan singkat sebelum mengunduh."], ["Apakah saya perlu login atau memasang aplikasi tambahan?", "Tidak. Cukup tempel tautan publik dari aplikasi atau browser, lalu unduh langsung dari web tanpa akun."], ["Mengapa tautan video privat tidak bisa diunduh?", "Media Downloader hanya memproses tautan publik yang bisa diakses tanpa login akun pemilik."]], "removebg": [["Apakah foto di Remove BG dikirim ke server?", "Tidak. Penghapusan latar belakang diproses langsung di browser perangkat kamu memakai web worker lokal sehingga foto tidak disimpan di server."], ["Format apa hasil unduhan dari Remove BG?", "Hasilnya dapat diunduh sebagai file PNG transparan langsung ke perangkat kamu."], ["Berapa batas ukuran foto yang disarankan?", "Agar tetap ringan dan lancar di HP, gunakan foto JPG, PNG, atau WebP berukuran maksimal 4 MB."], ["Bisakah saya mengedit ulang area yang terhapus?", "Bisa. Gunakan kuas, Undo/Redo, efek blur, bayangan, serta pilihan warna atau foto latar langsung sebelum mengunduh."]], "qrstudio": [["Apa saja yang bisa diubah menjadi QR Code?", "Kamu bisa membuat kode QR dari teks biasa, tautan URL, maupun unggahan foto sementara lewat mode Photo to QR."], ["Berapa lama masa aktif tautan Photo-to-QR?", "Foto yang diunggah pada mode Photo-to-QR disimpan sementara selama 24 jam dan dihapus otomatis setelah masa berlaku habis."], ["Format file apa yang bisa diunduh dari QR Studio?", "Kode QR yang dihasilkan bisa langsung diunduh dalam kualitas tajam untuk dicetak maupun dibagikan secara digital."]], "brat": [["Apakah Brat Maker gratis dipakai tanpa login?", "Ya, Brat Maker gratis digunakan tanpa membuat akun, baik lewat browser HP maupun komputer."], ["Bisa dipakai untuk stiker WhatsApp?", "Bisa. Ketik teks, pilih tema warna, lalu unduh gambar hasilnya untuk dijadikan stiker WhatsApp."], ["Apakah teks yang diketik dikirim ke server?", "Tidak. Gambar teks gaya brat dibuat langsung di browser perangkat kamu."]], "kompres": [["Apakah foto di Kompres Foto dikirim ke server?", "Tidak. Seluruh kompresi berjalan langsung di browser perangkat kamu tanpa upload ke server."], ["Apa bedanya Kualitas Kompres dan Preset Resolusi?", "Kualitas Kompres mengurangi detail warna/ketajaman tanpa mengubah piksel. Preset Resolusi (100%, 50%, 25%, 10%) memperkecil dimensi lebar dan tinggi foto."], ["Bagaimana cara kerja Kompres ke Target KB?", "Masukkan batas KB yang diinginkan. Sistem otomatis mencoba beberapa kombinasi kualitas dan resolusi di browser hingga ukuran file berada di bawah target tersebut."], ["Format output apa saja yang didukung?", "Kamu bisa memilih output JPEG atau WebP sesuai kebutuhan ukuran dan kompatibilitas."]], "pdf": [["Apakah file PDF dikirim ke server saat digabung?", "Tidak. Penggabungan dilakukan di browser menggunakan library pdf-lib yang hanya dimuat saat halaman ini dibuka."], ["Berapa batas ukuran dan jumlah file di Gabung PDF?", "Kamu bisa menambahkan banyak file PDF sekaligus maupun satu per satu, dengan batas total 25 MB agar tetap ringan di HP."], ["Bisakah saya menghapus file sebelum digabung?", "Bisa. Tekan tombol silang (×) di samping nama file untuk menghapusnya dari daftar sebelum menekan Gabung."]], "foto-pdf": [["Apakah foto dikirim ke server saat diubah ke PDF?", "Tidak. Konversi dilakukan lokal di browser menggunakan canvas dan pdf-lib yang hanya dimuat di halaman ini."], ["Apa bedanya ukuran halaman A4 dan Sesuai Foto?", "Mode A4 menaruh setiap foto rapi di tengah kertas A4 dengan margin tipis. Mode Sesuai Foto mengikuti dimensi asli masing-masing gambar."], ["Berapa batas ukuran file Foto ke PDF?", "Maksimal 10 MB per foto dan total keseluruhan 25 MB agar browser HP tidak hang."]], "pisah-pdf": [["Bagaimana cara menulis nomor halaman yang ingin diambil?", "Gunakan koma untuk halaman terpisah dan tanda strip untuk rentang, contohnya: 1-3, 5, 8."], ["Apakah PDF asli saya akan berubah atau terhapus?", "Tidak. File asli di perangkatmu tetap utuh; alat ini membuat file PDF baru berisi halaman yang dipilih."], ["Apakah file diproses di server?", "Tidak. Semua halaman diekstrak langsung di browser menggunakan pdf-lib dengan batas maksimal 25 MB."]], "konversi": [["Format apa saja yang didukung Konversi Gambar?", "Mendukung konversi lokal antara JPG, PNG, dan WebP langsung di browser."], ["Apa yang terjadi jika gambar PNG transparan diubah ke JPG?", "Karena JPG tidak mendukung transparansi, latar belakang transparan otomatis diisi warna putih bersih."], ["Berapa batas ukuran gambar yang dapat dikonversi?", "Maksimal 10 MB per gambar agar proses di perangkat tetap cepat."]], "watermark": [["Mengapa watermark KTP penting sebelum dikirim?", "Watermark membantu mencegah penyalahgunaan foto KTP atau dokumen penting karena mencantumkan tujuan dan tanggal verifikasi."], ["Apakah foto KTP saya di-upload ke server?", "Tidak. Watermark digambar langsung di canvas browser perangkat kamu tanpa mengirim foto ke mana pun."], ["Apa saja yang bisa diatur pada watermark?", "Kamu bisa mengubah teks watermark, transparansi (opacity), ukuran huruf, dan warna teks dengan hasil pratinjau langsung."]], "tanda-tangan": [["Apakah hasil tanda tangan memiliki latar belakang transparan?", "Ya. Tanda tangan diekspor sebagai PNG transparan sehingga mudah ditempel ke dokumen Word, Google Docs, atau PDF."], ["Apakah tanda tangan saya disimpan di server?", "Tidak. Goresan hanya digambar di canvas browser kamu dan hilang begitu halaman ditutup atau tombol Bersihkan ditekan."], ["Bisakah saya membatalkan goresan terakhir?", "Bisa. Gunakan tombol Undo untuk mengembalikan satu langkah goresan terakhir, atau Bersihkan untuk mulai ulang."]], "pas-foto": [["Bagaimana cara mengganti latar belakang foto sebelum dijadikan pas foto?", "Tekan tombol Hapus BG Dulu untuk membuka Remove BG, unduh hasilnya sebagai PNG transparan, lalu unggah ke halaman Pas Foto ini untuk diberi latar merah, biru, atau warna custom."], ["Apakah ukuran 3×4 dan 4×6 sudah siap cetak?", "Ya. Dimensi dibuat pada standar 300 DPI: satuan 3×4 (354×472 px), satuan 4×6 (472×709 px), atau lembar cetak 4R (1800×1200 px) berisi beberapa foto sekaligus."], ["Apakah foto saya di-upload ke server?", "Tidak. Pemotongan rasio, penggantian warna latar, dan penyusunan lembar cetak berjalan 100% lokal di browser perangkat kamu."]], "link-wa": [["Bagaimana format nomor telepon yang benar?", "Kamu bisa memasukkan nomor lokal seperti 081234567890 atau format internasional 6281234567890. Awalan 0 otomatis diubah ke 62."], ["Apakah nomor dan isi pesan saya disimpan?", "Tidak. Tautan wa.me dibuat langsung di browser perangkat kamu tanpa dikirim ke server."], ["Apakah tautan berfungsi di WhatsApp biasa dan WhatsApp Business?", "Ya, tautan resmi wa.me didukung di aplikasi WhatsApp Android, iOS, Desktop, maupun WhatsApp Web."]], "ocr": [["Bahasa apa saja yang didukung fitur OCR?", "Mendukung Bahasa Indonesia, Bahasa Inggris, atau gabungan keduanya (Indonesia + Inggris) menggunakan Tesseract.js."], ["Mengapa proses pertama kali terasa agak lama?", "Library Tesseract.js dan model bahasa hanya dimuat dari CDN saat kamu menekan tombol Baca Teks di halaman ini agar halaman lain tetap ringan."], ["Apakah foto dikirim ke server untuk dibaca?", "Tidak. Pengenalan teks dijalankan langsung di browser perangkat kamu dengan batas ukuran foto maksimal 10 MB."]], "kompres-pdf": [["Mengapa hasil kompres PDF di browser terbatas?", "Alat ini memakai pdf-lib yang bekerja membersihkan metadata dan menyusun ulang object streams secara lokal. PDF berisi teks berantakan bisa mengecil, tetapi PDF berisi foto scan biasanya hanya turun sedikit."], ["Apakah file PDF saya di-upload ke server?", "Tidak. Prosesnya berjalan lokal di browser dengan batas maksimal 25 MB."], ["Apa solusi jika ukuran PDF masih terlalu besar?", "Jika PDF berupa hasil foto/scan, kecilkan dulu foto aslinya di menu Kompres Foto lalu susun ulang lewat Foto ke PDF."]], "penjernih-suara": [["Apakah file audio dikirim ke server saat dijernihkan?", "Tidak. Seluruh proses pembersihan noise berjalan lokal di browser perangkat kamu memakai Web Worker tanpa mengunggah audio ke server."], ["Berapa durasi maksimal audio yang didukung?", "Maksimal 10 menit per file agar memori browser HP tetap aman selama proses konversi ke WAV 48 kHz."], ["Format apa hasil unduhan dari Penjernih Suara?", "Hasilnya disimpan dalam format WAV 16-bit PCM mono 48 kHz sehingga kualitas suara tetap bersih tanpa kompresi ulang."], ["Apa bedanya mode RNNoise WASM dan Filter DSP Lokal?", "Jika file rnnoise.wasm tersedia di /js/workers/rnnoise.wasm, pemrosesan memakai model neural RNNoise. Jika belum terpasang, worker otomatis memakai filter high-pass dan adaptive noise gate lokal agar alat tetap bisa digunakan."]], "spin-wheel": [["Bagaimana cara pemilihan pemenang di Spin Wheel?", "Pemenang dipilih secara acak dan adil pakai pengacak bawaan browser, lalu roda berhenti tepat di nama yang terpilih."], ["Apakah daftar nama saya tersimpan?", "Ya, daftar nama dan opsi hapus pemenang disimpan di localStorage perangkat kamu saja (tidak dikirim ke server)."], ["Bagaimana jika nama terlalu panjang?", "Nama panjang otomatis dipotong pada roda agar tetap rapi, tetapi tetap tampil penuh di kotak Pemenang dan Riwayat."]], "scan-qr": [["Apakah foto atau tampilan kamera dikirim ke server?", "Tidak. Pemindaian QR diproses lokal di browser memakai BarcodeDetector bawaan atau jsQR dari CDN saat dibutuhkan. Kamera otomatis dimatikan setelah QR terbaca atau halaman ditutup."], ["Mengapa link hasil scan tidak langsung terbuka?", "Demi keamanan, tautan tidak dibuka otomatis dan hanya tautan berawalan http:// atau https:// yang menampilkan tombol Buka Link."], ["Apakah QRIS bisa langsung dibayar dari halaman ini?", "Tidak. Halaman ini hanya membaca nama merchant (tag 59), kota (tag 60), nominal (tag 54), dan mengecek CRC (tag 63). Pembayaran tetap dilakukan di aplikasi bank atau e-wallet resmi."]],"timpa-teks":[["Apa itu deteksi teks otomatis (OCR) di halaman ini?", "OCR adalah teknologi yang membaca tulisan di dalam foto agar bisa langsung dipilih dan diganti. Semua proses berjalan lokal di browser HP atau PC kamu, sehingga foto tidak dikirim ke server."], ["Bagaimana cara mengganti teks dan font di gambar?", "Pilih foto, ketuk kata atau baris di gambar (atau dari daftar chip di bawah). Di tab Teks ketik tulisan pengganti. Di tab Gaya pilih dari 12 font, ketebalan, ukuran, spasi, dan jarak baris."], ["Apa itu Padding, Ukuran (px), Spasi, dan Baris?", "Padding mengatur luas penutup di sekeliling teks lama—naikkan jika masih ada sisa huruf asli. Ukuran (px) adalah tinggi huruf (biarkan auto agar mengikuti teks gambar). Spasi mengatur jarak antar huruf, Baris mengatur jarak antar baris."], ["Apa fungsi Warna Kotak (Adapt) dan Warna Teks (Auto)?", "Adapt otomatis mengambil warna latar di sekitar tulisan agar teks lama tertutup mulus. Auto otomatis memilih warna teks kontras (gelap atau terang). Keduanya juga punya opsi Warna Kustom."], ["Bagaimana jika ada tulisan yang tidak terdeteksi?", "Buka Pengaturan Deteksi, ubah bahasa atau turunkan Min. Akurasi, lalu tekan Deteksi Ulang. Kamu juga bisa menekan tombol + Teks untuk menambahkan kotak teks secara manual."]]};

  const UNDO_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>`;
  const REDO_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>`;

  function enhanceUndoRedo() {
    const scope = document.getElementById("tab-removebg") || document;
    scope.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.nblEnhanced === "1") return;
      const txt = btn.textContent.trim().toLowerCase();
      if (txt === "undo" || txt === "redo") {
        btn.dataset.nblEnhanced = "1";
        btn.classList.add("nbl-undo-redo");
        btn.innerHTML = txt === "undo" ? `${UNDO_SVG}<span>Undo</span>` : `<span>Redo</span>${REDO_SVG}`;
      }
    });
  }

  function renderFaqForTab(tabName) {
    const list = document.querySelector(".faq-list");
    if (!list) return;
    const items = FAQ_DATA[tabName] || FAQ_DATA.downloader;
    list.innerHTML = items.map(([q, a]) =>
      `<details class="faq-item"><summary>${q}</summary><p>${a}</p></details>`
    ).join("");
  }

  function setup() {
    enhanceUndoRedo();
    const tabs = Array.from(document.querySelectorAll(".tab-pill"));
    if (!tabs.length) return;
    const nav = tabs[0].closest("nav") || tabs[0].parentElement;
    if (!nav || nav.dataset.nblMounted === "1") return;
    nav.dataset.nblMounted = "1";
    nav.classList.add("nbl-dock-pill");

    const wrap = document.createElement("div");
    wrap.className = "nbl-dock-wrap";
    nav.parentNode.insertBefore(wrap, nav);
    wrap.appendChild(nav);

    // Tombol panah ke atas DI ATAS navbar
    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "nbl-dock-fab nbl-fab-above";
    fab.setAttribute("aria-label", "Kembali ke atas");
    fab.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
    fab.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(fab);

    const syncFab = () => fab.classList.toggle("is-visible", window.scrollY > 100);
    window.addEventListener("scroll", syncFab, { passive: true });
    syncFab();

    // Label navbar rapi (pertahankan "QR Studio")
    tabs.forEach((btn) => {
      const key = btn.dataset.tab || "";
      const raw = btn.textContent.trim();
      const label = key === "brat" ? "Brat" : key === "more" ? "Lainnya" : raw;
      btn.textContent = "";
      const ico = document.createElement("span");
      ico.className = "nbl-tab-ico";
      ico.innerHTML = ICONS[key] || ICONS.downloader;
      const txt = document.createElement("span");
      txt.className = "nbl-tab-txt";
      txt.textContent = label;
      btn.append(ico, txt);
    });

    const lens = document.createElement("span");
    lens.className = "nbl-liquid-lens";
    lens.setAttribute("aria-hidden", "true");
    nav.prepend(lens);

    let lastX = null;
    let fluidTimer = null;

    function moveLens(btn, instant = false) {
      if (!btn) return;
      const x = btn.offsetLeft;
      const w = btn.offsetWidth;
      if (instant || lastX === null) {
        lens.style.transition = "none";
        lens.style.width = `${w}px`;
        lens.style.transform = `translate3d(${x}px, 0, 0) scale(1, 1)`;
        requestAnimationFrame(() => { lens.style.transition = ""; });
      } else {
        const dist = Math.abs(x - lastX);
        const sx = Math.min(1.16, 1 + dist / 520);
        const sy = Math.min(1.08, 1 + dist / 760);
        lens.classList.add("is-fluid");
        lens.style.width = `${w}px`;
        lens.style.transform = `translate3d(${x}px, 0, 0) scale(${sx}, ${sy})`;
        clearTimeout(fluidTimer);
        fluidTimer = setTimeout(() => {
          lens.style.transform = `translate3d(${x}px, 0, 0) scale(1, 1)`;
          lens.classList.remove("is-fluid");
        }, 190);
      }
      lastX = x;
    }

    // Bottom sheet panel untuk tombol "Lainnya"
    const moreBtn = tabs.find((b) => b.dataset.tab === "more");
    const backdrop = document.createElement("div");
    backdrop.className = "nbl-sheet-backdrop";
    backdrop.hidden = true;

    const sheet = document.createElement("div");
    sheet.id = "moreSheet";
    sheet.className = "nbl-more-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-label", "Menu Lainnya");
    sheet.hidden = true;
    sheet.innerHTML = `
      <div class="nbl-sheet-handle" aria-hidden="true"></div>
      <div class="nbl-sheet-head">
        <strong>Alat Lainnya</strong>
        <button type="button" class="nbl-sheet-close" aria-label="Tutup panel">×</button>
      </div>
      <div class="nbl-sheet-groups">
        ${MORE_GROUPS.map((g) => `
          <div class="nbl-sheet-group">
            <div class="nbl-sheet-group-title">${g.title}</div>
            <div class="nbl-sheet-grid">
              ${g.items.map((t) => `
                <a href="${t.href}" class="nbl-sheet-card" data-more-tab="${t.tab}">
                  <span class="nbl-sheet-ico">${t.icon}</span>
                  <span class="nbl-sheet-label">${t.label}</span>
                  <span class="nbl-sheet-desc">${t.desc}</span>
                </a>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;
    document.body.append(backdrop, sheet);

    function openSheet() {
      backdrop.hidden = false;
      sheet.hidden = false;
      requestAnimationFrame(() => {
        backdrop.classList.add("is-open");
        sheet.classList.add("is-open");
      });
      moreBtn?.setAttribute("aria-expanded", "true");
    }

    function closeSheet() {
      backdrop.classList.remove("is-open");
      sheet.classList.remove("is-open");
      moreBtn?.setAttribute("aria-expanded", "false");
      setTimeout(() => {
        if (!sheet.classList.contains("is-open")) {
          backdrop.hidden = true;
          sheet.hidden = true;
        }
      }, 200);
    }

    backdrop.addEventListener("click", closeSheet);
    sheet.querySelector(".nbl-sheet-close")?.addEventListener("click", closeSheet);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sheet.classList.contains("is-open")) closeSheet();
    });

    let currentTab = "downloader";

    function activateTab(tabName, pushUrl = true) {
      if (!ROUTES[tabName]) tabName = "downloader";
      currentTab = tabName;
      const isMore = MORE_TAB_SET.has(tabName);

      // Tampilkan workspace yang sesuai
      document.querySelectorAll(".workspace-card").forEach((sec) => {
        sec.classList.toggle("hidden", sec.id !== `tab-${tabName}`);
      });

      // Tandai tombol aktif di navbar
      tabs.forEach((b) => {
        const active = isMore ? b.dataset.tab === "more" : b.dataset.tab === tabName;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      // Tandai kartu aktif di bottom sheet
      sheet.querySelectorAll(".nbl-sheet-card").forEach((c) => {
        c.classList.toggle("is-active", c.dataset.moreTab === tabName);
      });

      renderFaqForTab(tabName);
      enhanceUndoRedo();

      const targetBtn = tabs.find((b) => b.classList.contains("active")) || tabs[0];
      requestAnimationFrame(() => moveLens(targetBtn, false));

      if (pushUrl) {
        const nextPath = ROUTES[tabName];
        if (nextPath && location.pathname !== nextPath) {
          history.pushState({ tab: tabName }, "", nextPath);
        }
      }
    }

    window.__7dActivateTab = activateTab;

    // Intercept klik kartu di dalam bottom sheet
    sheet.querySelectorAll(".nbl-sheet-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        e.preventDefault();
        closeSheet();
        activateTab(card.dataset.moreTab, true);
        if (window.scrollY > 40) window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    // Intercept klik tab navbar (capture agar tombol Lainnya tidak di-handle app.js)
    tabs.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (btn.dataset.tab === "more") {
          e.preventDefault();
          e.stopImmediatePropagation();
          sheet.classList.contains("is-open") ? closeSheet() : openSheet();
          return;
        }
        closeSheet();
        activateTab(btn.dataset.tab, true);
        if (window.scrollY > 40) window.scrollTo({ top: 0, behavior: "smooth" });
      }, true);
    });

    window.addEventListener("popstate", () => {
      const p = location.pathname.replace(/\/$/, "") || "/";
      activateTab(PATH_TO_TAB[p] || "downloader", false);
    });

    const getActive = () => tabs.find((b) => b.classList.contains("active")) || tabs[0];
    window.addEventListener("load", () => moveLens(getActive(), true));
    window.addEventListener("resize", () => moveLens(getActive(), true));
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => moveLens(getActive(), true)).observe(nav);
    }

    // Aktifkan tab sesuai URL awal saat halaman dibuka / di-refresh
    const initPath = location.pathname.replace(/\/$/, "") || "/";
    activateTab(PATH_TO_TAB[initPath] || "downloader", false);
    requestAnimationFrame(() => moveLens(getActive(), true));
  }

  document.readyState === "loading"
    ? document.addEventListener("DOMContentLoaded", setup)
    : setup();
})();

(() => {
  const INFO_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>`;
  let stack = null;

  function showToast(message) {
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "nbl-toast-stack";
      stack.setAttribute("role", "status");
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const activeTab = document.querySelector(".tab-pill.active")?.dataset.tab || "downloader";
    stack.dataset.tool = activeTab;

    const el = document.createElement("div");
    el.className = "nbl-toast";
    el.innerHTML = `<span class="nbl-toast-ico">${INFO_SVG}</span><span class="nbl-toast-msg"></span>`;
    el.querySelector(".nbl-toast-msg").textContent = String(message ?? "");

    const close = () => {
      if (el.dataset.closing === "1") return;
      el.dataset.closing = "1";
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 200);
    };

    el.addEventListener("click", close);
    stack.appendChild(el);
    setTimeout(close, 3400);
  }

  window.alert = (msg) => showToast(msg);
})();


// === SHEET SWIPE & BACK BUTTON ===
(function () {
  let sheetHistoryPushed = false;

  function getSheet() {
    return document.getElementById("moreSheet") || document.querySelector(".nbl-more-sheet");
  }
  function isSheetOpen() {
    const s = getSheet();
    return Boolean(s && s.classList.contains("is-open"));
  }
  function triggerClose() {
    const closeBtn = document.querySelector(".nbl-sheet-close");
    if (closeBtn) {
      closeBtn.click();
      return;
    }
    const s = getSheet();
    if (s) {
      s.classList.remove("is-open");
      s.hidden = true;
    }
    document.querySelector(".nbl-sheet-backdrop")?.classList.remove("is-open");
  }

  function attach() {
    const sheet = getSheet();
    if (!sheet) return;

    const obs = new MutationObserver(() => {
      if (isSheetOpen()) {
        if (!sheetHistoryPushed) {
          history.pushState({ __7dMoreSheet: true }, "");
          sheetHistoryPushed = true;
        }
      } else {
        sheetHistoryPushed = false;
      }
    });
    obs.observe(sheet, { attributes: true, attributeFilter: ["class"] });

    let startY = 0;
    let currentY = 0;
    let dragging = false;

    sheet.addEventListener("touchstart", (e) => {
      if (!isSheetOpen() || e.touches.length !== 1) return;
      const onHandle = e.target.closest(".nbl-sheet-handle, .nbl-sheet-head");
      if (!onHandle) return;
      startY = e.touches[0].clientY;
      currentY = startY;
      dragging = true;
      sheet.style.transition = "none";
    }, { passive: true });

    sheet.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      currentY = e.touches[0].clientY;
      const dy = currentY - startY;
      if (dy > 0) {
        sheet.style.transform = `translateY(${dy}px)`;
      }
    }, { passive: true });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      const dy = currentY - startY;
      sheet.style.transition = "";
      sheet.style.transform = "";
      if (dy > 75) {
        triggerClose();
      }
    };

    sheet.addEventListener("touchend", endDrag, { passive: true });
    sheet.addEventListener("touchcancel", endDrag, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attach);
  } else {
    attach();
  }

  window.addEventListener("popstate", () => {
    if (isSheetOpen()) {
      sheetHistoryPushed = false;
      triggerClose();
    }
  });
})();

  // Guard: jika tab-timpa-teks dibuka dari halaman lain (elemen belum ada di DOM), muat halaman penuh
  document.addEventListener("click", (e) => {
    const el = e.target.closest('[data-tab="timpa-teks"], a[href="/timpa-teks/"]');
    if (!el) return;
    if (!document.getElementById("tab-timpa-teks")) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "/timpa-teks/";
    }
  }, true);

  document.addEventListener("click", (e) => {
    const el = e.target.closest('[data-tab="donasi"], a[href="/donasi/"]');
    if (!el) return;
    if (!document.getElementById("tab-donasi")) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = "/donasi/";
    }
  }, true);

