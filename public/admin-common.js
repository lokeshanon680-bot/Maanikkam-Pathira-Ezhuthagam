/* ============================================================
   Admin shared helpers: language toggle, DOM builder, safe admin calls.
   Depends on api.js (window.MPE).
   ============================================================ */

(function () {
  const M = window.MPE;

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "dataset") Object.assign(node.dataset, v);
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, v);
      }
    }
    for (const c of children.flat()) {
      if (c === undefined || c === null || c === false) continue;
      node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
    }
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  /* static elements: <span data-ta="..." data-en="...">; attrs: data-ta-ph / data-en-ph etc. */
  function applyStatic(root = document) {
    root.querySelectorAll("[data-ta]").forEach((node) => {
      const v = node.getAttribute(M.lang() === "en" ? "data-en" : "data-ta");
      if (v !== null) node.textContent = v;
    });
    const attrMap = { placeholder: "ph", title: "title", "aria-label": "aria" };
    for (const [attr, key] of Object.entries(attrMap)) {
      root.querySelectorAll(`[data-ta-${key}]`).forEach((node) => {
        const v = node.getAttribute(M.lang() === "en" ? `data-en-${key}` : `data-ta-${key}`);
        if (v !== null) node.setAttribute(attr, v);
      });
    }
  }

  function applyLangButton() {
    const btn = document.getElementById("langBtn");
    if (!btn) return;
    const en = M.lang() === "en";
    btn.textContent = en ? "தமிழ்" : "English";
    btn.title = en ? "தமிழுக்கு மாற்று" : "Switch to English";
    btn.setAttribute("aria-label", btn.title);
  }

  function toggleLang() {
    try { localStorage.setItem("sro_lang", M.lang() === "en" ? "ta" : "en"); } catch {}
    document.documentElement.lang = M.lang();
    applyLangButton();
    applyStatic();
    if (typeof window.ADMIN_RENDER === "function") window.ADMIN_RENDER();
  }

  function initLang() {
    document.documentElement.lang = M.lang();
    applyLangButton();
    applyStatic();
    const btn = document.getElementById("langBtn");
    if (btn) btn.addEventListener("click", toggleLang);
  }

  /* Admin API call. On session loss, go back to the login page. */
  async function adminApi(path, opts = {}) {
    try {
      return await M.api(path, opts);
    } catch (e) {
      if (!opts.noRedirect && (e.status === 401 || e.code === "NOT_ADMIN")) {
        location.replace("admin.html");
      }
      throw e;
    }
  }

  function msgBox(node, kind, text) {
    if (!node) return;
    node.className = "form-msg " + (kind === "ok" ? "ok" : kind === "err" ? "err" : "");
    node.textContent = text || "";
  }

  function setLoading(btn, loading, textWhenLoading) {
    if (!btn) return;
    if (loading) {
      btn.dataset.label = btn.textContent;
      btn.disabled = true;
      btn.textContent = textWhenLoading || M.t("சிறிது காத்திருக்கவும்…", "Please wait…");
    } else {
      btn.disabled = false;
      if (btn.dataset.label) btn.textContent = btn.dataset.label;
    }
  }

  function badge(text, cls) {
    return el("span", { class: "badge " + (cls || "") }, text);
  }

  function statusBadge(status) {
    return badge(M.bookingStatus(status), "badge-" + status);
  }

  function grievanceBadge(status) {
    return badge(M.grievanceStatus(status), "badge-g-" + status);
  }

  window.A = {
    el, clear, applyStatic, initLang, toggleLang, adminApi, msgBox, setLoading, badge, statusBadge, grievanceBadge,
    t: M.t, lang: M.lang, errText: M.errText, fmtDate: M.fmtDate, fmtDateTime: M.fmtDateTime,
  };
})();
