/* ============================================================
   Shared API helper for public and admin pages.
   Talks only to the same-origin Worker /api routes.
   ============================================================ */

(function () {
  const ERRORS = {
    INVALID_NAME: ["சரியான பெயரை உள்ளிடவும் (குறைந்தது 3 எழுத்துகள்).", "Enter a valid name (at least 3 characters)."],
    INVALID_PHONE: ["சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.", "Enter a valid 10-digit mobile number."],
    INVALID_DATE: ["சரியான தேதியைத் தேர்ந்தெடுக்கவும்.", "Select a valid date."],
    INVALID_SLOT: ["சரியான நேரத்தைத் தேர்ந்தெடுக்கவும்.", "Select a valid time slot."],
    INVALID_FIELD: ["உள்ளிட்ட தகவலைச் சரிபார்க்கவும்.", "Check the information you entered."],
    INVALID_INPUT: ["உள்ளிட்ட தகவலைச் சரிபார்க்கவும்.", "Check the information you entered."],
    INVALID_CATEGORY: ["புகார் வகையைத் தேர்ந்தெடுக்கவும்.", "Select a grievance type."],
    INVALID_MESSAGE: ["புகார் விவரத்தை 10 முதல் 2000 எழுத்துகளுக்குள் எழுதவும்.", "Write the grievance in 10 to 2000 characters."],
    INVALID_STATUS: ["சரியான நிலையைத் தேர்ந்தெடுக்கவும்.", "Select a valid status."],
    NOTE_TOO_LONG: ["குறிப்பு மிகவும் நீளமாக உள்ளது (அதிகபட்சம் 1000 எழுத்துகள்).", "The note is too long (maximum 1000 characters)."],
    DATE_TOO_SOON: ["இந்தத் தேதிக்கு இன்னும் முன்பதிவு தொடங்கவில்லை. பிறகு தேதியைத் தேர்ந்தெடுக்கவும்.", "Booking has not opened for this date yet. Pick a later date."],
    DATE_TOO_FAR: ["இந்தத் தேதி முன்பதிவுக்கு எல்லைக்கு அப்பால் உள்ளது.", "This date is outside the booking window."],
    OFFICE_CLOSED: ["அந்த நாளில் அலுவலகம் மூடப்பட்டுள்ளது. வேறு தேதியைத் தேர்ந்தெடுக்கவும்.", "The office is closed on that day. Pick another date."],
    OFFICE_HOLIDAY: ["அந்த நாள் அலுவலக விடுமுறை. வேறு தேதியைத் தேர்ந்தெடுக்கவும்.", "That day is an office holiday. Pick another date."],
    SLOT_FULL: ["இந்த நேரம் நிரம்பிவிட்டது. வேறு நேரத்தைத் தேர்ந்தெடுக்கவும்.", "This time slot is full. Choose another time."],
    SLOT_OUTSIDE_HOURS: ["இந்த நேரம் அலுவலக நேரத்திற்கு வெளியே உள்ளது.", "This time is outside office hours."],
    DUPLICATE_BOOKING: ["இந்தச் சேவைக்கு ஏற்கனவே முன்பதிவு உள்ளது.", "A booking already exists for this service and slot."],
    SERVICE_UNAVAILABLE: ["இந்தச் சேவை இப்போது கிடைக்கவில்லை. வேறு சேவையைத் தேர்ந்தெடுக்கவும்.", "This service is not available now. Choose another service."],
    RATE_LIMITED: ["சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.", "Too many attempts. Please try again after some time."],
    NOT_FOUND: ["விவரங்கள் பொருந்தவில்லை. சரியாக உள்ளிட்டீர்களா எனப் பார்க்கவும்.", "The details do not match. Check them and try again."],
    INVALID_CREDENTIALS: ["மின்னஞ்சல் அல்லது கடவுச்சொல் தவறு.", "Wrong email or password."],
    NOT_ADMIN: ["இந்தக் கணக்குக்கு நிர்வாக அனுமதி இல்லை.", "This account does not have admin access."],
    NOT_SIGNED_IN: ["முதலில் உள்நுழையவும்.", "Please sign in first."],
    SESSION_EXPIRED: ["உங்கள் அமர்வு முடிந்தது. மீண்டும் உள்நுழையவும்.", "Your session has ended. Please sign in again."],
    OWNER_ONLY: ["இதை மாற்ற உரிமையாளர் அனுமதி தேவை.", "Only the owner can change this."],
    BAD_ORIGIN: ["இந்தக் கோரிக்கை ஏற்கப்படவில்லை.", "This request was refused."],
    NO_FIELDS: ["மாற்ற எந்தத் தகவலும் இல்லை.", "There is nothing to save."],
    BOOKING_NOT_FOUND: ["முன்பதிவு கிடைக்கவில்லை.", "Booking not found."],
    GRIEVANCE_NOT_FOUND: ["புகார் கிடைக்கவில்லை.", "Grievance not found."],
    SERVICE_NOT_FOUND: ["சேவை கிடைக்கவில்லை.", "Service not found."],
    SETTINGS_NOT_FOUND: ["அமைப்புகள் கிடைக்கவில்லை.", "Settings not found."],
    INVALID_DATE_RANGE: ["தொடக்க தேதி முடிவு தேதிக்கு முன் இருக்க வேண்டும்.", "The start date must be before the end date."],
    BODY_TOO_LARGE: ["அனுப்பிய தகவல் மிகப் பெரியது.", "The data sent is too large."],
    UNSUPPORTED_MEDIA_TYPE: ["தவறான தகவல் வடிவம்.", "Unsupported data format."],
    INVALID_JSON: ["தவறான தகவல் வடிவம்.", "Invalid data format."],
    SERVER_NOT_CONFIGURED: ["சேவை இன்னும் அமைக்கப்படவில்லை.", "The service is not set up yet."],
    SERVER_ERROR: ["சேவையில் தற்காலிகப் பிழை. சிறிது நேரம் கழித்து முயற்சிக்கவும்.", "Temporary service error. Please try again later."],
    NETWORK: ["இணைய இணைப்பைச் சரிபார்க்கவும். மீண்டும் முயற்சிக்கவும்.", "Check your internet connection and try again."],
    METHOD_NOT_ALLOWED: ["இந்தச் செயல் ஆதரிக்கப்படவில்லை.", "This action is not supported."],
    INVALID_QUERY: ["தேடல் சொல் மிகவும் நீளமாக உள்ளது.", "The search text is too long."],

    /* client-side checks that reuse the same message path */
    CLIENT_NAME: ["சரியான பெயரை உள்ளிடவும்.", "Enter a valid name."],
    CLIENT_PHONE: ["சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.", "Enter a valid 10-digit mobile number."],
    CLIENT_SERVICE: ["சேவையைத் தேர்ந்தெடுக்கவும்.", "Select a service."],
    CLIENT_DATE: ["தேதியைத் தேர்ந்தெடுக்கவும்.", "Select a date."],
    CLIENT_SLOT: ["நேரத்தைத் தேர்ந்தெடுக்கவும்.", "Select a time."],
    CLIENT_CATEGORY: ["புகார் வகையைத் தேர்ந்தெடுக்கவும்.", "Select a grievance type."],
    CLIENT_MESSAGE: ["புகார் விவரத்தைக் குறைந்தது 10 எழுத்துகளில் எழுதவும்.", "Write at least 10 characters about the grievance."],
    CLIENT_REF: ["சரியான பதிவு எண்ணை உள்ளிடவும் (எ.கா: MPE-1A2B3C4D5E6F).", "Enter a valid booking reference (e.g. MPE-1A2B3C4D5E6F)."],
    CLIENT_LAST4: ["கைபேசி எண்ணின் கடைசி 4 இலக்கங்களை உள்ளிடவும்.", "Enter the last 4 digits of your mobile number."],
    CLIENT_EMAIL: ["சரியான மின்னஞ்சலை உள்ளிடவும்.", "Enter a valid email address."],
    CLIENT_PASSWORD: ["கடவுச்சொல்லை உள்ளிடவும்.", "Enter your password."],
    CLIENT_NUMBER: ["சரியான எண்ணை உள்ளிடவும்.", "Enter a valid number."],
    CLIENT_REQUIRED: ["கட்டாயத் தகவல்களை நிரப்பவும்.", "Fill in the required fields."],
  };

  function lang() {
    try { return localStorage.getItem("sro_lang") === "en" ? "en" : "ta"; } catch { return "ta"; }
  }
  function t(ta, en) { return lang() === "en" ? en : ta; }

  function errText(code) {
    const e = ERRORS[code];
    if (e) return t(e[0], e[1]);
    return t("ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.", "Something went wrong. Please try again.");
  }

  async function api(path, opts = {}) {
    const method = (opts.method || "GET").toUpperCase();
    const headers = { ...(opts.headers || {}) };
    let body;
    if (opts.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(opts.body);
    }
    let res;
    try {
      res = await fetch(path, { method, headers, body, credentials: "same-origin" });
    } catch {
      const e = new Error("NETWORK");
      e.code = "NETWORK";
      e.status = 0;
      throw e;
    }
    const ct = res.headers.get("content-type") || "";
    let data = null;
    if (ct.includes("application/json")) {
      try { data = await res.json(); } catch { data = null; }
    }
    if (opts.raw) {
      if (!res.ok) {
        const code = (data && data.error) || "SERVER_ERROR";
        const e = new Error(code);
        e.code = code;
        e.status = res.status;
        throw e;
      }
      return res;
    }
    if (!res.ok || !data || data.ok === false) {
      const code = (data && data.error) || "SERVER_ERROR";
      const e = new Error(code);
      e.code = code;
      e.status = res.status;
      e.data = data;
      throw e;
    }
    return data;
  }

  const BOOKING_STATUS = {
    received: ["பெறப்பட்டது", "Received"],
    pending_confirmation: ["உறுதிப்படுத்தல் நிலுவையில்", "Pending confirmation"],
    confirmed: ["உறுதிசெய்யப்பட்டது", "Confirmed"],
    in_progress: ["நடைபெறுகிறது", "In progress"],
    documents_preparation: ["ஆவணம் தயாரிப்பு", "Documents in preparation"],
    ready_for_collection: ["சேகரிக்கத் தயார்", "Ready for collection"],
    completed: ["நிறைவு", "Completed"],
    cancelled: ["ரத்து செய்யப்பட்டது", "Cancelled"],
  };
  const GRIEVANCE_STATUS = {
    open: ["திறந்துள்ளது", "Open"],
    under_review: ["பரிசீலனையில்", "Under review"],
    resolved: ["தீர்க்கப்பட்டது", "Resolved"],
    closed: ["மூடப்பட்டது", "Closed"],
    rejected: ["நிராகரிக்கப்பட்டது", "Rejected"],
  };
  const GRIEVANCE_CATEGORY = {
    delay: ["சேவையில் தாமதம்", "Delay in service"],
    document: ["ஆவணம் தொடர்பான பிரச்சினை", "Document related issue"],
    fee: ["கட்டணம் தொடர்பான புகார்", "Fee related complaint"],
    conduct: ["ஊழல் / நடத்தை புகார்", "Corruption / conduct complaint"],
    other: ["மற்றவை", "Others"],
  };
  const SERVICE_CATEGORY = {
    property: ["சொத்துப் பத்திரங்கள்", "Property deeds"],
    civil: ["குடிமைப் பதிவுகள்", "Civil registrations"],
    certificate: ["சான்றிதழ்கள்", "Certificates"],
  };

  function label(map, key, fallback = "") {
    const row = map[key];
    return row ? t(row[0], row[1]) : fallback || String(key || "");
  }

  function fmtDate(iso) {
    if (!iso) return "—";
    const d = new Date(String(iso).length <= 10 ? iso + "T00:00:00" : iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString(lang() === "en" ? "en-IN" : "ta-IN", { day: "2-digit", month: "short", year: "numeric" });
  }
  function fmtDateTime(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleString(lang() === "en" ? "en-IN" : "ta-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function istToday(offsetDays = 0) {
    return new Date(Date.now() + 5.5 * 3600 * 1000 + offsetDays * 86400 * 1000).toISOString().slice(0, 10);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    return false;
  }

  window.MPE = {
    api, t, lang, errText, label, fmtDate, fmtDateTime, istToday, copyText,
    BOOKING_STATUS, GRIEVANCE_STATUS, GRIEVANCE_CATEGORY, SERVICE_CATEGORY,
    bookingStatus: (k) => label(BOOKING_STATUS, k, k),
    grievanceStatus: (k) => label(GRIEVANCE_STATUS, k, k),
    grievanceCategory: (k) => label(GRIEVANCE_CATEGORY, k, k),
    serviceCategory: (k) => label(SERVICE_CATEGORY, k, k),
  };
})();
