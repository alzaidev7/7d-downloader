(() => {
  const SMARTLINK_URL = "https://araplhn.org/4/ed7c0a8f82f8499dce4e9d7c877ae62f";
  const POPUNDER_SRC = "https://abscloud.org/1/ee62e817f6dcb86940d71687b1ff9c0c";
  const BANNER_320_KEY = "28b80907bbb00488326d80273ecb5696";
  const BANNER_320_SRC = "https://bauval.org/22/28b80907bbb00488326d80273ecb5696";
  const BANNER_300_KEY = "f222e63890cb6f7f6c0690bf93a906bd";
  const BANNER_300_SRC = "https://bauval.org/22/f222e63890cb6f7f6c0690bf93a906bd";
  const SMARTLINK_COOLDOWN_MS = 5 * 60 * 1000;
  const POPUNDER_COOLDOWN_MS = 15 * 60 * 1000;
  const KEY_SMART = "7d_ad_smart_ts";
  const KEY_POP = "7d_ad_pop_ts";

  function canTrigger(key, cooldownMs) {
    try {
      const last = Number(localStorage.getItem(key) || 0);
      return Date.now() - last >= cooldownMs;
    } catch {
      return true;
    }
  }

  function markTriggered(key) {
    try {
      localStorage.setItem(key, String(Date.now()));
    } catch {}
  }

  function createBannerIframe(key, width, height, src) {
    const iframe = document.createElement("iframe");
    iframe.width = String(width);
    iframe.height = String(height);
    iframe.scrolling = "no";
    iframe.frameBorder = "0";
    iframe.loading = "lazy";
    iframe.style.cssText = "border:0;overflow:hidden;display:block;margin:0 auto;max-width:100%;";
    iframe.srcdoc =
      "<!doctype html><html><body style='margin:0;padding:0;overflow:hidden;'>" +
      "<script>atOptions={'key':'" + key + "','format':'iframe','height':" + height + ",'width':" + width + ",'params':{}};<\/script>" +
      "<script data-cfasync='false' src='" + src + "'><\/script>" +
      "</body></html>";
    return iframe;
  }

  function makeCloseBtn(onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-label", "Tutup iklan");
    btn.textContent = "×";
    btn.style.cssText =
      "position:absolute;top:2px;right:4px;width:20px;height:20px;border:0;border-radius:50%;" +
      "background:rgba(0,0,0,0.62);color:#fff;font-size:14px;line-height:1;cursor:pointer;padding:0;z-index:2;";
    btn.addEventListener("click", onClick);
    return btn;
  }

  function mountTopStickyBanner() {
    const el = document.getElementById("adSlot1");
    if (!el) return;
    el.classList.remove("empty");
    el.innerHTML = "";

    const header = document.querySelector("header");
    const headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 64;

    el.style.cssText =
      `position:sticky;top:${headerHeight}px;z-index:880;display:flex;justify-content:center;` +
      "padding:4px 0;background:transparent;";

    const wrap = document.createElement("div");
    wrap.style.cssText =
      "position:relative;display:inline-block;max-width:100%;padding:2px 24px 2px 2px;" +
      "border-radius:8px;background:rgba(15,23,42,0.86);backdrop-filter:blur(6px);" +
      "box-shadow:0 3px 12px rgba(0,0,0,0.22);";
    wrap.appendChild(makeCloseBtn(() => {
      el.innerHTML = "";
      el.style.display = "none";
      el.classList.add("empty");
    }));
    wrap.appendChild(createBannerIframe(BANNER_320_KEY, 320, 50, BANNER_320_SRC));
    el.appendChild(wrap);
  }

  function mountIframeBanner(slotId, key, width, height, src) {
    const el = document.getElementById(slotId);
    if (!el) return;
    el.classList.remove("empty");
    el.innerHTML = "";
    el.appendChild(createBannerIframe(key, width, height, src));
  }

  function clearSlot(slotId) {
    const el = document.getElementById(slotId);
    if (!el) return;
    el.classList.add("empty");
    el.innerHTML = "";
  }

  function mountFaqBanners() {
    const faqList = document.querySelector(".faq-list");
    if (faqList && !document.getElementById("adFaqMid")) {
      const items = faqList.querySelectorAll("details.faq-item");
      const midWrap = document.createElement("div");
      midWrap.id = "adFaqMid";
      midWrap.className = "ad-container";
      midWrap.style.cssText = "margin:14px auto;text-align:center;";
      midWrap.appendChild(createBannerIframe(BANNER_300_KEY, 300, 250, BANNER_300_SRC));
      if (items.length >= 2) {
        items[1].insertAdjacentElement("afterend", midWrap);
      } else {
        faqList.appendChild(midWrap);
      }
    }

    const faqSection = document.querySelector(".faq-section");
    if (faqSection && !document.getElementById("adFaqBottom")) {
      const botWrap = document.createElement("div");
      botWrap.id = "adFaqBottom";
      botWrap.className = "ad-container";
      botWrap.style.cssText = "margin:16px auto 8px;text-align:center;";
      botWrap.appendChild(createBannerIframe(BANNER_320_KEY, 320, 50, BANNER_320_SRC));
      faqSection.insertAdjacentElement("afterend", botWrap);
    }
  }

  function mountBottomStickyBanner() {
    if (document.getElementById("adStickyBar")) return;

    if (document.body) {
      document.body.style.paddingBottom = "140px";
    }

    const bar = document.createElement("div");
    bar.id = "adStickyBar";
    bar.style.cssText =
      "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(74px + env(safe-area-inset-bottom,0px));" +
      "z-index:900;background:rgba(15,23,42,0.92);backdrop-filter:blur(6px);" +
      "border-radius:10px;padding:4px 26px 4px 6px;box-shadow:0 4px 16px rgba(0,0,0,0.28);max-width:calc(100vw - 12px);";

    bar.appendChild(makeCloseBtn(() => bar.remove()));
    bar.appendChild(createBannerIframe(BANNER_320_KEY, 320, 50, BANNER_320_SRC));
    document.body.appendChild(bar);
  }

  function initBanners() {
    mountTopStickyBanner();
    mountIframeBanner("adSlot2", BANNER_300_KEY, 300, 250, BANNER_300_SRC);
    clearSlot("adSlot3");
    clearSlot("adSlot4");
    mountFaqBanners();
    mountBottomStickyBanner();
  }

  function loadPopunderOnce() {
    if (!canTrigger(KEY_POP, POPUNDER_COOLDOWN_MS)) return;
    markTriggered(KEY_POP);
    const s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = POPUNDER_SRC;
    document.body.appendChild(s);
  }

  window.trigger7DAdSlot5 = function (force = false) {
    if (!force && !canTrigger(KEY_SMART, SMARTLINK_COOLDOWN_MS)) return;
    markTriggered(KEY_SMART);
    window.open(SMARTLINK_URL, "_blank", "noopener,noreferrer");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBanners, { once: true });
  } else {
    initBanners();
  }

  document.addEventListener("pointerdown", loadPopunderOnce, { once: true, passive: true });
})();
