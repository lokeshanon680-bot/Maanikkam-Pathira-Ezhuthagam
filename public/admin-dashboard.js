/* ============================================================
   Admin dashboard: bookings, grievances, customers, services,
   settings (owner only), audit log and reports.
   ============================================================ */

(function () {
  const M = window.MPE;
  const A = window.A;
  const el = A.el;
  const t = M.t;

  const tabsEl = document.getElementById("tabs");
  const view = document.getElementById("view");
  const whoName = document.getElementById("whoName");
  const whoRole = document.getElementById("whoRole");
  const logoutBtn = document.getElementById("logoutBtn");

  const TABS = [
    { id: "overview", ta: "மேலோட்டம்", en: "Overview" },
    { id: "bookings", ta: "முன்பதிவுகள்", en: "Bookings" },
    { id: "grievances", ta: "புகார்கள்", en: "Grievances" },
    { id: "customers", ta: "வாடிக்கையாளர்கள்", en: "Customers" },
    { id: "services", ta: "சேவைகள்", en: "Services" },
    { id: "settings", ta: "அமைப்புகள்", en: "Settings" },
    { id: "audit", ta: "தணிக்கை பதிவு", en: "Audit log" },
    { id: "reports", ta: "அறிக்கைகள்", en: "Reports" },
  ];

  const state = {
    admin: null,
    tab: "overview",
    seq: 0,
    bookings: { q: "", status: "", date: "", offset: 0, limit: 20, selectedId: null },
    grievances: { status: "", selectedId: null, rows: [] },
    customers: { q: "", offset: 0, limit: 20 },
    services: { editId: null, rows: [] },
    audit: { offset: 0, limit: 50 },
    reports: { from: "", to: "" },
  };

  /* ---------------- small UI helpers ---------------- */
  function loading(node, text) {
    A.clear(node);
    node.appendChild(el("div", { class: "loading-box" }, el("span", { class: "spinner" }), text || t("ஏற்றுகிறது…", "Loading…")));
  }
  function empty(text) {
    return el("div", { class: "empty-box" }, text);
  }
  function sectionHead(title, sub, right) {
    return el("div", { class: "admin-section-head" },
      el("div", null, el("h2", null, title), sub ? el("p", null, sub) : null),
      right || null
    );
  }
  function field(label, input, cls) {
    return el("div", { class: "field " + (cls || "") }, el("label", { for: input.id || undefined }, label), input);
  }
  function table(headers, rows) {
    return el("div", { class: "table-wrap" },
      el("table", { class: "admin-table" },
        el("thead", null, el("tr", null, headers.map((h) => el("th", null, h)))),
        el("tbody", null, rows)
      )
    );
  }
  function td(text, cls) { return el("td", { class: cls || "" }, text); }
  function pager(total, offset, limit, onPage) {
    const from = total === 0 ? 0 : offset + 1;
    const to = Math.min(total, offset + limit);
    const prev = el("button", { type: "button", class: "btn btn-outline btn-sm", disabled: offset <= 0 }, t("← முன்", "← Prev"));
    const next = el("button", { type: "button", class: "btn btn-outline btn-sm", disabled: offset + limit >= total }, t("அடுத்து →", "Next →"));
    prev.addEventListener("click", () => onPage(Math.max(0, offset - limit)));
    next.addEventListener("click", () => onPage(offset + limit));
    return el("div", { class: "pager" },
      el("span", null, total === 0 ? t("முடிவுகள் இல்லை", "No results") : t(`${total}-இல் ${from}–${to}`, `${from}–${to} of ${total}`)),
      el("div", { class: "pager-btns" }, prev, next)
    );
  }
  function errorCard(err, retry) {
    return el("div", { class: "admin-card" },
      el("p", { class: "form-msg err", style: "margin-top:0" }, M.errText(err && err.code)),
      el("button", { type: "button", class: "btn btn-outline btn-sm", onclick: retry }, t("மீண்டும் முயற்சி", "Try again"))
    );
  }

  /* ---------------- tabs ---------------- */
  function renderTabs() {
    A.clear(tabsEl);
    TABS.forEach((tab) => {
      const b = el("button", {
        type: "button",
        class: "admin-tab" + (state.tab === tab.id ? " active" : ""),
        "aria-current": state.tab === tab.id ? "page" : undefined,
        onclick: () => switchTab(tab.id),
      }, t(tab.ta, tab.en));
      tabsEl.appendChild(b);
    });
  }
  function switchTab(id) {
    state.tab = id;
    renderTabs();
    renderCurrent();
  }
  function renderCurrent() {
    if (!state.admin) return;
    state.seq += 1;
    const seq = state.seq;
    renderTabs();
    A.clear(view);
    const fn = {
      overview: renderOverview,
      bookings: renderBookingsTab,
      grievances: renderGrievancesTab,
      customers: renderCustomersTab,
      services: renderServicesTab,
      settings: renderSettingsTab,
      audit: renderAuditTab,
      reports: renderReportsTab,
    }[state.tab];
    if (fn) fn(seq);
  }

  /* ============================================================
     Overview
     ============================================================ */
  async function renderOverview(seq = state.seq) {
    loading(view);
    let data;
    try {
      data = await A.adminApi("/api/admin/stats");
    } catch (e) {
      if (seq !== state.seq) return;
      A.clear(view);
      view.appendChild(errorCard(e, () => renderCurrent()));
      return;
    }
    if (seq !== state.seq) return;
    const s = data.stats;
    A.clear(view);
    const card = (n, label, cls) => el("div", { class: "stat " + (cls || "") }, el("b", null, String(n)), el("span", null, label));
    view.appendChild(sectionHead(
      t("மேலோட்டம்", "Overview"),
      t("இன்றையும் வரவிருக்கும் முன்பதிவுகளின் சுருக்கம்.", "Summary of today's and upcoming bookings."),
      el("button", { type: "button", class: "btn btn-outline btn-sm", onclick: () => renderCurrent() }, t("↻ புதுப்பி", "↻ Refresh"))
    ));
    view.appendChild(el("div", { class: "stat-grid" },
      card(s.todayBookings, t("இன்றைய முன்பதிவுகள்", "Today's bookings")),
      card(s.upcoming7Days, t("அடுத்த 7 நாட்கள்", "Next 7 days"), "ok"),
      card(s.activeBookings, t("செயலில் உள்ள முன்பதிவுகள்", "Active bookings")),
      card(s.totalBookings, t("மொத்த முன்பதிவுகள்", "Total bookings")),
      card(s.openGrievances, t("திறந்த புகார்கள்", "Open grievances"), s.openGrievances > 0 ? "warn" : ""),
      card(s.totalCustomers, t("மொத்த வாடிக்கையாளர்கள்", "Total customers"))
    ));
    const rows = Object.keys(M.BOOKING_STATUS).map((k) =>
      el("tr", null, td(M.bookingStatus(k)), td(String(s.byStatus[k] || 0)))
    );
    view.appendChild(el("div", { class: "admin-card" },
      el("h3", null, t("நிலை வாரியாக முன்பதிவுகள்", "Bookings by status")),
      table([t("நிலை", "Status"), t("எண்ணிக்கை", "Count")], rows)
    ));
  }

  /* ============================================================
     Bookings
     ============================================================ */
  function renderBookingsTab() {
    const f = state.bookings;
    const qInput = el("input", { type: "search", id: "bkQ", value: f.q, placeholder: t("பதிவு எண் / கைபேசி / பெயர்", "Reference / phone / name") });
    const statusSel = el("select", { id: "bkStatus" }, el("option", { value: "" }, t("அனைத்தும்", "All statuses")),
      Object.keys(M.BOOKING_STATUS).map((k) => el("option", { value: k, selected: f.status === k }, M.bookingStatus(k))));
    const dateInput = el("input", { type: "date", id: "bkDate", value: f.date });
    const searchBtn = el("button", { type: "submit", class: "btn btn-primary btn-sm", id: "bkSearch" }, t("தேடு", "Search"));
    const resetBtn = el("button", { type: "button", class: "btn btn-outline btn-sm" }, t("அழி", "Reset"));
    const msg = el("p", { class: "form-msg", role: "alert" });
    const listBox = el("div", null);
    const detailBox = el("div", null);

    const form = el("form", { class: "filters-row", novalidate: true },
      field(t("தேடு", "Search"), qInput, "wide"),
      field(t("நிலை", "Status"), statusSel),
      field(t("தேதி", "Date"), dateInput),
      searchBtn, resetBtn
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      f.q = qInput.value.trim();
      f.status = statusSel.value;
      f.date = dateInput.value;
      f.offset = 0;
      f.selectedId = null;
      A.clear(detailBox);
      loadBookingList(listBox, detailBox, msg);
    });
    resetBtn.addEventListener("click", () => {
      f.q = ""; f.status = ""; f.date = ""; f.offset = 0; f.selectedId = null;
      renderBookingsTab();
    });

    A.clear(view);
    view.appendChild(sectionHead(t("முன்பதிவுகள்", "Bookings"), t("தேடி, நிலையை மாற்றி, டோக்கன் வழங்கி, நேரத்தை மாற்றவும்.", "Search, change status, issue token and reschedule.")));
    view.appendChild(el("div", { class: "admin-card" }, form, msg));
    view.appendChild(detailBox);
    view.appendChild(el("div", { class: "admin-card" }, listBox));
    loadBookingList(listBox, detailBox, msg);
  }

  async function loadBookingList(listBox, detailBox, msg, openSelected = true) {
    const f = state.bookings;
    loading(listBox);
    const p = new URLSearchParams();
    p.set("limit", String(f.limit));
    p.set("offset", String(f.offset));
    if (f.q) p.set("q", f.q);
    if (f.status) p.set("status", f.status);
    if (f.date) p.set("date", f.date);
    let data;
    try {
      data = await A.adminApi("/api/admin/bookings?" + p.toString());
    } catch (e) {
      A.clear(listBox);
      listBox.appendChild(errorCard(e, () => loadBookingList(listBox, detailBox, msg)));
      return;
    }
    A.clear(listBox);
    const rows = data.bookings || [];
    if (!rows.length) {
      listBox.appendChild(empty(t("இந்த வடிகட்டுதலுக்கு முன்பதிவுகள் இல்லை.", "No bookings for this filter.")));
    } else {
      const trs = rows.map((b) => {
        const tr = el("tr", { class: "clickable" + (f.selectedId === b.id ? " selected" : "") },
          td(el("span", { class: "ref" }, b.reference)),
          td(M.fmtDate(b.appointment_date) + " · " + b.slot),
          td(el("div", null, b.customer ? b.customer.full_name : "—", el("br"), el("span", { class: "muted small" }, b.customer ? b.customer.phone : ""))),
          td(M.lang() === "en" ? (b.service ? b.service.name_en : "—") : (b.service ? b.service.name_ta : "—")),
          td(A.statusBadge(b.status)),
          td(b.token ? "#" + b.token.token_number : "—")
        );
        tr.addEventListener("click", () => {
          f.selectedId = b.id;
          A.clear(msg); A.msgBox(msg, "", "");
          loadBookingList(listBox, detailBox, msg, false).then(() => openBooking(b.id, detailBox, msg));
        });
        return tr;
      });
      listBox.appendChild(table([
        t("பதிவு எண்", "Reference"), t("தேதி / நேரம்", "Date / slot"), t("வாடிக்கையாளர்", "Customer"),
        t("சேவை", "Service"), t("நிலை", "Status"), t("டோக்கன்", "Token"),
      ], trs));
      listBox.appendChild(pager(data.total || 0, f.offset, f.limit, (off) => {
        f.offset = off;
        loadBookingList(listBox, detailBox, msg);
      }));
    }
    if (openSelected && f.selectedId) openBooking(f.selectedId, detailBox, msg);
  }

  async function openBooking(id, detailBox, msg) {
    loading(detailBox);
    let data;
    try {
      data = await A.adminApi("/api/admin/bookings/" + encodeURIComponent(id));
    } catch (e) {
      A.clear(detailBox);
      detailBox.appendChild(errorCard(e, () => openBooking(id, detailBox, msg)));
      return;
    }
    const b = data.booking;
    A.clear(detailBox);
    const statusMsg = el("p", { class: "form-msg", role: "alert" });
    const closeBtn = el("button", { type: "button", class: "btn btn-outline btn-sm", onclick: () => {
      state.bookings.selectedId = null;
      A.clear(detailBox);
      renderBookingsTab();
    } }, t("✕ மூடு", "✕ Close"));

    const kv = (label, value, pre) => el("div", { class: "kv" }, el("span", null, label), el("b", { class: pre ? "pre" : "" }, value || "—"));

    const card = el("div", { class: "admin-card detail-card" },
      el("div", { class: "admin-section-head" },
        el("div", null,
          el("h3", { style: "margin-bottom:4px" }, t("முன்பதிவு விவரம்", "Booking details"), " · ", el("span", { class: "ref" }, b.reference)),
          el("div", null, A.statusBadge(b.status))
        ),
        closeBtn
      ),
      el("div", { class: "detail-grid" },
        kv(t("வாடிக்கையாளர்", "Customer"), b.customer ? b.customer.full_name : "—"),
        kv(t("கைபேசி", "Mobile"), b.customer ? b.customer.phone : "—"),
        kv(t("சேவை", "Service"), b.service ? (M.lang() === "en" ? b.service.name_en : b.service.name_ta) : "—"),
        kv(t("தேதி", "Date"), M.fmtDate(b.appointment_date)),
        kv(t("நேரம்", "Slot"), b.slot),
        kv(t("டோக்கன்", "Token"), b.token ? "#" + b.token.token_number : t("இன்னும் வழங்கப்படவில்லை", "Not issued yet")),
        kv(t("பதிவு செய்த நேரம்", "Booked at"), M.fmtDateTime(b.created_at)),
        kv(t("கடைசி புதுப்பிப்பு", "Last updated"), M.fmtDateTime(b.updated_at)),
        kv(t("வாடிக்கையாளர் குறிப்பு", "Customer note"), b.customer_note, true),
        kv(t("நிர்வாகக் குறிப்பு", "Admin note"), b.admin_note, true)
      ),
      statusMsg
    );

    /* status change */
    const stSel = el("select", { id: "stStatus" }, Object.keys(M.BOOKING_STATUS).map((k) =>
      el("option", { value: k, selected: b.status === k }, M.bookingStatus(k))));
    const stNote = el("input", { type: "text", id: "stNote", maxlength: "1000", placeholder: t("குறிப்பு (விருப்பம்)", "Note (optional)") });
    const stBtn = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("நிலையை மாற்று", "Update status"));
    const stForm = el("form", { class: "action-row", novalidate: true }, field(t("புதிய நிலை", "New status"), stSel), field(t("குறிப்பு", "Note"), stNote), stBtn);
    stForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      A.msgBox(statusMsg, "", "");
      A.setLoading(stBtn, true, t("சேமிக்கிறது…", "Saving…"));
      try {
        await A.adminApi(`/api/admin/bookings/${encodeURIComponent(b.id)}/status`, { method: "POST", body: { status: stSel.value, note: stNote.value.trim() || null } });
        await loadBookingList(listBoxRef(detailBox), detailBox, msg, false);
        await openBooking(b.id, detailBox, msg);
        toast(detailBox, t("✅ நிலை புதுப்பிக்கப்பட்டது.", "✅ Status updated."));
      } catch (err) {
        A.msgBox(statusMsg, "err", M.errText(err.code));
        A.setLoading(stBtn, false);
      }
    });

    /* token */
    const tokenBtn = el("button", { type: "button", class: "btn btn-outline btn-sm" }, t("இன்றைய டோக்கன் வழங்கு", "Issue today's token"));
    tokenBtn.addEventListener("click", async () => {
      A.msgBox(statusMsg, "", "");
      A.setLoading(tokenBtn, true, t("வழங்குகிறது…", "Issuing…"));
      try {
        const r = await A.adminApi(`/api/admin/bookings/${encodeURIComponent(b.id)}/token`, { method: "POST" });
        await loadBookingList(listBoxRef(detailBox), detailBox, msg, false);
        await openBooking(b.id, detailBox, msg);
        toast(detailBox, t(`✅ டோக்கன் எண் #${r.token_number}${r.duplicate ? " (ஏற்கனவே வழங்கப்பட்டது)" : ""}`, `✅ Token number #${r.token_number}${r.duplicate ? " (already issued)" : ""}`));
      } catch (err) {
        A.msgBox(statusMsg, "err", M.errText(err.code));
        A.setLoading(tokenBtn, false);
      }
    });

    /* reschedule */
    const rsDate = el("input", { type: "date", id: "rsDate", min: M.istToday(1), value: b.appointment_date });
    const rsSlot = el("select", { id: "rsSlot" }, el("option", { value: "" }, t("முதலில் தேதியைத் தேர்ந்தெடுக்கவும்", "Choose a date first")));
    const rsBtn = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("நேரத்தை மாற்று", "Reschedule"));
    const rsForm = el("form", { class: "action-row", novalidate: true }, field(t("புதிய தேதி", "New date"), rsDate), field(t("புதிய நேரம்", "New slot"), rsSlot), rsBtn);
    rsBtn.disabled = true;
    async function loadSlots() {
      A.clear(rsSlot);
      rsSlot.appendChild(el("option", { value: "" }, t("ஏற்றுகிறது…", "Loading…")));
      rsBtn.disabled = true;
      try {
        const d = await M.api("/api/slots", { method: "POST", body: { date: rsDate.value } });
        A.clear(rsSlot);
        if (!d.is_open) {
          rsSlot.appendChild(el("option", { value: "" }, t("அலுவலகம் மூடப்பட்டுள்ளது / முன்பதிவு இல்லை", "Office closed / no booking")));
          return;
        }
        const open = (d.slots || []).filter((s) => s.remaining > 0);
        rsSlot.appendChild(el("option", { value: "" }, t("நேரத்தைத் தேர்ந்தெடுக்கவும்", "Select a slot")));
        open.forEach((s) => rsSlot.appendChild(el("option", { value: s.slot, selected: s.slot === b.slot && rsDate.value === b.appointment_date },
          `${s.slot} · ${t("மீதம்", "left")}: ${s.remaining}`)));
        rsBtn.disabled = open.length === 0;
      } catch (err) {
        A.clear(rsSlot);
        rsSlot.appendChild(el("option", { value: "" }, M.errText(err.code)));
      }
    }
    rsDate.addEventListener("change", loadSlots);
    rsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!rsDate.value || !rsSlot.value) return A.msgBox(statusMsg, "err", M.errText("CLIENT_REQUIRED"));
      A.msgBox(statusMsg, "", "");
      A.setLoading(rsBtn, true, t("மாற்றுகிறது…", "Saving…"));
      try {
        await A.adminApi(`/api/admin/bookings/${encodeURIComponent(b.id)}/reschedule`, { method: "POST", body: { date: rsDate.value, slot: rsSlot.value } });
        await loadBookingList(listBoxRef(detailBox), detailBox, msg, false);
        await openBooking(b.id, detailBox, msg);
        toast(detailBox, t("✅ புதிய தேதி / நேரம் சேமிக்கப்பட்டது.", "✅ New date / slot saved."));
      } catch (err) {
        A.msgBox(statusMsg, "err", M.errText(err.code));
        A.setLoading(rsBtn, false);
        if (err.code === "SLOT_FULL") loadSlots();
      }
    });
    if (b.appointment_date) loadSlots();

    card.appendChild(el("div", { class: "action-box" }, el("h4", null, t("நிலையை மாற்று", "Change status")), stForm));
    card.appendChild(el("div", { class: "action-box" }, el("h4", null, t("டோக்கன்", "Queue token")), tokenBtn));
    card.appendChild(el("div", { class: "action-box" },
      el("h4", null, t("தேதி / நேரத்தை மாற்று", "Reschedule"), " (", t("தற்போது", "now"), ": ", M.fmtDate(b.appointment_date), " · ", b.slot, ")"),
      rsForm
    ));

    const hist = (b.history || []).map((h) => el("li", null,
      el("b", null, (h.from_status ? M.bookingStatus(h.from_status) + " → " : "") + M.bookingStatus(h.to_status)),
      el("span", { class: "meta" }, M.fmtDateTime(h.changed_at) + (h.note ? " · " + h.note : ""))
    ));
    card.appendChild(el("div", { class: "action-box" },
      el("h4", null, t("நிலை வரலாறு", "Status history")),
      hist.length ? el("ul", { class: "history-list" }, hist) : el("p", { class: "small muted" }, t("வரலாறு இல்லை.", "No history."))
    ));

    detailBox.appendChild(card);
  }

  /* listBox reference helper: detailBox is a sibling above list card */
  function listBoxRef(detailBox) {
    const card = detailBox.nextElementSibling;
    return card ? card.firstChild : detailBox;
  }

  function toast(container, text) {
    if (!container) return;
    const box = el("div", { class: "success-line", role: "status" }, text);
    container.prepend(box);
    setTimeout(() => { if (box.parentNode) box.parentNode.removeChild(box); }, 6000);
  }

  /* ============================================================
     Grievances
     ============================================================ */
  function renderGrievancesTab() {
    const g = state.grievances;
    const statusSel = el("select", { id: "grStatus" }, el("option", { value: "" }, t("அனைத்தும்", "All statuses")),
      Object.keys(M.GRIEVANCE_STATUS).map((k) => el("option", { value: k, selected: g.status === k }, M.grievanceStatus(k))));
    const btn = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("வடிகட்டு", "Filter"));
    const form = el("form", { class: "filters-row", novalidate: true }, field(t("நிலை", "Status"), statusSel), btn);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      g.status = statusSel.value;
      g.selectedId = null;
      renderGrievancesTab();
    });
    const listBox = el("div", null);
    const detailBox = el("div", null);
    A.clear(view);
    view.appendChild(sectionHead(t("புகார்கள்", "Grievances"), t("புகாரைத் திறந்து, நிலையையும் குறிப்பையும் பதிவு செய்யவும்.", "Open a grievance and record its status and note.")));
    view.appendChild(el("div", { class: "admin-card" }, form));
    view.appendChild(detailBox);
    view.appendChild(el("div", { class: "admin-card" }, listBox));
    loadGrievanceList(listBox, detailBox);
  }

  async function loadGrievanceList(listBox, detailBox) {
    const g = state.grievances;
    loading(listBox);
    const p = new URLSearchParams({ limit: "100" });
    if (g.status) p.set("status", g.status);
    let data;
    try {
      data = await A.adminApi("/api/admin/grievances?" + p.toString());
    } catch (e) {
      A.clear(listBox);
      listBox.appendChild(errorCard(e, () => loadGrievanceList(listBox, detailBox)));
      return;
    }
    g.rows = data.grievances || [];
    A.clear(listBox);
    if (!g.rows.length) {
      listBox.appendChild(empty(t("புகார்கள் இல்லை.", "No grievances.")));
      A.clear(detailBox);
      return;
    }
    const trs = g.rows.map((row) => {
      const tr = el("tr", { class: "clickable" + (g.selectedId === row.id ? " selected" : "") },
        td(el("span", { class: "ref" }, row.reference)),
        td(M.fmtDateTime(row.created_at)),
        td(row.name + " · " + row.phone),
        td(M.grievanceCategory(row.category)),
        td(A.grievanceBadge(row.status)),
        td(el("span", { class: "muted small" }, row.message.length > 70 ? row.message.slice(0, 70) + "…" : row.message))
      );
      tr.addEventListener("click", () => {
        g.selectedId = row.id;
        loadGrievanceList(listBox, detailBox);
      });
      return tr;
    });
    listBox.appendChild(table([
      t("புகார் எண்", "Reference"), t("தேதி", "Date"), t("பெயர் / கைபேசி", "Name / mobile"),
      t("வகை", "Type"), t("நிலை", "Status"), t("சுருக்கம்", "Summary"),
    ], trs));
    if (g.selectedId) openGrievance(g.selectedId, detailBox, listBox);
  }

  function openGrievance(id, detailBox, listBox) {
    const row = state.grievances.rows.find((x) => x.id === id);
    A.clear(detailBox);
    if (!row) return;
    const msg = el("p", { class: "form-msg", role: "alert" });
    const stSel = el("select", { id: "grNewStatus" }, Object.keys(M.GRIEVANCE_STATUS).map((k) =>
      el("option", { value: k, selected: row.status === k }, M.grievanceStatus(k))));
    const note = el("textarea", { id: "grAdminNote", maxlength: "2000", rows: "3", placeholder: t("உள் குறிப்பு (வாடிக்கையாளருக்குக் காட்டப்படாது)", "Internal note (not shown to the customer)") });
    note.value = row.admin_note || "";
    const save = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("சேமி", "Save"));
    const close = el("button", { type: "button", class: "btn btn-outline btn-sm", onclick: () => {
      state.grievances.selectedId = null;
      A.clear(detailBox);
      loadGrievanceList(listBox, detailBox);
    } }, t("✕ மூடு", "✕ Close"));
    const form = el("form", { class: "action-row", novalidate: true },
      field(t("நிலை", "Status"), stSel), field(t("நிர்வாகக் குறிப்பு", "Admin note"), note, "wide"), save);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      A.msgBox(msg, "", "");
      A.setLoading(save, true, t("சேமிக்கிறது…", "Saving…"));
      try {
        await A.adminApi(`/api/admin/grievances/${encodeURIComponent(row.id)}`, { method: "PATCH", body: { status: stSel.value, admin_note: note.value.trim() } });
        await loadGrievanceList(listBox, detailBox);
        toast(detailBox, t("✅ புகார் புதுப்பிக்கப்பட்டது.", "✅ Grievance updated."));
      } catch (err) {
        A.msgBox(msg, "err", M.errText(err.code));
        A.setLoading(save, false);
      }
    });
    const kv = (label, value, pre) => el("div", { class: "kv" }, el("span", null, label), el("b", { class: pre ? "pre" : "" }, value || "—"));
    detailBox.appendChild(el("div", { class: "admin-card detail-card" },
      el("div", { class: "admin-section-head" },
        el("div", null,
          el("h3", { style: "margin-bottom:4px" }, t("புகார் விவரம்", "Grievance details"), " · ", el("span", { class: "ref" }, row.reference)),
          A.grievanceBadge(row.status)
        ),
        close
      ),
      el("div", { class: "detail-grid" },
        kv(t("பெயர்", "Name"), row.name),
        kv(t("கைபேசி", "Mobile"), row.phone),
        kv(t("வகை", "Type"), M.grievanceCategory(row.category)),
        kv(t("பதிவு செய்த நேரம்", "Created"), M.fmtDateTime(row.created_at)),
        kv(t("தீர்க்கப்பட்ட நேரம்", "Resolved at"), row.resolved_at ? M.fmtDateTime(row.resolved_at) : "—"),
        kv(t("முன்பதிவு இணைப்பு", "Booking link"), row.booking_id ? t("உள்ளது", "Linked") : t("இல்லை", "None"))
      ),
      el("div", { class: "kv", style: "margin-bottom:10px" }, el("span", null, t("புகார் விவரம்", "Message")), el("b", { class: "pre" }, row.message)),
      msg,
      el("div", { class: "action-box" }, el("h4", null, t("நிலை மற்றும் குறிப்பு", "Status and note")), form)
    ));
  }

  /* ============================================================
     Customers
     ============================================================ */
  function renderCustomersTab() {
    const c = state.customers;
    const qInput = el("input", { type: "search", id: "cuQ", value: c.q, placeholder: t("பெயர் / கைபேசி", "Name / phone") });
    const btn = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("தேடு", "Search"));
    const form = el("form", { class: "filters-row", novalidate: true }, field(t("தேடு", "Search"), qInput, "wide"), btn);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      c.q = qInput.value.trim();
      c.offset = 0;
      renderCustomersTab();
    });
    const listBox = el("div", null);
    A.clear(view);
    view.appendChild(sectionHead(t("வாடிக்கையாளர்கள்", "Customers"), t("பெயர் மற்றும் கைபேசி எண் மட்டுமே சேமிக்கப்படும். ஆதார் விவரம் இல்லை.", "Only name and mobile number are stored. No Aadhaar details.")));
    view.appendChild(el("div", { class: "admin-card" }, form));
    view.appendChild(el("div", { class: "admin-card" }, listBox));
    loadCustomers(listBox);
  }

  async function loadCustomers(listBox) {
    const c = state.customers;
    loading(listBox);
    const p = new URLSearchParams({ limit: String(c.limit), offset: String(c.offset) });
    if (c.q) p.set("q", c.q);
    let data;
    try {
      data = await A.adminApi("/api/admin/customers?" + p.toString());
    } catch (e) {
      A.clear(listBox);
      listBox.appendChild(errorCard(e, () => loadCustomers(listBox)));
      return;
    }
    A.clear(listBox);
    const rows = data.customers || [];
    if (!rows.length) {
      listBox.appendChild(empty(t("வாடிக்கையாளர்கள் இல்லை.", "No customers.")));
      return;
    }
    listBox.appendChild(table([
      t("பெயர்", "Name"), t("கைபேசி", "Mobile"), t("மின்னஞ்சல்", "Email"),
      t("முன்பதிவுகள்", "Bookings"), t("சேர்ந்த தேதி", "Added on"),
    ], rows.map((cu) => el("tr", null,
      td(cu.full_name),
      td(cu.phone),
      td(cu.email || "—"),
      td(String(Array.isArray(cu.bookings) && cu.bookings[0] ? cu.bookings[0].count : 0)),
      td(M.fmtDateTime(cu.created_at))
    ))));
    listBox.appendChild(pager(data.total || 0, c.offset, c.limit, (off) => {
      c.offset = off;
      loadCustomers(listBox);
    }));
  }

  /* ============================================================
     Services
     ============================================================ */
  function renderServicesTab() {
    A.clear(view);
    view.appendChild(sectionHead(t("சேவைகள்", "Services"), t("சேவை விவரங்கள், அரசுக் கட்டணம், அலுவலகக் கட்டணம் (தனிப்பட்டது), வரிசை மற்றும் செயலில் உள்ள நிலை.", "Service details, government fee, private office fee, order and active state.")));
    const listBox = el("div", null);
    const editBox = el("div", null);
    view.appendChild(editBox);
    view.appendChild(el("div", { class: "admin-card" }, listBox));
    loadServices(listBox, editBox);
  }

  async function loadServices(listBox, editBox) {
    loading(listBox);
    let data;
    try {
      data = await A.adminApi("/api/admin/services");
    } catch (e) {
      A.clear(listBox);
      listBox.appendChild(errorCard(e, () => loadServices(listBox, editBox)));
      return;
    }
    state.services.rows = data.services || [];
    A.clear(listBox);
    const trs = state.services.rows.map((s) => {
      const tr = el("tr", null,
        td(el("span", { class: "ref" }, s.code)),
        td(el("div", null, s.name_ta, el("br"), el("span", { class: "muted small" }, s.name_en))),
        td(M.serviceCategory(s.category)),
        td(String(s.private_fee ?? 0)),
        td(s.is_active ? el("span", { class: "badge badge-confirmed" }, t("செயலில்", "Active")) : el("span", { class: "badge badge-cancelled" }, t("முடக்கப்பட்டது", "Inactive"))),
        td(String(s.sort_order)),
        td(el("button", { type: "button", class: "btn btn-outline btn-sm", onclick: () => openServiceEdit(s.id, editBox, listBox) }, t("திருத்து", "Edit")))
      );
      return tr;
    });
    listBox.appendChild(table([
      t("குறியீடு", "Code"), t("பெயர்", "Name"), t("வகை", "Category"),
      t("அலுவலகக் கட்டணம் (₹)", "Office fee (₹)"), t("நிலை", "Status"), t("வரிசை", "Order"), t("", ""),
    ], trs));
    if (state.services.editId) openServiceEdit(state.services.editId, editBox, listBox);
  }

  function openServiceEdit(id, editBox, listBox) {
    const s = state.services.rows.find((x) => x.id === id);
    A.clear(editBox);
    if (!s) return;
    state.services.editId = id;
    const inp = (key, val, type) => el(type === "textarea" ? "textarea" : "input", {
      type: type === "textarea" ? undefined : (type || "text"),
      id: "svc_" + key,
      maxlength: key.startsWith("description") ? "2000" : key.startsWith("government_fee") ? "300" : key.startsWith("processing") ? "400" : "200",
    });
    const fields = {
      name_ta: inp("name_ta", s.name_ta), name_en: inp("name_en", s.name_en),
      description_ta: inp("description_ta", s.description_ta, "textarea"), description_en: inp("description_en", s.description_en, "textarea"),
      government_fee_ta: inp("government_fee_ta", s.government_fee_ta), government_fee_en: inp("government_fee_en", s.government_fee_en),
      processing_ta: inp("processing_ta", s.processing_ta), processing_en: inp("processing_en", s.processing_en),
    };
    for (const [k, node] of Object.entries(fields)) node.value = s[k] || "";
    const privateFee = el("input", { type: "number", id: "svc_private_fee", min: "0", step: "1", value: String(s.private_fee ?? 0) });
    const sortOrder = el("input", { type: "number", id: "svc_sort_order", min: "0", step: "1", value: String(s.sort_order ?? 0) });
    const active = el("input", { type: "checkbox", id: "svc_is_active" });
    active.checked = !!s.is_active;
    const msg = el("p", { class: "form-msg", role: "alert" });
    const save = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("சேமி", "Save"));
    const cancel = el("button", { type: "button", class: "btn btn-outline btn-sm", onclick: () => {
      state.services.editId = null;
      A.clear(editBox);
    } }, t("✕ ரத்து", "✕ Cancel"));
    const lbl = (ta, en) => t(ta, en);

    const form = el("form", { novalidate: true },
      el("div", { class: "edit-grid" },
        el("div", null, el("label", { for: "svc_name_ta" }, lbl("பெயர் (தமிழ்) *", "Name (Tamil) *")), fields.name_ta),
        el("div", null, el("label", { for: "svc_name_en" }, lbl("பெயர் (ஆங்கிலம்) *", "Name (English) *")), fields.name_en),
        el("div", null, el("label", { for: "svc_description_ta" }, lbl("விளக்கம் (தமிழ்)", "Description (Tamil)")), fields.description_ta),
        el("div", null, el("label", { for: "svc_description_en" }, lbl("விளக்கம் (ஆங்கிலம்)", "Description (English)")), fields.description_en),
        el("div", null, el("label", { for: "svc_government_fee_ta" }, lbl("அரசுக் கட்டணம் (தமிழ்)", "Government fee (Tamil)")), fields.government_fee_ta),
        el("div", null, el("label", { for: "svc_government_fee_en" }, lbl("அரசுக் கட்டணம் (ஆங்கிலம்)", "Government fee (English)")), fields.government_fee_en),
        el("div", null, el("label", { for: "svc_processing_ta" }, lbl("கால அளவு (தமிழ்)", "Processing time (Tamil)")), fields.processing_ta),
        el("div", null, el("label", { for: "svc_processing_en" }, lbl("கால அளவு (ஆங்கிலம்)", "Processing time (English)")), fields.processing_en),
        el("div", null, el("label", { for: "svc_private_fee" }, lbl("அலுவலகக் கட்டணம் ₹ (பொதுவில் காட்டப்படாது)", "Office fee ₹ (not shown publicly)")), privateFee),
        el("div", null, el("label", { for: "svc_sort_order" }, lbl("வரிசை எண்", "Sort order")), sortOrder),
        el("div", { class: "check-line" }, active, el("label", { for: "svc_is_active", style: "margin:0" }, lbl("செயலில் உள்ளது", "Active")))
      ),
      el("div", { class: "action-row", style: "margin-top:12px" }, save, cancel),
      msg
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      A.msgBox(msg, "", "");
      if (fields.name_ta.value.trim().length < 2 || fields.name_en.value.trim().length < 2) return A.msgBox(msg, "err", M.errText("CLIENT_NAME"));
      const feeNum = Number(privateFee.value);
      const ordNum = Number(sortOrder.value);
      if (!Number.isFinite(feeNum) || feeNum < 0) return A.msgBox(msg, "err", M.errText("CLIENT_NUMBER"));
      if (!Number.isInteger(ordNum) || ordNum < 0) return A.msgBox(msg, "err", M.errText("CLIENT_NUMBER"));
      const body = {
        name_ta: fields.name_ta.value.trim(), name_en: fields.name_en.value.trim(),
        description_ta: fields.description_ta.value.trim(), description_en: fields.description_en.value.trim(),
        government_fee_ta: fields.government_fee_ta.value.trim(), government_fee_en: fields.government_fee_en.value.trim(),
        processing_ta: fields.processing_ta.value.trim(), processing_en: fields.processing_en.value.trim(),
        private_fee: feeNum, sort_order: ordNum, is_active: active.checked,
      };
      A.setLoading(save, true, t("சேமிக்கிறது…", "Saving…"));
      try {
        await A.adminApi("/api/admin/services/" + encodeURIComponent(s.id), { method: "PATCH", body });
        state.services.editId = null;
        await loadServices(listBox, editBox);
        toast(listBox, t("✅ சேவை புதுப்பிக்கப்பட்டது.", "✅ Service updated."));
      } catch (err) {
        A.msgBox(msg, "err", M.errText(err.code));
        A.setLoading(save, false);
      }
    });

    editBox.appendChild(el("div", { class: "admin-card detail-card" },
      el("h3", null, t("சேவையைத் திருத்து", "Edit service"), " · ", el("span", { class: "ref" }, s.code)),
      form
    ));
  }

  /* ============================================================
     Settings (owner writes, staff read-only)
     ============================================================ */
  const WEEKDAYS = [
    ["ஞாயிறு", "Sunday"], ["திங்கள்", "Monday"], ["செவ்வாய்", "Tuesday"], ["புதன்", "Wednesday"],
    ["வியாழன்", "Thursday"], ["வெள்ளி", "Friday"], ["சனி", "Saturday"],
  ];

  async function renderSettingsTab(seq = state.seq) {
    loading(view);
    let data;
    try {
      data = await A.adminApi("/api/admin/settings");
    } catch (e) {
      if (seq !== state.seq) return;
      A.clear(view);
      view.appendChild(errorCard(e, () => renderCurrent()));
      return;
    }
    if (seq !== state.seq) return;
    const s = data.settings || {};
    const isOwner = state.admin && state.admin.role === "owner";
    const msg = el("p", { class: "form-msg", role: "alert" });
    A.clear(view);
    view.appendChild(sectionHead(t("அமைப்புகள்", "Settings"), t("அலுவலகத் தகவல், முன்பதிவு வரம்புகள், வேலை நேரம் மற்றும் விடுமுறைகள்.", "Office details, booking limits, working hours and holidays.")));

    if (!isOwner) {
      view.appendChild(el("div", { class: "role-note" }, t("🔒 நீங்கள் ஊழியர் (staff). இந்த அமைப்புகளைப் பார்க்க மட்டுமே முடியும். மாற்ற உரிமையாளர் (owner) அனுமதி தேவை.", "🔒 You are staff. You can only view these settings. Only the owner can change them.")));
    }

    const vals = {
      office_name_ta: s.office_name_ta || "", office_name_en: s.office_name_en || "",
      address_ta: s.address_ta || "", address_en: s.address_en || "",
      phone: s.phone || "", email: s.email || "",
      slot_capacity: s.slot_capacity ?? "", booking_notice_days: s.booking_notice_days ?? "",
      max_days_ahead: s.max_days_ahead ?? "",
    };
    const inputs = {};
    const addInput = (key, type, labelTa, labelEn, full) => {
      const node = el(type === "textarea" ? "textarea" : "input", { type: type === "textarea" ? undefined : type, id: "set_" + key, disabled: !isOwner || undefined });
      node.value = String(vals[key]);
      inputs[key] = node;
      return el("div", { class: full ? "full" : "" }, el("label", { for: "set_" + key }, t(labelTa, labelEn)), node);
    };
    const save = el("button", { type: "submit", class: "btn btn-primary btn-sm", disabled: !isOwner || undefined }, t("அமைப்புகளைச் சேமி", "Save settings"));
    const form = el("form", { novalidate: true },
      el("div", { class: "edit-grid" },
        addInput("office_name_ta", "text", "அலுவலகப் பெயர் (தமிழ்)", "Office name (Tamil)"),
        addInput("office_name_en", "text", "அலுவலகப் பெயர் (ஆங்கிலம்)", "Office name (English)"),
        addInput("address_ta", "textarea", "முகவரி (தமிழ்)", "Address (Tamil)", true),
        addInput("address_en", "textarea", "முகவரி (ஆங்கிலம்)", "Address (English)", true),
        addInput("phone", "text", "தொலைபேசி", "Phone"),
        addInput("email", "email", "மின்னஞ்சல் (விருப்பம்)", "Email (optional)"),
        addInput("slot_capacity", "number", "ஒரு நேரத்திற்கு இடங்கள்", "Places per slot"),
        addInput("booking_notice_days", "number", "முன்பதிவு எச்சரிக்கை நாட்கள்", "Booking notice days"),
        addInput("max_days_ahead", "number", "எத்தனை நாட்கள் முன்பதிவு", "Days ahead for booking")
      ),
      el("div", { class: "action-row", style: "margin-top:12px" }, save),
      msg
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!isOwner) return;
      A.msgBox(msg, "", "");
      const ints = { slot_capacity: [1, 50], booking_notice_days: [0, 60], max_days_ahead: [1, 365] };
      const body = {};
      for (const k of ["office_name_ta", "office_name_en", "address_ta", "address_en", "phone", "email"]) body[k] = inputs[k].value.trim();
      for (const [k, [min, max]] of Object.entries(ints)) {
        const n = Number(inputs[k].value);
        if (!Number.isInteger(n) || n < min || n > max) return A.msgBox(msg, "err", M.errText("CLIENT_NUMBER"));
        body[k] = n;
      }
      if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) return A.msgBox(msg, "err", M.errText("CLIENT_EMAIL"));
      A.setLoading(save, true, t("சேமிக்கிறது…", "Saving…"));
      try {
        await A.adminApi("/api/admin/settings", { method: "PATCH", body });
        await renderSettingsTab(seq);
        toast(view, t("✅ அமைப்புகள் சேமிக்கப்பட்டன.", "✅ Settings saved."));
      } catch (err) {
        A.msgBox(msg, "err", M.errText(err.code));
        A.setLoading(save, false);
      }
    });
    view.appendChild(el("div", { class: "admin-card" }, el("h3", null, t("அலுவலகத் தகவல் மற்றும் முன்பதிவு வரம்புகள்", "Office details and booking limits")), form));

    const hoursRows = (data.hours || []).map((h) => {
      const wd = WEEKDAYS[h.weekday] || ["", ""];
      return el("tr", null,
        td(t(wd[0], wd[1])),
        td(h.is_open ? t("திறந்துள்ளது", "Open") : t("மூடப்பட்டுள்ளது", "Closed")),
        td(h.is_open ? `${h.opens_at} – ${h.closes_at}` : "—")
      );
    });
    view.appendChild(el("div", { class: "admin-card" },
      el("h3", null, t("வேலை நேரம்", "Working hours")),
      table([t("நாள்", "Day"), t("நிலை", "Status"), t("நேரம்", "Time")], hoursRows),
      el("p", { class: "small muted", style: "margin-top:8px" }, t("வேலை நேரத்தை இங்கே மாற்ற முடியாது (வரும் புதுப்பிப்பில்).", "Working hours cannot be changed here yet (future update)."))
    ));

    const holRows = (data.holidays || []).map((h) => el("tr", null, td(M.fmtDate(h.holiday_date)), td(h.reason || "—")));
    view.appendChild(el("div", { class: "admin-card" },
      el("h3", null, t("விடுமுறை நாட்கள்", "Holidays")),
      holRows.length ? table([t("தேதி", "Date"), t("காரணம்", "Reason")], holRows) : empty(t("விடுமுறைகள் பட்டியலிடப்படவில்லை.", "No holidays listed."))
    ));
  }

  /* ============================================================
     Audit log
     ============================================================ */
  function renderAuditTab() {
    A.clear(view);
    view.appendChild(sectionHead(t("தணிக்கை பதிவு", "Audit log"), t("முன்பதிவு, டோக்கன் மற்றும் நிர்வாகச் செயல்களின் பதிவு.", "Record of booking, token and admin actions.")));
    const listBox = el("div", null);
    view.appendChild(el("div", { class: "admin-card" }, listBox));
    loadAudit(listBox);
  }

  async function loadAudit(listBox) {
    const a = state.audit;
    loading(listBox);
    const p = new URLSearchParams({ limit: String(a.limit), offset: String(a.offset) });
    let data;
    try {
      data = await A.adminApi("/api/admin/audit?" + p.toString());
    } catch (e) {
      A.clear(listBox);
      listBox.appendChild(errorCard(e, () => loadAudit(listBox)));
      return;
    }
    A.clear(listBox);
    const logs = data.logs || [];
    if (!logs.length) {
      listBox.appendChild(empty(t("பதிவுகள் இல்லை.", "No log entries.")));
      return;
    }
    const rows = logs.map((l) => el("tr", null,
      td(M.fmtDateTime(l.created_at)),
      td(l.actor && l.actor.full_name ? l.actor.full_name : l.actor_kind),
      td(l.action),
      td(l.entity + (l.entity_id ? " · " + l.entity_id : "")),
      td(el("span", { class: "mono" }, l.details && Object.keys(l.details).length ? JSON.stringify(l.details) : "—"))
    ));
    listBox.appendChild(table([t("நேரம்", "Time"), t("செய்தவர்", "Actor"), t("செயல்", "Action"), t("பொருள்", "Entity"), t("விவரம்", "Details")], rows));
    listBox.appendChild(pager(data.total || 0, a.offset, a.limit, (off) => {
      a.offset = off;
      loadAudit(listBox);
    }));
  }

  /* ============================================================
     Reports
     ============================================================ */
  function renderReportsTab() {
    const r = state.reports;
    const fromInput = el("input", { type: "date", id: "rpFrom", value: r.from });
    const toInput = el("input", { type: "date", id: "rpTo", value: r.to });
    const csvBtn = el("button", { type: "submit", class: "btn btn-primary btn-sm" }, t("⬇ CSV பதிவிறக்கு (Excel)", "⬇ Download CSV (Excel)"));
    const printBtn = el("button", { type: "button", class: "btn btn-outline btn-sm" }, t("🖨️ அச்சிடு / PDF ஆகச் சேமி", "🖨️ Print / Save as PDF"));
    const msg = el("p", { class: "form-msg", role: "alert" });
    const form = el("form", { class: "filters-row", novalidate: true },
      field(t("தொடக்க தேதி (விருப்பம்)", "From date (optional)"), fromInput),
      field(t("முடிவு தேதி (விருப்பம்)", "To date (optional)"), toInput),
      csvBtn, printBtn
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      A.msgBox(msg, "", "");
      if (fromInput.value && toInput.value && fromInput.value > toInput.value) return A.msgBox(msg, "err", M.errText("INVALID_DATE_RANGE"));
      r.from = fromInput.value; r.to = toInput.value;
      A.setLoading(csvBtn, true, t("தயாராகிறது…", "Preparing…"));
      try {
        const p = new URLSearchParams();
        if (r.from) p.set("from", r.from);
        if (r.to) p.set("to", r.to);
        const q = p.toString();
        const res = await A.adminApi("/api/admin/reports/bookings.csv" + (q ? "?" + q : ""), { raw: true });
        const blob = await res.blob();
        const cd = res.headers.get("content-disposition") || "";
        const m = /filename="([^"]+)"/.exec(cd);
        const name = m ? m[1] : `bookings-${r.from || "all"}-to-${r.to || "all"}.csv`;
        const url = URL.createObjectURL(blob);
        const a = el("a", { href: url, download: name });
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        A.msgBox(msg, "ok", t(`✅ CSV தயார்: ${name}`, `✅ CSV ready: ${name}`));
      } catch (err) {
        A.msgBox(msg, "err", M.errText(err.code));
      }
      A.setLoading(csvBtn, false);
    });
    printBtn.addEventListener("click", () => window.print());

    A.clear(view);
    view.appendChild(sectionHead(t("அறிக்கைகள்", "Reports"), t("தேதி வரம்பைத் தேர்ந்தெடுத்து முன்பதிவுகளை CSV ஆக பதிவிறக்கவும் அல்லது PDF ஆக அச்சிடவும்.", "Pick a date range and download bookings as CSV or print as PDF.")));
    view.appendChild(el("div", { class: "admin-card no-print" },
      form,
      msg,
      el("p", { class: "small muted", style: "margin-top:8px" }, t("தேதியை காலியாக விட்டால் அனைத்து முன்பதிவுகளும் வரும். CSV கோப்பு Excel-ல் திறக்கும்.", "Leave the dates empty to include all bookings. The CSV opens in Excel."))
    ));
    view.appendChild(el("div", { class: "admin-card" },
      el("h3", null, t("அச்சு / PDF வழிகாட்டி", "Print / PDF guide")),
      el("p", { class: "small" }, t("தேதி வரம்பை உள்ளிட்டு, மேலே உள்ள அச்சிடு பொத்தானை அழுத்தி, 'Save as PDF' தேர்ந்தெடுக்கவும். அச்சு பக்கத்தில் இந்தப் பகுதியும் தற்போதைய தாவலும் மட்டும் வரும்.", "Enter the date range, press the print button above, then choose 'Save as PDF'. The printed page hides the menu and buttons."))
    ));
  }

  /* ---------------- boot ---------------- */
  function updateWho() {
    if (!state.admin) return;
    whoName.textContent = state.admin.full_name;
    whoRole.textContent = state.admin.role === "owner" ? t("உரிமையாளர்", "Owner") : t("ஊழியர்", "Staff");
    whoRole.className = "admin-role";
    document.title = t("நிர்வாக டாஷ்போர்டு | மாணிக்கம் பத்திர எழுத்தகம்", "Admin dashboard | Maanikkam Pathira Ezhuthagam");
  }

  window.ADMIN_RENDER = () => {
    if (state.admin) {
      A.applyStatic();
      updateWho();
      renderCurrent();
    }
  };

  logoutBtn.addEventListener("click", async () => {
    logoutBtn.disabled = true;
    try { await M.api("/api/admin/logout", { method: "POST" }); } catch {}
    location.replace("admin.html");
  });

  async function boot() {
    A.initLang();
    try {
      const me = await A.adminApi("/api/admin/me");
      state.admin = me.admin;
    } catch {
      location.replace("admin.html");
      return;
    }
    updateWho();
    renderCurrent();
  }

  boot();
})();
