// =============================================================================
// Maanikkam Pathira Ezhuthagam — Cloudflare Worker
//
// 1. Serves the static site from env.ASSETS and adds security headers.
// 2. Serves the /api backend on the same domain.
//
// Bindings needed by the Worker (set in the Cloudflare/Freebuff environment):
//   SUPABASE_URL       — Supabase project URL (public)
//   SUPABASE_ANON_KEY  — Supabase anon key (public, Row Level Security applies)
//   ASSETS             — static site binding (existing)
//
// No secret is in this file. The Supabase service key is NOT used here and
// must never be added to the Worker, the pages, or this repo.
//
// Public writes call PostgreSQL functions (RPC) with the anon key. They check
// everything on the database side. Admin reads/writes use the admin's own
// Supabase token (sent in an HttpOnly cookie) and Row Level Security decides.
// =============================================================================

const JSON_LIMIT = 16 * 1024;

const SECURITY_HEADERS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; " +
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

const BOOKING_STATUSES = [
  "received", "pending_confirmation", "confirmed", "in_progress",
  "documents_preparation", "ready_for_collection", "completed", "cancelled",
];
const GRIEVANCE_STATUSES = ["open", "under_review", "resolved", "closed", "rejected"];
const GRIEVANCE_CATEGORIES = ["delay", "document", "fee", "conduct", "other"];
const SERVICE_CATEGORIES = ["property", "civil", "certificate"];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REF_RE = /^MPE-[A-Fa-f0-9]{12}$/;

const BOOKING_SELECT =
  "id,reference,appointment_date,slot,status,customer_note,admin_note,created_at,updated_at," +
  "customer:customers(id,full_name,phone,email)," +
  "service:services(id,code,name_ta,name_en)," +
  "token:tokens(token_number)," +
  "appointments(scheduled_date,slot,status)";

class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

// ---------------------------------------------------------------------------
// Security headers and response helpers
// ---------------------------------------------------------------------------
function applySecurityHeaders(headers) {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v);
  return headers;
}

function json(ctx, data, status = 200, extra = {}) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  applySecurityHeaders(headers);
  for (const c of ctx.cookies) headers.append("Set-Cookie", c);
  for (const [k, v] of Object.entries(extra)) headers.set(k, v);
  return new Response(JSON.stringify(data), { status, headers });
}

function text(ctx, body, status, contentType, extra = {}) {
  const headers = new Headers({
    "Content-Type": contentType,
    "Cache-Control": "no-store",
  });
  applySecurityHeaders(headers);
  for (const c of ctx.cookies) headers.append("Set-Cookie", c);
  for (const [k, v] of Object.entries(extra)) headers.set(k, v);
  return new Response(body, { status, headers });
}

// ---------------------------------------------------------------------------
// Cookies (admin session lives in HttpOnly cookies, never in browser storage)
// ---------------------------------------------------------------------------
function getCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) {
      try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return null; }
    }
  }
  return null;
}

function cookieHeader(name, value, maxAge, secure) {
  return `${name}=${encodeURIComponent(value)}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

function makeCtx(request) {
  const ctx = {
    secure: new URL(request.url).protocol === "https:",
    cookies: [],
    token: getCookie(request, "mpe_at"),
    refreshToken: getCookie(request, "mpe_rt"),
    setSession(access, refresh, expiresIn) {
      const atMax = Math.max(60, (Number(expiresIn) || 3600) - 30);
      this.cookies.push(cookieHeader("mpe_at", access, atMax, this.secure));
      this.cookies.push(cookieHeader("mpe_rt", refresh, 7 * 24 * 3600, this.secure));
      this.token = access;
      this.refreshToken = refresh;
    },
    clearSession() {
      this.cookies.push(cookieHeader("mpe_at", "", 0, this.secure));
      this.cookies.push(cookieHeader("mpe_rt", "", 0, this.secure));
      this.token = null;
      this.refreshToken = null;
    },
  };
  return ctx;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function s(v) {
  return typeof v === "string" ? v.trim() : "";
}

function validDate(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function normalizePhone(v) {
  let digits = String(v ?? "").replace(/[^0-9]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : null;
}

function decodeJwt(token) {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    let b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    // atob exists in Workers and in Bun/Node 18+
    return JSON.parse(atob(b64));
  } catch {
    return null;
  }
}

function istDate(offsetDays = 0) {
  return new Date(Date.now() + 5.5 * 3600 * 1000 + offsetDays * 86400 * 1000).toISOString().slice(0, 10);
}

// Best-effort in-memory rate limit. It is per Worker isolate. The database
// remains the final guard (unique keys, capacity locks).
const buckets = new Map();
function rateLimit(key, max, windowMs) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + windowMs };
    buckets.set(key, b);
  }
  b.count += 1;
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  }
  return b.count <= max;
}

function clientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim() ||
    "unknown"
  );
}

function enforceLimit(request, name, max, windowMs) {
  if (!rateLimit(`${name}:${clientIp(request)}`, max, windowMs)) {
    throw new HttpError(429, "RATE_LIMITED");
  }
}

async function readJson(request) {
  const ct = (request.headers.get("content-type") || "").toLowerCase();
  if (!ct.startsWith("application/json")) throw new HttpError(415, "UNSUPPORTED_MEDIA_TYPE");
  const len = Number(request.headers.get("content-length") || "0");
  if (len > JSON_LIMIT) throw new HttpError(413, "BODY_TOO_LARGE");
  const raw = await request.text();
  if (raw.length > JSON_LIMIT) throw new HttpError(413, "BODY_TOO_LARGE");
  let data;
  try { data = JSON.parse(raw); } catch { throw new HttpError(400, "INVALID_JSON"); }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new HttpError(400, "INVALID_BODY");
  return data;
}

function requireField(body, field, min, max) {
  const v = s(body[field]);
  if (v.length < min || v.length > max) throw new HttpError(400, "INVALID_FIELD");
  return v;
}

function orderMismatch(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false; // non-browser clients (curl, tests) send no Origin
  try {
    return new URL(origin).host !== new URL(request.url).host;
  } catch {
    return true;
  }
}

// ---------------------------------------------------------------------------
// Supabase REST helpers (anon key only)
// ---------------------------------------------------------------------------
function supabaseBase(env) {
  const base = String(env.SUPABASE_URL || "").replace(/\/+$/, "");
  if (!base || !env.SUPABASE_ANON_KEY) return null;
  return base;
}

async function sb(env, path, { method = "GET", token, body, prefer, range } = {}) {
  const base = supabaseBase(env);
  if (!base) return { status: 0, ok: false, data: null };
  const headers = {
    apikey: env.SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token || env.SUPABASE_ANON_KEY}`,
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (prefer) headers["Prefer"] = prefer;
  if (range) headers["Range"] = range;
  try {
    const r = await fetch(`${base}/rest/v1/${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const raw = await r.text();
    let data = null;
    if (raw) {
      try { data = JSON.parse(raw); } catch { data = raw; }
    }
    return { status: r.status, ok: r.ok, data, contentRange: r.headers.get("content-range") };
  } catch {
    return { status: 0, ok: false, data: null };
  }
}

async function authCall(env, path, { method = "POST", body, token } = {}) {
  const base = supabaseBase(env);
  if (!base) return { status: 0, ok: false, data: null };
  const headers = { apikey: env.SUPABASE_ANON_KEY };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  try {
    const r = await fetch(`${base}/auth/v1/${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const raw = await r.text();
    let data = null;
    if (raw) {
      try { data = JSON.parse(raw); } catch { data = raw; }
    }
    return { status: r.status, ok: r.ok, data };
  } catch {
    return { status: 0, ok: false, data: null };
  }
}

// Admin request with the admin's own token. Tries one token refresh on 401.
async function adminReq(ctx, env, path, opts = {}) {
  if (!ctx.token) return { status: 401, ok: false, data: null };
  let r = await sb(env, path, { ...opts, token: ctx.token });
  if (r.status === 401 && ctx.refreshToken) {
    const t = await authCall(env, "token?grant_type=refresh_token", {
      body: { refresh_token: ctx.refreshToken },
    });
    if (t.ok && t.data && t.data.access_token) {
      ctx.setSession(t.data.access_token, t.data.refresh_token || ctx.refreshToken, t.data.expires_in || 3600);
      r = await sb(env, path, { ...opts, token: ctx.token });
    }
  }
  return r;
}

async function requireAdmin(ctx, env) {
  if (!ctx.token) throw new HttpError(401, "NOT_SIGNED_IN");
  const payload = decodeJwt(ctx.token);
  const uid = payload && payload.sub;
  if (!uid || !UUID_RE.test(uid)) throw new HttpError(401, "NOT_SIGNED_IN");
  const r = await adminReq(ctx, env, `admins?select=id,full_name,role,is_active&id=eq.${uid}&limit=1`);
  if (r.status === 401) {
    ctx.clearSession();
    throw new HttpError(401, "SESSION_EXPIRED");
  }
  if (!r.ok) throw new HttpError(502, "SERVER_ERROR");
  const admin = Array.isArray(r.data) ? r.data[0] : null;
  if (!admin || admin.is_active !== true) {
    ctx.clearSession();
    throw new HttpError(403, "NOT_ADMIN");
  }
  return { admin, uid };
}

function rpcErrorStatus(code) {
  switch (code) {
    case "NOT_AUTHORIZED": return 403;
    case "BOOKING_NOT_FOUND": return 404;
    case "NOT_FOUND": return 404;
    case "SLOT_FULL": return 409;
    case "DUPLICATE_BOOKING": return 409;
    case "BOOKING_CANCELLED": return 409;
    case "SERVICE_UNAVAILABLE": return 503;
    default: return 400;
  }
}

function finishRpc(ctx, r, okStatus = 200) {
  if (!r.ok || r.status === 0) {
    return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  }
  if (r.data && r.data.ok === true) {
    const status = typeof okStatus === "function" ? okStatus(r.data) : okStatus;
    return json(ctx, r.data, status);
  }
  const data = r.data && typeof r.data === "object" ? r.data : { ok: false, error: "SERVER_ERROR" };
  return json(ctx, data, rpcErrorStatus(data.error));
}

// ---------------------------------------------------------------------------
// Public API handlers (anon key only, validated in the database)
// ---------------------------------------------------------------------------
async function publicServices(ctx, env) {
  const r = await sb(
    env,
    "services?select=id,code,category,name_ta,name_en,description_ta,description_en," +
      "government_fee_ta,government_fee_en,processing_ta,processing_en," +
      "documents_ta,documents_en,is_active,sort_order&is_active=eq.true&order=sort_order.asc"
  );
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, { ok: true, services: r.data });
}

async function publicOffice(ctx, env) {
  const [settings, hours, holidays] = await Promise.all([
    sb(env, "office_settings?id=eq.1&select=id,office_name_ta,office_name_en,address_ta,address_en,phone,email,booking_notice_days,max_days_ahead,updated_at&limit=1"),
    sb(env, "office_hours?select=weekday,is_open,opens_at,closes_at&order=weekday.asc"),
    sb(env, "office_holidays?select=holiday_date,reason&order=holiday_date.asc"),
  ]);
  if (!settings.ok || !hours.ok || !holidays.ok) {
    return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  }
  return json(ctx, {
    ok: true,
    office: Array.isArray(settings.data) ? settings.data[0] || null : null,
    hours: hours.data || [],
    holidays: holidays.data || [],
  });
}

async function publicSlots(ctx, env, request) {
  enforceLimit(request, "slots", 120, 60 * 1000);
  const body = await readJson(request);
  const date = s(body.date);
  if (!validDate(date)) throw new HttpError(400, "INVALID_DATE");
  const r = await sb(env, "rpc/api_available_slots", { method: "POST", body: { p_date: date } });
  return finishRpc(ctx, r);
}

async function publicBookingCreate(ctx, env, request) {
  enforceLimit(request, "bookings", 20, 10 * 60 * 1000);
  const body = await readJson(request);
  const name = requireField(body, "name", 3, 120);
  const phone = normalizePhone(body.phone);
  if (!phone) throw new HttpError(400, "INVALID_PHONE");
  const serviceCode = s(body.service_code);
  if (!/^[a-z0-9_]{2,40}$/.test(serviceCode)) throw new HttpError(400, "INVALID_FIELD");
  const date = s(body.date);
  if (!validDate(date)) throw new HttpError(400, "INVALID_DATE");
  const slot = s(body.slot);
  if (slot.length < 3 || slot.length > 40) throw new HttpError(400, "INVALID_FIELD");
  const note = body.note === undefined || body.note === null ? null : s(body.note);
  if (note !== null && note.length > 1000) throw new HttpError(400, "NOTE_TOO_LONG");
  const idem = body.idempotency === undefined || body.idempotency === null ? null : s(body.idempotency);
  if (idem !== null && (idem.length < 8 || idem.length > 100)) throw new HttpError(400, "INVALID_FIELD");

  const r = await sb(env, "rpc/api_create_booking", {
    method: "POST",
    body: {
      p_name: name,
      p_phone: phone,
      p_service_code: serviceCode,
      p_date: date,
      p_slot: slot,
      p_note: note,
      p_idempotency: idem,
    },
  });
  return finishRpc(ctx, r, (data) => (data.duplicate ? 200 : 201));
}

async function publicTrack(ctx, env, request) {
  enforceLimit(request, "track", 30, 10 * 60 * 1000);
  const body = await readJson(request);
  const reference = s(body.reference).toUpperCase();
  if (!REF_RE.test(reference)) throw new HttpError(400, "INVALID_INPUT");
  const last4 = String(body.last4 ?? "").replace(/[^0-9]/g, "");
  if (last4.length !== 4) throw new HttpError(400, "INVALID_INPUT");
  const r = await sb(env, "rpc/api_track_booking", {
    method: "POST",
    body: { p_reference: reference, p_phone_last4: last4 },
  });
  return finishRpc(ctx, r);
}

async function publicGrievanceCreate(ctx, env, request) {
  enforceLimit(request, "grievances", 10, 10 * 60 * 1000);
  const body = await readJson(request);
  const name = requireField(body, "name", 3, 120);
  const phone = normalizePhone(body.phone);
  if (!phone) throw new HttpError(400, "INVALID_PHONE");
  const category = s(body.category);
  if (!GRIEVANCE_CATEGORIES.includes(category)) throw new HttpError(400, "INVALID_CATEGORY");
  const message = s(body.message);
  if (message.length < 10 || message.length > 2000) throw new HttpError(400, "INVALID_MESSAGE");
  const reference = body.reference === undefined || body.reference === null ? null : s(body.reference);
  if (reference !== null && reference.length > 30) throw new HttpError(400, "INVALID_FIELD");

  const r = await sb(env, "rpc/api_submit_grievance", {
    method: "POST",
    body: {
      p_name: name,
      p_phone: phone,
      p_category: category,
      p_message: message,
      p_reference: reference,
    },
  });
  return finishRpc(ctx, r, 201);
}

// ---------------------------------------------------------------------------
// Admin auth handlers
// ---------------------------------------------------------------------------
async function adminLogin(ctx, env, request) {
  if (orderMismatch(request)) throw new HttpError(403, "BAD_ORIGIN");
  enforceLimit(request, "login", 12, 10 * 60 * 1000);
  const body = await readJson(request);
  const email = s(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,20}$/.test(email) || password.length < 1 || password.length > 200) {
    throw new HttpError(400, "INVALID_INPUT");
  }

  const t = await authCall(env, "token?grant_type=password", { body: { email, password } });
  if (t.status === 429) throw new HttpError(429, "RATE_LIMITED");
  if (!t.ok || !t.data || !t.data.access_token) {
    return json(ctx, { ok: false, error: "INVALID_CREDENTIALS" }, 401);
  }
  const payload = decodeJwt(t.data.access_token);
  const uid = payload && payload.sub;
  if (!uid || !UUID_RE.test(uid)) {
    return json(ctx, { ok: false, error: "INVALID_CREDENTIALS" }, 401);
  }

  // Only an active row in public.admins may enter. No public sign-up exists.
  const a = await sb(env, `admins?select=id,full_name,role,is_active&id=eq.${uid}&limit=1`, {
    token: t.data.access_token,
  });
  if (!a.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const admin = Array.isArray(a.data) ? a.data[0] : null;
  if (!admin || admin.is_active !== true) {
    // End the Supabase session for this non-admin account (best effort).
    await authCall(env, "logout", { body: {}, token: t.data.access_token });
    return json(ctx, { ok: false, error: "NOT_ADMIN" }, 403);
  }

  ctx.setSession(t.data.access_token, t.data.refresh_token, t.data.expires_in);
  return json(ctx, {
    ok: true,
    admin: { id: admin.id, full_name: admin.full_name, role: admin.role },
  });
}

async function adminLogout(ctx, env, request) {
  if (orderMismatch(request)) throw new HttpError(403, "BAD_ORIGIN");
  if (ctx.token) await authCall(env, "logout", { body: {}, token: ctx.token });
  ctx.clearSession();
  return json(ctx, { ok: true });
}

async function adminMe(ctx, env) {
  const { admin } = await requireAdmin(ctx, env);
  return json(ctx, { ok: true, admin: { id: admin.id, full_name: admin.full_name, role: admin.role } });
}

// ---------------------------------------------------------------------------
// Admin data handlers
// ---------------------------------------------------------------------------
function pageParams(url) {
  const p = url.searchParams;
  let limit = Number.parseInt(p.get("limit") || "50", 10);
  if (!Number.isFinite(limit)) limit = 50;
  limit = Math.min(100, Math.max(1, limit));
  let offset = Number.parseInt(p.get("offset") || "0", 10);
  if (!Number.isFinite(offset) || offset < 0) offset = 0;
  offset = Math.min(offset, 100000);
  return { limit, offset };
}

function cleanSearch(v) {
  return String(v || "").replace(/[,()*"\\%_]/g, "").trim().slice(0, 60);
}

function totalFromRange(range) {
  if (!range) return null;
  const m = /\/(\d+)$/.exec(range);
  return m ? Number(m[1]) : null;
}

async function adminBookingsList(ctx, env, url) {
  await requireAdmin(ctx, env);
  const p = url.searchParams;
  const { limit, offset } = pageParams(url);
  const status = p.get("status") || "";
  const date = p.get("date") || "";
  const qRaw = p.get("q") || "";
  if (status && !BOOKING_STATUSES.includes(status)) throw new HttpError(400, "INVALID_STATUS");
  if (date && !validDate(date)) throw new HttpError(400, "INVALID_DATE");
  if (qRaw.length > 60) throw new HttpError(400, "INVALID_QUERY");

  const filters = [];
  if (status) filters.push(`status=eq.${status}`);
  if (date) filters.push(`appointment_date=eq.${date}`);

  const q = cleanSearch(qRaw);
  if (q) {
    if (REF_RE.test(q)) {
      filters.push(`reference=eq.${q.toUpperCase()}`);
    } else if (/^[6-9][0-9]{9}$/.test(q)) {
      const c = await adminReq(ctx, env, `customers?select=id&phone=eq.${q}&limit=1`);
      if (!c.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
      const id = Array.isArray(c.data) && c.data[0] ? c.data[0].id : null;
      if (!id) return json(ctx, { ok: true, bookings: [], total: 0 });
      filters.push(`customer_id=eq.${id}`);
    } else {
      const enc = encodeURIComponent(q);
      const cust = await adminReq(ctx, env, `customers?select=id&full_name=ilike.*${enc}*&limit=50`);
      if (!cust.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
      const ids = Array.isArray(cust.data) ? cust.data.map((c) => c.id) : [];
      const parts = [`reference.ilike.*${enc}*`];
      if (ids.length) parts.push(`customer_id.in.(${ids.join(",")})`);
      filters.push(`or=(${parts.join(",")})`);
    }
  }

  const query =
    `bookings?select=${BOOKING_SELECT}` +
    (filters.length ? `&${filters.join("&")}` : "") +
    `&order=appointment_date.desc,created_at.desc&limit=${limit}&offset=${offset}`;
  const r = await adminReq(ctx, env, query, { prefer: "count=exact" });
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, {
    ok: true,
    bookings: Array.isArray(r.data) ? r.data : [],
    total: totalFromRange(r.contentRange),
    limit,
    offset,
  });
}

async function adminBookingGet(ctx, env, id) {
  await requireAdmin(ctx, env);
  if (!UUID_RE.test(id)) throw new HttpError(400, "INVALID_ID");
  const r = await adminReq(ctx, env, `bookings?select=${BOOKING_SELECT}&id=eq.${id}&limit=1`);
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const booking = Array.isArray(r.data) ? r.data[0] : null;
  if (!booking) throw new HttpError(404, "BOOKING_NOT_FOUND");
  const h = await adminReq(
    ctx,
    env,
    `booking_status_history?select=id,from_status,to_status,note,changed_at,changed_by&booking_id=eq.${id}&order=changed_at.desc`
  );
  if (!h.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, { ok: true, booking: { ...booking, history: Array.isArray(h.data) ? h.data : [] } });
}

async function adminBookingStatus(ctx, env, request, id) {
  await requireAdmin(ctx, env);
  if (!UUID_RE.test(id)) throw new HttpError(400, "INVALID_ID");
  const body = await readJson(request);
  const status = s(body.status);
  if (!BOOKING_STATUSES.includes(status)) throw new HttpError(400, "INVALID_STATUS");
  const note = body.note === undefined || body.note === null ? null : s(body.note);
  if (note !== null && note.length > 1000) throw new HttpError(400, "NOTE_TOO_LONG");
  const r = await sb(env, "rpc/api_set_booking_status", {
    method: "POST",
    token: ctx.token,
    body: { p_booking_id: id, p_status: status, p_note: note },
  });
  return finishRpc(ctx, r);
}

async function adminBookingToken(ctx, env, id) {
  await requireAdmin(ctx, env);
  if (!UUID_RE.test(id)) throw new HttpError(400, "INVALID_ID");
  const r = await sb(env, "rpc/api_issue_token", {
    method: "POST",
    token: ctx.token,
    body: { p_booking_id: id },
  });
  return finishRpc(ctx, r);
}

async function adminBookingReschedule(ctx, env, request, id) {
  await requireAdmin(ctx, env);
  if (!UUID_RE.test(id)) throw new HttpError(400, "INVALID_ID");
  const body = await readJson(request);
  const date = s(body.date);
  if (!validDate(date)) throw new HttpError(400, "INVALID_DATE");
  const slot = s(body.slot);
  if (slot.length < 3 || slot.length > 40) throw new HttpError(400, "INVALID_FIELD");
  const r = await sb(env, "rpc/api_reschedule_booking", {
    method: "POST",
    token: ctx.token,
    body: { p_booking_id: id, p_date: date, p_slot: slot },
  });
  return finishRpc(ctx, r);
}

async function adminCustomersList(ctx, env, url) {
  await requireAdmin(ctx, env);
  const p = url.searchParams;
  const { limit, offset } = pageParams(url);
  const q = cleanSearch(p.get("q") || "");
  const filters = [];
  if (q) {
    const enc = encodeURIComponent(q);
    const digits = q.replace(/[^0-9]/g, "");
    const parts = [`full_name.ilike.*${enc}*`];
    if (digits.length >= 3) parts.push(`phone.ilike.*${digits}*`);
    filters.push(`or=(${parts.join(",")})`);
  }
  const query =
    "customers?select=id,full_name,phone,email,address,notes,created_at,updated_at,bookings(count)" +
    (filters.length ? `&${filters.join("&")}` : "") +
    `&order=created_at.desc&limit=${limit}&offset=${offset}`;
  const r = await adminReq(ctx, env, query, { prefer: "count=exact" });
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, {
    ok: true,
    customers: Array.isArray(r.data) ? r.data : [],
    total: totalFromRange(r.contentRange),
    limit,
    offset,
  });
}

async function adminGrievancesList(ctx, env, url) {
  await requireAdmin(ctx, env);
  const p = url.searchParams;
  const { limit, offset } = pageParams(url);
  const status = p.get("status") || "";
  if (status && !GRIEVANCE_STATUSES.includes(status)) throw new HttpError(400, "INVALID_STATUS");
  const filter = status ? `&status=eq.${status}` : "";
  const r = await adminReq(
    ctx,
    env,
    `grievances?select=id,reference,customer_id,booking_id,name,phone,category,message,status,admin_note,created_at,updated_at,resolved_at${filter}&order=created_at.desc&limit=${limit}&offset=${offset}`,
    { prefer: "count=exact" }
  );
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, {
    ok: true,
    grievances: Array.isArray(r.data) ? r.data : [],
    total: totalFromRange(r.contentRange),
    limit,
    offset,
  });
}

async function adminGrievanceUpdate(ctx, env, request, id) {
  await requireAdmin(ctx, env);
  if (!UUID_RE.test(id)) throw new HttpError(400, "INVALID_ID");
  const body = await readJson(request);
  const patch = {};
  if ("status" in body) {
    const status = s(body.status);
    if (!GRIEVANCE_STATUSES.includes(status)) throw new HttpError(400, "INVALID_STATUS");
    patch.status = status;
    patch.resolved_at = ["resolved", "closed", "rejected"].includes(status)
      ? new Date().toISOString()
      : null;
  }
  if ("admin_note" in body) {
    const note = body.admin_note === null ? null : s(body.admin_note);
    if (note !== null && note.length > 2000) throw new HttpError(400, "NOTE_TOO_LONG");
    patch.admin_note = note === "" ? null : note;
  }
  if (!Object.keys(patch).length) throw new HttpError(400, "NO_FIELDS");
  const r = await adminReq(ctx, env, `grievances?id=eq.${id}`, {
    method: "PATCH",
    body: patch,
    prefer: "return=representation",
  });
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const row = Array.isArray(r.data) ? r.data[0] : null;
  if (!row) throw new HttpError(404, "GRIEVANCE_NOT_FOUND");
  return json(ctx, { ok: true, grievance: row });
}

async function adminServicesList(ctx, env) {
  await requireAdmin(ctx, env);
  const r = await adminReq(ctx, env, "services?select=*&order=sort_order.asc");
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, { ok: true, services: Array.isArray(r.data) ? r.data : [] });
}

async function adminServiceUpdate(ctx, env, request, id) {
  await requireAdmin(ctx, env);
  if (!UUID_RE.test(id)) throw new HttpError(400, "INVALID_ID");
  const body = await readJson(request);
  const patch = {};
  const strField = (key, min, max, allowNull = false) => {
    if (!(key in body)) return;
    if (allowNull && (body[key] === null || body[key] === "")) {
      patch[key] = null;
      return;
    }
    const v = s(body[key]);
    if (v.length < min || v.length > max) throw new HttpError(400, "INVALID_FIELD");
    patch[key] = v;
  };
  strField("name_ta", 2, 200);
  strField("name_en", 2, 200);
  strField("description_ta", 0, 2000, true);
  strField("description_en", 0, 2000, true);
  strField("government_fee_ta", 0, 300, true);
  strField("government_fee_en", 0, 300, true);
  strField("processing_ta", 0, 400, true);
  strField("processing_en", 0, 400, true);

  if ("category" in body) {
    const c = s(body.category);
    if (!SERVICE_CATEGORIES.includes(c)) throw new HttpError(400, "INVALID_FIELD");
    patch.category = c;
  }
  if ("code" in body) {
    const c = s(body.code);
    if (!/^[a-z0-9_]{2,40}$/.test(c)) throw new HttpError(400, "INVALID_FIELD");
    patch.code = c;
  }
  if ("private_fee" in body) {
    const n = Number(body.private_fee);
    if (!Number.isFinite(n) || n < 0 || n > 100000000) throw new HttpError(400, "INVALID_FIELD");
    patch.private_fee = n;
  }
  if ("sort_order" in body) {
    const n = Number(body.sort_order);
    if (!Number.isInteger(n) || n < 0 || n > 10000) throw new HttpError(400, "INVALID_FIELD");
    patch.sort_order = n;
  }
  if ("is_active" in body) {
    if (typeof body.is_active !== "boolean") throw new HttpError(400, "INVALID_FIELD");
    patch.is_active = body.is_active;
  }
  const docField = (key) => {
    if (!(key in body)) return;
    const arr = body[key];
    if (!Array.isArray(arr) || arr.length > 40) throw new HttpError(400, "INVALID_FIELD");
    const out = [];
    for (const item of arr) {
      const v = typeof item === "string" ? item.trim() : "";
      if (!v || v.length > 300) throw new HttpError(400, "INVALID_FIELD");
      out.push(v);
    }
    patch[key] = out;
  };
  docField("documents_ta");
  docField("documents_en");

  if (!Object.keys(patch).length) throw new HttpError(400, "NO_FIELDS");
  const r = await adminReq(ctx, env, `services?id=eq.${id}`, {
    method: "PATCH",
    body: patch,
    prefer: "return=representation",
  });
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const row = Array.isArray(r.data) ? r.data[0] : null;
  if (!row) throw new HttpError(404, "SERVICE_NOT_FOUND");
  return json(ctx, { ok: true, service: row });
}

async function adminSettingsGet(ctx, env) {
  await requireAdmin(ctx, env);
  const [st, hours, holidays] = await Promise.all([
    adminReq(ctx, env, "office_settings?id=eq.1&select=*&limit=1"),
    adminReq(ctx, env, "office_hours?select=weekday,is_open,opens_at,closes_at&order=weekday.asc"),
    adminReq(ctx, env, "office_holidays?select=holiday_date,reason&order=holiday_date.asc"),
  ]);
  if (!st.ok || !hours.ok || !holidays.ok) {
    return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  }
  return json(ctx, {
    ok: true,
    settings: Array.isArray(st.data) ? st.data[0] || null : null,
    hours: hours.data || [],
    holidays: holidays.data || [],
  });
}

async function adminSettingsUpdate(ctx, env, request) {
  const { admin } = await requireAdmin(ctx, env);
  if (admin.role !== "owner") throw new HttpError(403, "OWNER_ONLY");
  const body = await readJson(request);
  const patch = {};
  const strField = (key, min, max, allowNull = false) => {
    if (!(key in body)) return;
    if (allowNull && (body[key] === null || body[key] === "")) {
      patch[key] = null;
      return;
    }
    const v = s(body[key]);
    if (v.length < min || v.length > max) throw new HttpError(400, "INVALID_FIELD");
    patch[key] = v;
  };
  strField("office_name_ta", 2, 200);
  strField("office_name_en", 2, 200);
  strField("address_ta", 0, 500, true);
  strField("address_en", 0, 500, true);
  strField("phone", 5, 20);
  strField("email", 0, 254, true);
  if ("email" in patch && patch.email !== null && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patch.email)) {
    throw new HttpError(400, "INVALID_FIELD");
  }
  const intField = (key, min, max) => {
    if (!(key in body)) return;
    const n = Number(body[key]);
    if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, "INVALID_FIELD");
    patch[key] = n;
  };
  intField("slot_capacity", 1, 50);
  intField("booking_notice_days", 0, 60);
  intField("max_days_ahead", 1, 365);
  if (!Object.keys(patch).length) throw new HttpError(400, "NO_FIELDS");
  const r = await adminReq(ctx, env, "office_settings?id=eq.1", {
    method: "PATCH",
    body: patch,
    prefer: "return=representation",
  });
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const row = Array.isArray(r.data) ? r.data[0] : null;
  if (!row) throw new HttpError(404, "SETTINGS_NOT_FOUND");
  return json(ctx, { ok: true, settings: row });
}

async function adminAuditList(ctx, env, url) {
  await requireAdmin(ctx, env);
  const { limit, offset } = pageParams(url);
  const r = await adminReq(
    ctx,
    env,
    `audit_logs?select=id,actor_kind,action,entity,entity_id,details,created_at,actor:admins(full_name)&order=created_at.desc&limit=${limit}&offset=${offset}`,
    { prefer: "count=exact" }
  );
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  return json(ctx, {
    ok: true,
    logs: Array.isArray(r.data) ? r.data : [],
    total: totalFromRange(r.contentRange),
    limit,
    offset,
  });
}

async function adminStats(ctx, env) {
  await requireAdmin(ctx, env);
  const [b, g, c] = await Promise.all([
    adminReq(ctx, env, "bookings?select=status,appointment_date"),
    adminReq(ctx, env, "grievances?select=status"),
    adminReq(ctx, env, "customers?select=id&limit=1", { prefer: "count=exact" }),
  ]);
  if (!b.ok || !g.ok || !c.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const bookings = Array.isArray(b.data) ? b.data : [];
  const grievances = Array.isArray(g.data) ? g.data : [];
  const today = istDate(0);
  const weekEnd = istDate(7);
  const byStatus = {};
  for (const st of BOOKING_STATUSES) byStatus[st] = 0;
  let todayCount = 0;
  let upcoming = 0;
  let activeTotal = 0;
  for (const row of bookings) {
    if (byStatus[row.status] !== undefined) byStatus[row.status] += 1;
    if (row.status !== "cancelled") activeTotal += 1;
    if (row.appointment_date === today && row.status !== "cancelled") todayCount += 1;
    if (
      row.appointment_date > today &&
      row.appointment_date <= weekEnd &&
      !["cancelled", "completed"].includes(row.status)
    ) {
      upcoming += 1;
    }
  }
  const openGrievances = grievances.filter((x) => x.status === "open" || x.status === "under_review").length;
  return json(ctx, {
    ok: true,
    today,
    stats: {
      todayBookings: todayCount,
      upcoming7Days: upcoming,
      activeBookings: activeTotal,
      totalBookings: bookings.length,
      byStatus,
      openGrievances,
      totalGrievances: grievances.length,
      totalCustomers: totalFromRange(c.contentRange),
    },
  });
}

function csvCell(v) {
  let x = v === null || v === undefined ? "" : String(v);
  // Stop a spreadsheet from treating a customer text as a formula.
  if (/^[=+\-@]/.test(x)) x = "'" + x;
  if (/[",\r\n]/.test(x)) x = '"' + x.replace(/"/g, '""') + '"';
  return x;
}

async function adminBookingsCsv(ctx, env, url) {
  await requireAdmin(ctx, env);
  const p = url.searchParams;
  const from = p.get("from") || "";
  const to = p.get("to") || "";
  if (from && !validDate(from)) throw new HttpError(400, "INVALID_DATE");
  if (to && !validDate(to)) throw new HttpError(400, "INVALID_DATE");
  if (from && to && from > to) throw new HttpError(400, "INVALID_DATE_RANGE");
  const filters = [];
  if (from) filters.push(`appointment_date=gte.${from}`);
  if (to) filters.push(`appointment_date=lte.${to}`);
  const r = await adminReq(
    ctx,
    env,
    "bookings?select=reference,appointment_date,slot,status,created_at,customer:customers(full_name,phone),service:services(code,name_en)" +
      (filters.length ? `&${filters.join("&")}` : "") +
      "&order=appointment_date.asc,created_at.asc&limit=5000"
  );
  if (!r.ok) return json(ctx, { ok: false, error: "SERVER_ERROR" }, 502);
  const rows = Array.isArray(r.data) ? r.data : [];
  const header = ["Reference", "Date", "Slot", "Status", "Customer", "Phone", "Service Code", "Service", "Booked At"];
  const lines = [header.map(csvCell).join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.reference,
        row.appointment_date,
        row.slot,
        row.status,
        row.customer ? row.customer.full_name : "",
        row.customer ? row.customer.phone : "",
        row.service ? row.service.code : "",
        row.service ? row.service.name_en : "",
        row.created_at,
      ]
        .map(csvCell)
        .join(",")
    );
  }
  const name = `bookings-${from || "all"}-to-${to || "all"}.csv`;
  return text(ctx, "\uFEFF" + lines.join("\r\n") + "\r\n", 200, "text/csv; charset=utf-8", {
    "Content-Disposition": `attachment; filename="${name}"`,
  });
}

// ---------------------------------------------------------------------------
// API router
// ---------------------------------------------------------------------------
async function handleApi(request, env, url) {
  const ctx = makeCtx(request);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  try {
    if (!supabaseBase(env)) {
      return json(ctx, { ok: false, error: "SERVER_NOT_CONFIGURED" }, 500);
    }

    // Any state-changing admin call from another site is refused (CSRF guard;
    // SameSite=Strict cookies are the first guard, this is the second).
    if (path.startsWith("/api/admin/") && method !== "GET" && method !== "HEAD") {
      if (orderMismatch(request)) throw new HttpError(403, "BAD_ORIGIN");
    }

    // --- public ---
    if (path === "/api/health") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return json(ctx, { ok: true, service: "mpe-api", time: new Date().toISOString() });
    }
    if (path === "/api/services") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await publicServices(ctx, env);
    }
    if (path === "/api/office") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await publicOffice(ctx, env);
    }
    if (path === "/api/slots") {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await publicSlots(ctx, env, request);
    }
    if (path === "/api/bookings") {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await publicBookingCreate(ctx, env, request);
    }
    if (path === "/api/track") {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await publicTrack(ctx, env, request);
    }
    if (path === "/api/grievances") {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await publicGrievanceCreate(ctx, env, request);
    }

    // --- admin auth ---
    if (path === "/api/admin/login") {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminLogin(ctx, env, request);
    }
    if (path === "/api/admin/logout") {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminLogout(ctx, env, request);
    }
    if (path === "/api/admin/me") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminMe(ctx, env);
    }

    // --- admin data ---
    if (path === "/api/admin/bookings") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminBookingsList(ctx, env, url);
    }
    let m = /^\/api\/admin\/bookings\/([^/]+)$/.exec(path);
    if (m) {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminBookingGet(ctx, env, m[1]);
    }
    m = /^\/api\/admin\/bookings\/([^/]+)\/status$/.exec(path);
    if (m) {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminBookingStatus(ctx, env, request, m[1]);
    }
    m = /^\/api\/admin\/bookings\/([^/]+)\/token$/.exec(path);
    if (m) {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminBookingToken(ctx, env, m[1]);
    }
    m = /^\/api\/admin\/bookings\/([^/]+)\/reschedule$/.exec(path);
    if (m) {
      if (method !== "POST") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminBookingReschedule(ctx, env, request, m[1]);
    }
    if (path === "/api/admin/customers") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminCustomersList(ctx, env, url);
    }
    if (path === "/api/admin/grievances") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminGrievancesList(ctx, env, url);
    }
    m = /^\/api\/admin\/grievances\/([^/]+)$/.exec(path);
    if (m) {
      if (method !== "PATCH") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminGrievanceUpdate(ctx, env, request, m[1]);
    }
    if (path === "/api/admin/services") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminServicesList(ctx, env);
    }
    m = /^\/api\/admin\/services\/([^/]+)$/.exec(path);
    if (m) {
      if (method !== "PATCH") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminServiceUpdate(ctx, env, request, m[1]);
    }
    if (path === "/api/admin/settings") {
      if (method === "GET") return await adminSettingsGet(ctx, env);
      if (method === "PATCH") return await adminSettingsUpdate(ctx, env, request);
      throw new HttpError(405, "METHOD_NOT_ALLOWED");
    }
    if (path === "/api/admin/audit") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminAuditList(ctx, env, url);
    }
    if (path === "/api/admin/stats") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminStats(ctx, env);
    }
    if (path === "/api/admin/reports/bookings.csv") {
      if (method !== "GET") throw new HttpError(405, "METHOD_NOT_ALLOWED");
      return await adminBookingsCsv(ctx, env, url);
    }

    return json(ctx, { ok: false, error: "NOT_FOUND" }, 404);
  } catch (e) {
    if (e instanceof HttpError) {
      return json(ctx, { ok: false, error: e.code }, e.status);
    }
    // Log only the message, never tokens or personal data.
    console.error("api error:", e && e.message ? e.message : "unknown");
    return json(ctx, { ok: false, error: "SERVER_ERROR" }, 500);
  }
}

// ---------------------------------------------------------------------------
// Worker entry point
// ---------------------------------------------------------------------------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url);
    }
    if (!env.ASSETS) {
      const headers = applySecurityHeaders(new Headers({ "Content-Type": "text/plain; charset=utf-8" }));
      return new Response("Not found", { status: 404, headers });
    }
    const asset = await env.ASSETS.fetch(request);
    const headers = new Headers(asset.headers);
    applySecurityHeaders(headers);
    return new Response(asset.body, {
      status: asset.status,
      statusText: asset.statusText,
      headers,
    });
  },
};
