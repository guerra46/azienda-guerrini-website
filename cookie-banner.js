(() => {
  "use strict";

  const measurementId = "G-8LV9YVCWNT";
  const banner = document.getElementById("cookie-banner");
  const options = document.getElementById("cookie-options");
  const settings = document.getElementById("cookie-settings");
  const analytics = document.getElementById("allow-analytics");
  const maps = document.getElementById("allow-maps");
  const frame = document.querySelector(".map-container iframe");
  const key = "guerrini_cookie_v2";
  let tagStarted = false;
  let returnFocus;

  function readChoice() {
    const value = document.cookie.split("; ").find(entry => entry.startsWith(key + "="));
    const bits = value?.slice(key.length + 1);
    return /^[01]{2}$/.test(bits) ? { analytics: bits[0] === "1", maps: bits[1] === "1" } : null;
  }

  function clearAnalyticsCookies() {
    const names = document.cookie.split("; ").map(item => item.split("=")[0]);
    const parentDomain = location.hostname.replace(/^www\./, "");
    for (const name of names.filter(name => name === "_ga" || name.startsWith("_ga_"))) {
      const expired = name + "=; Path=/; Max-Age=0";
      document.cookie = expired;
      document.cookie = expired + "; Domain=" + location.hostname;
      document.cookie = expired + "; Domain=" + parentDomain;
    }
  }

  function startAnalytics() {
    if (tagStarted) return;
    tagStarted = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.append(tag);
  }

  function applyChoice(choice) {
    const enabled = choice?.analytics === true;
    window["ga-disable-" + measurementId] = !enabled;
    if (enabled) startAnalytics();
    else clearAnalyticsCookies();

    if (choice?.maps) {
      frame.hidden = false;
      if (!frame.hasAttribute("src")) frame.src = frame.dataset.src;
    } else {
      frame.hidden = true;
      frame.removeAttribute("src");
    }
  }

  let choice = readChoice();
  function showPreferences(expanded) {
    analytics.checked = choice?.analytics === true;
    maps.checked = choice?.maps === true;
    options.hidden = !expanded;
    settings.setAttribute("aria-expanded", String(expanded));
    banner.hidden = false;
  }

  function save(allowAnalytics, allowMaps) {
    choice = { analytics: allowAnalytics, maps: allowMaps };
    const bits = Number(allowAnalytics).toString() + Number(allowMaps);
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = key + "=" + bits + "; Path=/; Max-Age=15552000; SameSite=Lax" + secure;
    applyChoice(choice);
    banner.hidden = true;
    (returnFocus || document.querySelector(".logo")).focus({ preventScroll: true });
    returnFocus = null;
  }

  document.getElementById("cookie-accept").addEventListener("click", () => save(true, true));
  document.getElementById("cookie-reject").addEventListener("click", () => save(false, false));
  document.getElementById("cookie-save").addEventListener("click", () => save(analytics.checked, maps.checked));
  settings.addEventListener("click", () => {
    const expanded = options.hidden;
    options.hidden = !expanded;
    settings.setAttribute("aria-expanded", String(expanded));
    if (expanded) analytics.focus();
  });
  const reopen = document.getElementById("cookie-reopen");
  reopen.hidden = false;
  reopen.addEventListener("click", () => {
    returnFocus = reopen;
    showPreferences(true);
    analytics.focus();
  });

  applyChoice(choice);
  if (!choice) showPreferences(false);

  function refreshChoice() {
    if (document.hidden || location.protocol === "file:") return;
    const stored = readChoice();
    if (stored?.analytics === choice?.analytics && stored?.maps === choice?.maps) return;
    choice = stored;
    applyChoice(choice);
    if (!choice) showPreferences(false);
    else if (!banner.hidden) showPreferences(!options.hidden);
  }
  document.addEventListener("visibilitychange", refreshChoice);
  window.addEventListener("pageshow", refreshChoice);
})();
