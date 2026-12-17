/* ============================================================
   Language switch: Tamil <-> English
   ============================================================ */

(function () {
  const KEY = "sro_lang";
  const lang = () => {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "ta"; } catch { return "ta"; }
  };

  /* static text: Tamil (normalised) -> English */
  const DICT = {
    "* கட்டாயம் நிரப்ப வேண்டியவை. முன்பதிவு செய்த தேதிக்கு 15 நிமிடம் முன்பாக வரவும்.": "* Required fields. Please arrive 15 minutes before your booked slot.",
    "* கட்டாயம் நிரப்ப வேண்டியவை. முன்பதிவு செய்த தேதிக்கு 15 நிமிடம் முன்பாக வரவும். முன்பதிவு இலவசம்.": "* Required fields. Please arrive 15 minutes before your booked slot. Booking is free.",
    "ஆன்லைன் முன்பதிவு": "Online Booking",
    "சேவை, தேதி, நேரம் தேர்ந்தெடுத்து முன்பதிவு செய்யுங்கள். உங்களுக்கு ஒரு பதிவு எண் வழங்கப்படும்.": "Choose a service, date and time to book. You will get a booking reference.",
    "உங்கள் பதிவு எண்": "Your booking reference",
    "✅ முன்பதிவு பெறப்பட்டது": "✅ Booking received",
    "நிலையைப் பார்க்க": "Check status",
    "இந்தப் பதிவு எண்ணைச் சேமித்து வைக்கவும். அதைக் கொண்டு “நிலை அறிதல்” பகுதியில் நிலையைப் பார்க்கலாம்.": "Save this booking reference. Use it to check the status in the “Check Status” section.",
    "சமீபத்திய முன்பதிவுகள் (இந்தச் சாதனம்)": "Recent bookings (this device)",
    "இது இந்த browser-ல் மட்டுமே சேமிக்கப்படும். உண்மையான தரவு அலுவலக சேவையில் உள்ளது.": "This is saved only in this browser. The real records are kept in the office service.",
    "பட்டியலை அழி": "Clear list",
    "ஏற்றுகிறது…": "Loading…",
    "முதலில் தேதியைத் தேர்ந்தெடுக்கவும்": "Choose a date first",
    "முன்பதிவு நிலை அறிதல்": "Check Booking Status",
    "உங்கள் பதிவு எண் மற்றும் கைபேசி எண்ணின் கடைசி 4 இலக்கங்களை உள்ளிடவும்.": "Enter your booking reference and the last 4 digits of your mobile number.",
    "பதிவு எண் *": "Booking reference *",
    "கைபேசி எண்ணின் கடைசி 4 இலக்கங்கள் *": "Last 4 digits of mobile *",
    "முன்பதிவு எண் (விருப்பம்)": "Booking reference (optional)",
    "15 வேலை நாட்களில் பதில் வழங்கப்படும். புகார் எண்ணைச் சேமித்து வைக்கவும்.": "You will get a reply within 15 working days. Save your grievance number.",
    "டாம் ரோடு, தபால் அலுவலகத்திற்கு எதிரில்,": "Dam Road, Opposite Post Office,",
    "கச்சிராயபாளையம், வடக்கனந்தல்,": "Kachirayapalayam, Vadakkanandal,",
    "கள்ளக்குறிச்சி மாவட்டம் – 606207.": "Kallakurichi District – 606207.",
    "டாம் ரோடு, தபால் அலுவலகத்திற்கு எதிரில், கச்சிராயபாளையம், வடக்கனந்தல், கள்ளக்குறிச்சி மாவட்டம் – 606207.": "Dam Road, Opposite Post Office, Kachirayapalayam, Vadakkanandal, Kallakurichi District – 606207.",
    "© 2026 மாணிக்கம் பத்திர எழுத்தகம். அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.": "© 2026 Maanikkam Pathira Ezhuthagam. All rights reserved.",
    "அ+": "A+",
    "அ−": "A−",
    "அசல் மற்றும் நகல்களுடன் அலுவலகம் வருக.": "Bring the original documents and copies to the office.",
    "அடிக்கடி கேட்கப்படும் கேள்விகள்": "Frequently Asked Questions",
    "அணுகல்தன்மை": "Accessibility",
    "நேரடி சேவை · வெளிப்படை · விரைவு": "Direct service · Transparent · Fast",
    "அரசு சேவைக்கு இடைத்தரகர்களை நாட வேண்டாம்.": "Do not use middlemen for government services.",
    "அரசுப் போக்குவரத்து: வடக்கனந்தல் பேருந்து நிலையம் அருகில். அருகிலுள்ள ரயில் நிலையம்: விருத்தாசலம்.": "Public transport: near Vadakkanandal bus stand. Nearest railway station: Virudhachalam.",
    "அறிவிப்புகள்": "Notices",
    "அறிவிப்புகள் & சுற்றறிக்கைகள்": "Notices & Circulars",
    "அலுவலக நேரம்": "Office Hours",
    "அலுவலக முகவரி": "Office Address",
    "அலுவலகத்தின் சமீபத்திய அறிவிப்புகள்.": "Latest notices from the office.",
    "ஆன்லைனில் முன்பதிவு": "Book online",
    "ஆன்லைன் முன்பதிவு": "Online Booking",
    "ஆவணங்களுடன் வருகை": "Visit with documents",
    "ஆவணம் தொடர்பான பிரச்சினை": "Document related issue",
    "இங்கே முன்பதிவு செய்யுங்கள்": "Book here",
    "இந்த இணையதளம் ஒரு தனியார் ஆவண உதவி அலுவலகத்திற்கானது. இது எந்த அரசு துறையுடனும் இணைக்கப்படவில்லை. அரசுக் கட்டணம் தனி; அலுவலகச் சேவைக் கட்டணம் தனி.": "This website belongs to a private documentation assistance office. It is not connected to any government department. Government fees and office service charges are separate.",
    "இது தனியார் ஆவண உதவி அலுவலகம். அரசு இணையதளம் அல்ல.": "This is a private documentation assistance office. It is not a government website.",
    "இந்த டோக்கன் எண்ணைச் சேமித்து வைக்கவும். அதைக் கொண்டு “நிலை அறிதல்” பகுதியில் நிலையைப் பார்க்கலாம்.": "Save this token number. Use it to check the status in the “Check Status” section.",
    "இன்னும் முன்பதிவு இல்லை.": "No bookings yet.",
    "உங்கள் டோக்கன் எண்": "Your token number",
    "உங்கள் டோக்கன் எண்ணை உள்ளிட்டு நிலையை அறியுங்கள்.": "Enter your token number to check the status.",
    "உங்கள் பத்திரம், சான்று, பதிவுகள் —": "Your deeds, certificates and records —",
    "உங்கள் முன்பதிவுகள்": "Your bookings",
    "உதவி எண்: 97513 07063": "Helpline: 97513 07063",
    "உதவி:": "Help:",
    "ஊரகம் (Rural)": "Rural",
    "ஊழல் / நடத்தை புகார்": "Corruption / conduct complaint",
    "எங்களை அணுகவும்.": "Reach us.",
    "எங்கள் சேவைகள்": "Our Services",
    "என்ற எண்ணில் புகார் செய்யலாம்.": "to report it.",
    "எல்லாவற்றையும் நீக்கு": "Clear all",
    "ஒரே இடத்தில், நேரடியாக.": "all in one place, directly.",
    "ஒவ்வொரு சேவைக்கும் தேவையான ஆவணங்கள், கட்டணம் மற்றும் நேரத்தை அறிய சேவையைத் தேர்ந்தெடுக்கவும்.": "Select a service to see the required documents, fee and processing time.",
    "ஒவ்வொரு புகாருக்கும் தனி எண் வழங்கப்படும்.": "Each grievance gets a separate number.",
    "கடைசி புதுப்பிப்பு: 11 டிசம்பர் 2026": "Last updated: 11 December 2026",
    "கட்டண வகை": "Fee area",
    "கட்டணக் கணக்கீடு": "Fee Calculator",
    "கட்டணம்": "Fees",
    "கட்டணம் தொடர்பான புகார்": "Fee related complaint",
    "கணக்கிடு": "Calculate",
    "குறிப்பு (விருப்பம்)": "Note (optional)",
    "அலுவலகம்:": "Office:",
    "அரசு லஞ்ச ஒழிப்பு எண்:": "Government anti-corruption line:",
    "அரசு அலுவலகத்தில் லஞ்சம் கேட்டால்": "If a government office demands a bribe,",
    "கைபேசி எண் *": "Mobile number *",
    "கைவிரல் ரேகை, புகைப்படம் மற்றும் கட்டணம் செலுத்தல்.": "Fingerprint, photo and fee payment.",
    "கொள்கை": "Policies",
    "சனி": "Saturday",
    "மாணிக்கம் பத்திர எழுத்தகத்தின் அனைத்து சேவைகளுக்கும் தேவையான ஆவணங்கள், கட்டணம், நேரம் ஆகியவற்றை அறிந்து, ஆன்லைனில் முன்பதிவு செய்யுங்கள்.": "Check the documents, fee and time for every service of Maanikkam Pathira Ezhuthagam, and book a slot online.",
    "மாணிக்கம் பத்திர எழுத்தகம்": "Maanikkam Pathira Ezhuthagam",
    "மாணிக்கம் பத்திர எழுத்தகம்,": "Maanikkam Pathira Ezhuthagam,",
    "கள்ளக்குறிச்சி மாவட்டம் · தனியார் ஆவண உதவி அலுவலகம்": "Kallakurichi District · Private Documentation Assistance Office",
    "சேவை": "Service",
    "சேவை *": "Service *",
    "சேவை பெறும் வழிமுறை": "How to Get a Service",
    "சேவை, தேதி, நேரம் தேர்ந்தெடுத்து முன்பதிவு செய்யுங்கள். உங்களுக்கு ஒரு டோக்கன் எண் வழங்கப்படும்.": "Choose a service, date and time to book. You will get a token number.",
    "சேவைகளைப் பார்": "View services",
    "சேவைகள்": "Services",
    "சேவையில் தாமதம்": "Delay in service",
    "சேவையில் தாமதம் அல்லது பிரச்சினை இருந்தால் இங்கே பதிவு செய்யுங்கள்.": "If there is a delay or a problem with a service, register it here.",
    "சேவையைத் தேடு": "Search a service",
    "சேவையைத் தேர்ந்தெடு": "Choose a service",
    "சொத்தின் மதிப்பு (₹)": "Property value (₹)",
    "சொத்து மதிப்பு மற்றும் சேவையைத் தேர்ந்தெடுத்து மதிப்பிடப்பட்ட கட்டணத்தை அறியுங்கள்.": "Select the service and the property value to see the estimated fee.",
    "ஞாயிறு & அரசு விடுமுறை": "Sunday & government holidays",
    "டோக்கன் எண்": "Token number",
    "டோக்கன் மூலம் நிலையை ஆன்லைனில் பார்.": "Check the status online with your token.",
    "தனியுரிமைக் கொள்கை": "Privacy Policy",
    "தனியார் ஆவண உதவி அலுவலகம்": "Private Documentation Assistance Office",
    "அரசு இணையதளம் அல்ல": "Not a government website",
    "கச்சிராயபாளையம், வடக்கனந்தல், கள்ளக்குறிச்சி – 606207": "Kachirayapalayam, Vadakkanandal, Kallakurichi – 606207",
    "திங்கள் – வெள்ளி": "Monday – Friday",
    "தேடலுக்கு ஏற்ற சேவை கிடைக்கவில்லை. வேறு சொல்லை முயற்சிக்கவும்.": "No service matches your search. Try another word.",
    "தேடு": "Search",
    "தேதி *": "Date *",
    "தேதி, நேரம் தேர்ந்தெடுத்து டோக்கன் பெறு.": "Pick a date and time, and get a token.",
    "தேர்ந்தெடுக்கவும்": "Select",
    "தேவையான ஆவணங்கள் மற்றும் கட்டணத்தைப் பார்.": "See the required documents and fee.",
    "தேவையான படிவத்தைப் பதிவிறக்கி, நிரப்பி, அலுவலகத்திற்குக் கொண்டு வரவும்.": "Download the form you need, fill it in and bring it to the office.",
    "தொடர்பு": "Contact",
    "தொடர்பு கொள்ள": "Contact Us",
    "தொலைபேசி": "Telephone",
    "நகர்ப்புறம் (Urban)": "Urban",
    "நிலை அறிதல்": "Check Status",
    "நிலை கண்காணிப்பு": "Track status",
    "நிலையைப் பார்": "Check status",
    "நேரம் *": "Time *",
    "படிவங்கள்": "Forms",
    "பதிவிறக்கப் படிவங்கள்": "Downloadable Forms",
    "பதிவு & சான்று": "Registration & certificate",
    "தனியார் ஆவண & பதிவு உதவி அலுவலகம்.": "Private documentation and registration assistance office.",
    "பயன்பாட்டு விதிமுறைகள்": "Terms of Use",
    "புகாரைச் சமர்ப்பி": "Submit grievance",
    "புகார்": "Grievance",
    "புகார் / குறைதீர்ப்பு": "Grievance / Redressal",
    "புகார் செய்பவரின் விவரங்கள் ரகசியமாக வைக்கப்படும்.": "The details of the complainant are kept confidential.",
    "புகார் வகை *": "Grievance type *",
    "புகார் விவரம் *": "Grievance details *",
    "பெயர் *": "Name *",
    "மதிப்பீடு": "Estimate",
    "மற்றவை": "Others",
    "மின்னஞ்சல்": "Email",
    "முகப்பு": "Home",
    "முக்கிய எண்கள்": "Important Numbers",
    "முக்கிய குறிப்புகள்": "Important Notes",
    "முதன்மை உள்ளடக்கத்திற்குச் செல்": "Skip to main content",
    "முன்பதிவு": "Booking",
    "முன்பதிவு செய்": "Book now",
    "முன்பதிவு நிலை அறிதல்": "Check Booking Status",
    "முன்பதிவை உறுதி செய்": "Confirm booking",
    "மூடப்பட்டுள்ளது": "Closed",
    "லஞ்ச ஒழிப்பு:": "Anti-corruption:",
    "லஞ்சம் கேட்டால்": "If a bribe is demanded, call",
    "விரைவு இணைப்புகள்": "Quick Links",
    "விவரங்களை நிரப்பி “கணக்கிடு” என்பதை அழுத்தவும்.": "Fill in the details and press “Calculate”.",
    "வேலை நாட்கள்": "working days",
    "⚠️ இங்கு காட்டப்படும் கட்டணங்கள் தகவல் நோக்கத்திற்கு மட்டுமே. உண்மையான கட்டணம் சொத்து வகை, மதிப்பு மற்றும் அரசு அறிவிப்புகளின் அடிப்படையில் மாறுபடும். இறுதி தொகையை அலுவலகத்தில் உறுதிப்படுத்தவும்.": "⚠️ The fees shown here are for information only. The real fee changes with the property type, value and government notifications. Confirm the final amount at the office.",
    "✅ முன்பதிவு உறுதிசெய்யப்பட்டது": "✅ Booking confirmed",
    "🏛️ முகவரி:": "🏛️ Address:",
    "📍 வரைபடம் — கள்ளக்குறிச்சி 606207": "📍 Map — Kallakurichi 606207",
    "📢 திருமணப் பதிவு முன்பதிவு இப்போது ஆன்லைனில் கிடைக்கிறது —": "📢 Marriage registration booking is now available online —",
    "🖨️ அச்சிடு": "🖨️ Print"
  };

  /* attributes: Tamil (normalised) -> English */
  const ATTRS = {
    "10 இலக்க எண்": "10-digit number",
    "எ.கா: MPE-1A2B3C4D5E6F": "e.g. MPE-1A2B3C4D5E6F",
    "4 இலக்கங்கள்": "4 digits",
    "அதிக மாறுபாடு": "High contrast",
    "அலுவலக நேரம்": "Office hours",
    "அலுவலகம் அமைந்துள்ள இடத்தின் வரைபடம்": "Map showing the office location",
    "எ.கா: 2500000": "e.g. 2500000",
    "எ.கா: SRO-2026-1042": "e.g. SRO-2026-1042",
    "எ.கா: திருமணப் பதிவு — மணமக்கள் இருவரும் வருவார்கள்": "e.g. Marriage registration — both bride and groom will attend",
    "என்ன நடந்தது என்பதைச் சுருக்கமாக எழுதுங்கள்": "Briefly describe what happened",
    "எழுத்து அளவு குறை": "Decrease text size",
    "எழுத்து அளவு கூட்டு": "Increase text size",
    "மாணிக்கம் பத்திர எழுத்தகம் சின்னம்": "Maanikkam Pathira Ezhuthagam logo",
    "சேவை வகைகள்": "Service categories",
    "சேவையைத் தேடுங்கள்… எ.கா: திருமணப் பதிவு, வில்லங்கம்": "Search a service… e.g. marriage registration, encumbrance",
    "முதன்மை மெனு": "Main menu",
    "முழுப் பெயர்": "Full name",
    "மூடு": "Close",
    "மெனுவைத் திற": "Open menu"
  };

  const ATTR_NAMES = ["placeholder", "title", "aria-label", "alt"];

  /* preserve original text per node */
  const origText = new WeakMap();
  const origAttr = new WeakMap();

  const norm = (s) => s.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

  function applyText() {
    const en = lang() === "en";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest("script, style")) continue;
      if (!origText.has(node)) origText.set(node, node.nodeValue);
      const orig = origText.get(node);
      if (!norm(orig)) continue;
      if (!en) {
        if (node.nodeValue !== orig) node.nodeValue = orig;
        continue;
      }
      const hit = DICT[norm(orig)];
      if (!hit) continue;
      const lead = (/^\s*/.exec(orig) || [""])[0];
      const trail = (/\s*$/.exec(orig) || [""])[0];
      node.nodeValue = lead + hit + trail;
    }
  }

  function applyAttrs() {
    const en = lang() === "en";
    document.querySelectorAll("[placeholder], [title], [aria-label], [alt]").forEach((el) => {
      if (!origAttr.has(el)) {
        const snap = {};
        ATTR_NAMES.forEach((a) => { if (el.hasAttribute(a)) snap[a] = el.getAttribute(a); });
        origAttr.set(el, snap);
      }
      const snap = origAttr.get(el);
      ATTR_NAMES.forEach((a) => {
        if (!(a in snap)) return;
        const orig = snap[a];
        const hit = en ? ATTRS[norm(orig)] : null;
        el.setAttribute(a, hit || orig);
      });
    });
  }

  function updateButton() {
    const btn = document.getElementById("langBtn");
    if (!btn) return;
    const en = lang() === "en";
    btn.textContent = en ? "தமிழ்" : "English";
    btn.title = en ? "தமிழுக்கு மாற்று" : "Switch to English";
    btn.setAttribute("aria-label", btn.title);
  }

  function apply() {
    document.documentElement.lang = lang();
    const titleTa = document.body && document.body.dataset.titleTa;
    const titleEn = document.body && document.body.dataset.titleEn;
    if (titleTa && titleEn) document.title = lang() === "en" ? titleEn : titleTa;
    applyText();
    applyAttrs();
    updateButton();
  }

  function setLang(next) {
    try { localStorage.setItem(KEY, next); } catch {}
    apply();
    if (typeof window.SRO_RENDER === "function") window.SRO_RENDER();
    apply();
  }

  document.addEventListener("DOMContentLoaded", () => {
    apply();
    const btn = document.getElementById("langBtn");
    if (btn) btn.addEventListener("click", () => setLang(lang() === "en" ? "ta" : "en"));
  });

  window.I18N = { lang, t: (ta, en) => (lang() === "en" ? en : ta), apply, setLang };
})();
