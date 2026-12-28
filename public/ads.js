(() => {
  const SMARTLINK_URL = "https://araplhn.org/4/ed7c0a8f82f8499dce4e9d7c877ae62f";
  const POPUNDER_SRC = "https://abscloud.org/1/ee62e817f6dcb86940d71687b1ff9c0c";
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

  function mountIframeBanner(slotId, key, width, height, src) {
    const el = document.getElementById(slotId);
    if (!el) return;
    el.classList.remove("empty");
    el.innerHTML = "";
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
    el.appendChild(iframe);
  }

  function mountNativeBanner(slotId, containerId, src) {
    const el = document.getElementById(slotId);
    if (!el) return;
    el.classList.remove("empty");
    el.innerHTML = "";
    const box = document.createElement("div");
    box.id = containerId;
    el.appendChild(box);
    const s = document.createElement("script");
    s.async = true;
    s.setAttribute("fetchpriority", "high");
    s.setAttribute("data-cfasync", "false");
    s.src = src;
    el.appendChild(s);
  }

  function initBanners() {
    mountIframeBanner(
      "adSlot1",
      "28b80907bbb00488326d80273ecb5696",
      320,
      50,
      "https://bauval.org/22/28b80907bbb00488326d80273ecb5696"
    );
    mountNativeBanner(
      "adSlot2",
      "container-7e063b75425ad488d4fca35af726a332",
      "https://bauval.org/21/7e063b75425ad488d4fca35af726a332"
    );
    mountIframeBanner(
      "adSlot3",
      "f222e63890cb6f7f6c0690bf93a906bd",
      300,
      250,
      "https://bauval.org/22/f222e63890cb6f7f6c0690bf93a906bd"
    );
    mountIframeBanner(
      "adSlot4",
      "28b80907bbb00488326d80273ecb5696",
      320,
      50,
      "https://bauval.org/22/28b80907bbb00488326d80273ecb5696"
    );
  }

  function loadPopunderOnce() {
    if (!canTrigger(KEY_POP, POPUNDER_COOLDOWN_MS)) return;
    markTriggered(KEY_POP);
    const s = document.createElement("script");
    s.setAttribute("data-cfasync", "false");
    s.src = POPUNDER_SRC;
    document.body.appendChild(s);
  }

  window.trigger7DAdSlot5 = function () {
    if (!canTrigger(KEY_SMART, SMARTLINK_COOLDOWN_MS)) return;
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
