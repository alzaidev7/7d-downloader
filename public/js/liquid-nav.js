(() => {
  const ICONS = {
    downloader: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`,
    removebg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m3 15 5-5 4 4 3-3 6 6"/></svg>`,
    qrstudio: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h7"/></svg>`,
    brat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h14"/></svg>`,
  };

  function setupLiquidDock() {
    const tabs = Array.from(document.querySelectorAll(".tab-pill"));
    if (!tabs.length) return;

    const nav = tabs[0].closest("nav") || tabs[0].parentElement;
    if (!nav || nav.dataset.nblMounted === "1") return;
    nav.dataset.nblMounted = "1";
    nav.classList.add("nbl-dock-pill");

    // Bungkus nav dalam floating dock + tombol lingkaran emerald di samping
    const wrap = document.createElement("div");
    wrap.className = "nbl-dock-wrap";
    nav.parentNode.insertBefore(wrap, nav);
    wrap.appendChild(nav);

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "nbl-dock-fab";
    fab.title = "Ke atas";
    fab.setAttribute("aria-label", "Kembali ke atas");
    fab.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
    fab.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    wrap.appendChild(fab);

    // Tambah ikon SVG di setiap tab tanpa menghapus event listener lama
    tabs.forEach((btn) => {
      const key = btn.dataset.tab || "";
      const label = btn.textContent.trim();
      btn.textContent = "";
      const ico = document.createElement("span");
      ico.className = "nbl-tab-ico";
      ico.innerHTML = ICONS[key] || ICONS.downloader;
      const txt = document.createElement("span");
      txt.textContent = label.replace(" Maker", "").replace(" Studio", "");
      btn.append(ico, txt);
    });

    // Buat lensa kaca geser (sliding liquid indicator)
    const lens = document.createElement("span");
    lens.className = "nbl-liquid-lens";
    lens.setAttribute("aria-hidden", "true");
    nav.prepend(lens);

    let prevX = null;
    let moveTimer = null;

    function moveLens(targetBtn, instant = false) {
      if (!targetBtn) return;
      const navRect = nav.getBoundingClientRect();
      const btnRect = targetBtn.getBoundingClientRect();
      const x = btnRect.left - navRect.left;
      const w = btnRect.width;

      if (instant || prevX === null) {
        lens.style.transition = "none";
        lens.style.width = `${w}px`;
        lens.style.transform = `translateX(${x - 6}px) scaleX(1) scaleY(1)`;
        requestAnimationFrame(() => {
          lens.style.transition = "";
        });
      } else {
        // Efek melar elastis seperti tetesan kaca cair
        const dist = Math.abs(x - prevX);
        const stretch = Math.min(1.26, 1 + dist / 420);
        lens.classList.add("is-moving");
        lens.style.width = `${w}px`;
        lens.style.transform = `translateX(${x - 6}px) scaleX(${stretch}) scaleY(0.92)`;
        clearTimeout(moveTimer);
        moveTimer = setTimeout(() => {
          lens.style.transform = `translateX(${x - 6}px) scaleX(1) scaleY(1)`;
          lens.classList.remove("is-moving");
        }, 210);
      }
      prevX = x;
    }

    const getActive = () => tabs.find((b) => b.classList.contains("active")) || tabs[0];
    requestAnimationFrame(() => moveLens(getActive(), true));

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        requestAnimationFrame(() => moveLens(btn, false));
      });
    });

    window.addEventListener("resize", () => moveLens(getActive(), true));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupLiquidDock);
  } else {
    setupLiquidDock();
  }
})();
