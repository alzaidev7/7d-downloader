(() => {
  // === SATU DAFTAR DATA MENU "LAINNYA" (mudah ditambah kapan saja) ===
  const MORE_TOOLS = [
    {
      id: "pdf",
      tab: "pdf",
      label: "Gabung PDF",
      desc: "Satukan beberapa PDF",
      href: "/gabung-pdf/",
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>`,
    },
    {
      id: "kompres",
      tab: "kompres",
      label: "Kompres Foto",
      desc: "Kecilkan ukuran gambar",
      href: "/kompres-foto/",
      icon: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>`,
    },
  ];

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
  };
  const MORE_TAB_SET = new Set(MORE_TOOLS.map((t) => t.tab));
  const PATH_TO_TAB = Object.fromEntries(
    Object.entries(ROUTES).map(([k, v]) => [v.replace(/\/$/, "") || "/", k])
  );

  const FAQ_DATA = {"downloader": [["Platform apa saja yang didukung Media Downloader?", "Mendukung tautan publik dari TikTok (video MP4 tanpa watermark, slideshow foto, dan audio MP3), Instagram (Reels, Post, Carousel), serta video publik Facebook."], ["Apa bedanya tombol Download MP4 HD dan Standar?", "Keduanya sama-sama tanpa watermark. Bedanya, tombol MP4 HD memberikan tautan resolusi tertinggi dengan dukungan iklan singkat sebelum mengunduh."]], "removebg": [["Apakah foto di Remove BG dikirim ke server?", "Tidak. Pemrosesan penghapusan latar berjalan langsung di browser perangkatmu sehingga privasi foto terjaga dan tidak disimpan di server."], ["Format apa hasil unduhan dari Remove BG?", "Hasil penghapusan latar belakang dapat diunduh sebagai gambar PNG transparan langsung ke perangkat kamu."]], "qrstudio": [["Berapa lama masa aktif tautan Photo-to-QR?", "Foto yang diunggah pada fitur Photo-to-QR disimpan sementara selama 24 jam dan dihapus otomatis setelah masa berlaku habis."], ["Apa saja yang bisa dibuat menjadi QR Code?", "Kamu bisa membuat kode QR dari teks biasa, tautan URL, maupun unggahan foto sementara lewat tab Photo to QR."]], "brat": [["Apakah Brat Maker gratis dipakai tanpa login?", "Ya, Brat Maker gratis digunakan tanpa perlu membuat akun atau login, baik lewat browser HP maupun komputer."], ["Bisa dipakai untuk stiker WhatsApp?", "Bisa. Atur teks dan warna tema lalu unduh hasilnya sebagai gambar untuk langsung dijadikan stiker WhatsApp."]], "kompres": [["Apakah foto di Kompres Foto dikirim ke server?", "Tidak. Seluruh proses kompresi foto berjalan langsung di browser perangkat kamu tanpa upload ke server, jadi aman untuk foto pribadi."], ["Format apa saja yang didukung untuk output kompres?", "Kamu bisa memilih output JPEG atau WebP, mengatur kualitas dari 1% sampai 100%, serta menurunkan preset resolusi hingga 10%."], ["Apa bedanya Kualitas Kompres dan Preset Resolusi?", "Kualitas Kompres mengatur seberapa banyak detail warna dan ketajaman yang dikurangi tanpa mengubah ukuran piksel. Sedangkan Preset Resolusi (100%, 50%, 25%, 10%) memperkecil dimensi lebar dan tinggi foto agar ukuran file turun drastis."]], "pdf": [["Apakah file PDF dikirim ke server saat digabung?", "Tidak. Penggabungan PDF dijalankan langsung di browser perangkat kamu tanpa upload ke server."], ["Berapa batas ukuran dan jumlah file di Gabung PDF?", "Kamu bisa menambahkan beberapa file PDF sekaligus maupun satu per satu lewat tombol tambah, dengan batas total ukuran 25 MB agar tetap ringan di HP."]]};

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
      <div class="nbl-sheet-grid">
        ${MORE_TOOLS.map((t) => `
          <a href="${t.href}" class="nbl-sheet-card" data-more-tab="${t.tab}">
            <span class="nbl-sheet-ico">${t.icon}</span>
            <span class="nbl-sheet-label">${t.label}</span>
            <span class="nbl-sheet-desc">${t.desc}</span>
          </a>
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
