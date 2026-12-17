/* ============================================================
   Admin login page
   ============================================================ */

(function () {
  const M = window.MPE;
  const A = window.A;
  const form = document.getElementById("loginForm");
  const email = document.getElementById("loginEmail");
  const password = document.getElementById("loginPassword");
  const btn = document.getElementById("loginBtn");
  const msg = document.getElementById("loginMsg");

  A.initLang();

  function say(kind, key) {
    if (kind === "ok") A.msgBox(msg, "ok", M.t("உள்நுழைந்தது. டாஷ்போர்டுக்குச் செல்கிறது…", "Signed in. Opening the dashboard…"));
    else A.msgBox(msg, "err", M.errText(key));
  }

  /* If a valid admin session already exists, go straight to the dashboard. */
  M.api("/api/admin/me").then((d) => {
    if (d && d.ok && d.admin) location.replace("admin-dashboard.html");
  }).catch(() => {});

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const em = email.value.trim().toLowerCase();
    const pw = password.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return say("err", "CLIENT_EMAIL");
    if (!pw) return say("err", "CLIENT_PASSWORD");

    btn.disabled = true;
    btn.textContent = M.t("சரிபார்க்கிறது…", "Checking…");
    A.msgBox(msg, "", "");
    try {
      await M.api("/api/admin/login", { method: "POST", body: { email: em, password: pw } });
      say("ok");
      setTimeout(() => location.replace("admin-dashboard.html"), 250);
    } catch (err) {
      A.msgBox(msg, "err", M.errText(err.code));
      btn.disabled = false;
      btn.textContent = M.t("உள்நுழை", "Sign in");
      password.value = "";
      password.focus();
    }
  });
})();
