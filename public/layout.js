/* ============================================================
   Shared page layout: top bar, header, menu, footer
   ============================================================ */

(function () {
  const NAV = [
    { page: "home", href: "index.html", ta: "முகப்பு" },
    { page: "services", href: "services.html", ta: "சேவைகள்" },
    { page: "fees", href: "fees.html", ta: "கட்டணம்" },
    { page: "booking", href: "booking.html", ta: "முன்பதிவு" },
    { page: "status", href: "status.html", ta: "நிலை அறிதல்" },
    { page: "forms", href: "forms.html", ta: "படிவங்கள்" },
    { page: "notices", href: "notices.html", ta: "அறிவிப்புகள்" },
    { page: "grievance", href: "grievance.html", ta: "புகார்" },
    { page: "contact", href: "contact.html", ta: "தொடர்பு" }
  ];

  const current = document.body.dataset.page || "home";

  const top = `
<div class="topbar">
  <div class="wrap topbar-in">
    <span class="gov-brand">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2 3 6v6c0 5 3.8 8.6 9 10 5.2-1.4 9-5 9-10V6l-9-4Z" fill="#f4b400"/><path d="M12 7.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm-3.4 9c0-1.9 1.5-3.4 3.4-3.4s3.4 1.5 3.4 3.4" stroke="#08306b" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>
      தமிழ்நாடு அரசு <span class="sep">|</span> Government of Tamil Nadu
    </span>
    <span class="top-links">
      <a href="tel:9751307063">உதவி எண்: 97513 07063</a>
      <button type="button" id="langBtn" class="tool-btn lang-btn" title="Switch to English" aria-label="Switch to English">English</button>
      <button type="button" id="fontDec" class="tool-btn" title="எழுத்து அளவு குறை">அ−</button>
      <button type="button" id="fontInc" class="tool-btn" title="எழுத்து அளவு கூட்டு">அ+</button>
      <button type="button" id="contrastBtn" class="tool-btn" title="அதிக மாறுபாடு">◐</button>
    </span>
  </div>
</div>

<header class="site-head">
  <div class="wrap head-in">
    <div class="head-title">
      <div class="emblem">
        <img src="assets/logo.webp" alt="மாணிக்கம் பத்திர எழுத்தகம் சின்னம்" width="52" height="52" loading="eager" decoding="async">
      </div>
      <div>
        <h1><a href="index.html">மாணிக்கம் பத்திர எழுத்தகம்</a></h1>
        <p class="sub">கள்ளக்குறிச்சி மாவட்டம் &middot; ஊரகப் பதிவு இயக்ககம்</p>
        <p class="sub en">Maanikkam Pathira Ezhuthagam — Registration Department</p>
      </div>
    </div>
    <nav aria-label="முதன்மை மெனு" class="main-nav" id="nav">
      ${NAV.map((n) => `<a href="${n.href}"${n.page === current ? ' class="active" aria-current="page"' : ""}>${n.ta}</a>`).join("\n      ")}
    </nav>
    <button class="menu-btn" id="menuBtn" aria-label="மெனுவைத் திற" aria-expanded="false">☰</button>
  </div>
</header>
<div class="access-strip"><div class="wrap">📢 திருமணப் பதிவு முன்பதிவு இப்போது ஆன்லைனில் கிடைக்கிறது — <a href="booking.html">இங்கே முன்பதிவு செய்யுங்கள்</a></div></div>`;

  const foot = `
<footer class="site-foot">
  <div class="wrap foot-in">
    <div>
      <h4>மாணிக்கம் பத்திர எழுத்தகம்</h4>
      <p>பதிவு இயக்ககம், தமிழ்நாடு அரசு.</p>
      <p class="small">📍 <a href="https://www.google.com/maps/search/?api=1&amp;query=Dam+Road+Opposite+Post+Office+Kachirayapalayam+Vadakkanandal+Kallakurichi+606207" target="_blank" rel="noopener">டாம் ரோடு, தபால் அலுவலகத்திற்கு எதிரில், கச்சிராயபாளையம், வடக்கனந்தல், கள்ளக்குறிச்சி மாவட்டம் – 606207.</a></p>
      <p class="small">📞 <a href="tel:9751307063">97513 07063</a></p>
      <p class="small">இந்த இணையதளம் ஒரு மாதிரி (demo) வடிவமைப்பு. அதிகாரப்பூர்வ அரசு தகவலுக்கு tnreginet.gov.in பார்க்கவும்.</p>
    </div>
    <div>
      <h4>விரைவு இணைப்புகள்</h4>
      <ul>
        <li><a href="services.html">சேவைகள்</a></li>
        <li><a href="booking.html">முன்பதிவு</a></li>
        <li><a href="forms.html">படிவங்கள்</a></li>
        <li><a href="grievance.html">புகார்</a></li>
      </ul>
    </div>
    <div>
      <h4>முக்கிய எண்கள்</h4>
      <ul>
        <li>உதவி: <a href="tel:9751307063">97513 07063</a></li>
        <li>குறைதீர்ப்பு: <a href="tel:1100">1100</a></li>
        <li>லஞ்ச ஒழிப்பு: <a href="tel:14476">14476</a></li>
      </ul>
    </div>
    <div>
      <h4>கொள்கை</h4>
      <ul>
        <li><a href="#">தனியுரிமைக் கொள்கை</a></li>
        <li><a href="#">அணுகல்தன்மை</a></li>
        <li><a href="#">பயன்பாட்டு விதிமுறைகள்</a></li>
      </ul>
    </div>
  </div>
  <div class="foot-bottom">
    <div class="wrap">
      <span>© 2026 மாணிக்கம் பத்திர எழுத்தகம். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.</span>
      <span>கடைசி புதுப்பிப்பு: 11 டிசம்பர் 2026</span>
    </div>
  </div>
</footer>`;

  const topHost = document.getElementById("siteTop");
  const footHost = document.getElementById("siteFoot");
  if (topHost) topHost.innerHTML = top;
  if (footHost) footHost.innerHTML = foot;

  /* mobile menu */
  const menuBtn = document.getElementById("menuBtn");
  if (menuBtn) {
    menuBtn.addEventListener("click", (e) => {
      const open = document.getElementById("nav").classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
})();
