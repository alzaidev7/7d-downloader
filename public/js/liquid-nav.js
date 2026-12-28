(() => {
  const ICONS = {
    downloader: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>`,
    removebg: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m3 15 5-5 4 4 3-3 6 6"/></svg>`,
    qrstudio: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h7"/></svg>`,
    brat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h14"/></svg>`,
    tools: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>`,
  };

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

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "nbl-dock-fab";
    fab.setAttribute("aria-label", "Kembali ke atas");
    fab.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
    fab.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    wrap.appendChild(fab);

    const syncFab = () => fab.classList.toggle("is-visible", window.scrollY > 100);
    window.addEventListener("scroll", syncFab, { passive: true });
    syncFab();

    
    const ROUTES = {
      downloader: "/",
      removebg: "/remove-bg/",
      qrstudio: "/qr-studio/",
      brat: "/brat/",
      tools: "/tools/",
    };
    const PATH_TO_TAB = Object.fromEntries(
      Object.entries(ROUTES).map(([k, v]) => [v.replace(/\/$/, "") || "/", k])
    );
    window.addEventListener("popstate", () => {
      const p = location.pathname.replace(/\/$/, "") || "/";
      const t = PATH_TO_TAB[p];
      const target = t && tabs.find((b) => b.dataset.tab === t);
      if (target && !target.classList.contains("active")) target.click();
    });

    tabs.forEach((btn) => {
      const key = btn.dataset.tab || "";
      const label = btn.textContent.trim().replace(" Maker", "").replace(" Studio", "");
      btn.textContent = "";
      const ico = document.createElement("span");
      ico.className = "nbl-tab-ico";
      ico.innerHTML = ICONS[key] || ICONS.downloader;
      const txt = document.createElement("span");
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
        const sx = Math.min(1.18, 1 + dist / 520);
        const sy = Math.min(1.1, 1 + dist / 760);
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

    const active = () => tabs.find((b) => b.classList.contains("active")) || tabs[0];
    requestAnimationFrame(() => moveLens(active(), true));
    window.addEventListener("load", () => moveLens(active(), true));
    window.addEventListener("resize", () => moveLens(active(), true));
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => moveLens(active(), true)).observe(nav);
    }

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        requestAnimationFrame(() => {
          moveLens(btn, false);
          enhanceUndoRedo();
          const nextPath = ROUTES[btn.dataset.tab];
          if (nextPath && location.pathname !== nextPath) {
            history.pushState({ tab: btn.dataset.tab }, "", nextPath);
          }
          if (window.scrollY > 40) window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    });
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
