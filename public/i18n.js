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
    "🖨️ அச்சிடு": "🖨️ Print",
    "கடைசி புதுப்பிப்பு: 17 டிசம்பர் 2026": "Last updated: 17 December 2026",
    "மாணிக்கம் பத்திர எழுத்தகம் உங்கள் தனியுரிமையை மதிக்கிறது. இந்தக் கொள்கை, இந்த இணையதளம் மூலம் நாங்கள் சேகரிக்கும் தகவல், அதைப் பயன்படுத்தும் வழி மற்றும் உங்கள் உரிமைகளை விளக்குகிறது.": "Maanikkam Pathira Ezhuthagam respects your privacy. This policy explains what information we collect through this website, how we use it and your rights.",
    "நாங்கள் சேகரிக்கும் தகவல்": "Information we collect",
    "ஆன்லைன் முன்பதிவு செய்யும்போது: பெயர், கைபேசி எண், தேர்ந்தெடுத்த சேவை, தேதி, நேரம் மற்றும் நீங்கள் விருப்பமாக எழுதும் குறிப்பு. புகார் அளிக்கும்போது: பெயர், கைபேசி எண், புகார் வகை, விவரம் மற்றும் விருப்பமான பதிவு எண்.": "When you book online: name, mobile number, selected service, date, time and any note you choose to write. When you submit a grievance: name, mobile number, grievance type, details and an optional booking reference.",
    "அலுவலகம் சேவை வழங்கும்போது வாடிக்கையாளர் பெயர், கைபேசி எண் மற்றும் விருப்பமான மின்னஞ்சல் / முகவரியை மட்டும் சேமிக்கிறது. ஆதார் எண், கைவிரல் ரேகை, உயிரியல் தரவு, அசல் ஆவண ஸ்கேன் அல்லது வங்கிக் கணக்கு விவரங்களை இந்த இணையதளம் சேகரிக்காது.": "When the office provides a service, it stores only the customer name, mobile number and optional email or address. This website does not collect Aadhaar numbers, fingerprints, biometric data, original document scans or bank account details.",
    "இணையதளம் விளம்பரம், கணக்கெடுப்பு அல்லது கண்காணிப்புக் கருவிகளைப் பயன்படுத்துவதில்லை.": "The website does not use advertising, surveys or tracking tools.",
    "தகவலைப் பயன்படுத்தும் வழி": "How we use the information",
    "உங்கள் முன்பதிவு அல்லது புகாரைப் பதிவு செய்து உறுதிப்படுத்த.": "To record and confirm your booking or grievance.",
    "சேவைக்குத் தேவையான ஆவணங்களைத் தயார் செய்ய.": "To prepare the documents needed for the service.",
    "நிலை அறிதல் மற்றும் அலுவலகத் தொடர்புகளுக்கு.": "To check status and contact you about your service.",
    "சட்டத் தேவைகளை நிறைவேற்ற.": "To meet legal requirements.",
    "குக்கீகள்": "Cookies",
    "இணையதளம் செயல்படக் குக்கீகள் தேவையில்லை. நிர்வாகி உள்நுழைவு மட்டுமே பாதுகாப்பான, HttpOnly குக்கீகளைப் பயன்படுத்துகிறது. இந்தக் குக்கீகளை பொது பயனர்கள் பார்க்க முடியாது.": "The website does not need cookies to work. Only the admin sign-in uses secure HttpOnly cookies. Public users cannot read these cookies.",
    "தகவல் பாதுகாப்பு": "Data security",
    "தகவல் Supabase செர்வரில் சேமிக்கப்படுகிறது. அணுகல் கட்டுப்பாடு (Row Level Security) மற்றும் பங்கு அடிப்படையிலான அனுமதி பயன்படுத்தப்படுகிறது. அலுவலக ஊழியர்கள் தேவையான அளவே தகவலைப் பார்க்க முடியும்.": "Data is stored on Supabase servers. Access control (Row Level Security) and role-based permissions are used. Office staff can see only the information they need.",
    "தகவலைப் பகிர்தல்": "Sharing of information",
    "நாங்கள் உங்கள் தகவலை விற்கவோ வாடகைக்கு விடவோ மாட்டோம். சேவைக்குத் தேவையான அரசு அலுவலகத்திற்கு மட்டுமே, உங்கள் வேண்டுகோளின் அடிப்படையில், தேவையான தகவல் வழங்கப்படும். சட்டப்படி கேட்கப்பட்டால் மட்டுமே அதிகாரிகளுக்கு வழங்குவோம்.": "We do not sell or rent your information. We give the needed information only to the government office required for the service, based on your request. We give information to authorities only when required by law.",
    "தகவல் வைத்திருக்கும் காலம்": "How long we keep information",
    "முன்பதிவு மற்றும் சேவைப் பதிவுகள் அலுவலகத் தேவைக்காகவும் சட்டத் தேவைக்காகவும் வைக்கப்படும். தேவையற்ற தகவலை அலுவலகம் நீக்கும்.": "Booking and service records are kept for office needs and legal needs. The office removes information that is no longer needed.",
    "உங்கள் உரிமைகள்": "Your rights",
    "உங்கள் தகவலைப் பார்க்க, திருத்த அல்லது நீக்க அலுவலகத்தைத் தொடர்பு கொள்ளவும். அதிகாரப்பூர்வ அரசுப் பதிவுகளுக்கு அரசு அலுவலகத்தையே தொடர்பு கொள்ளவும்.": "Contact the office to see, correct or remove your information. For official government records, contact the government office directly.",
    "குழந்தைகள்": "Children",
    "18 வயதுக்கு குறைவானவர்களின் தகவலை பெற்றோர் அல்லது பாதுகாவலர் மூலம் மட்டுமே சேமிக்க வேண்டும்.": "Information about people under 18 years must be stored only through a parent or guardian.",
    "இந்தக் கொள்கையில் மாற்றம்": "Changes to this policy",
    "இந்தக் கொள்கை மாறினால் இந்தப் பக்கம் புதுப்பிக்கப்படும். முக்கிய மாற்றங்கள் அலுவலகத்திலும் அறிவிக்கப்படும்.": "If this policy changes, this page will be updated. Major changes will also be announced at the office.",
    "தனியுரிமை குறித்த கேள்விகளுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும்: தொலைபேசி 97513 07063. மின்னஞ்சல் விவரம் தொடர்பு பக்கத்தில் உள்ளது.": "For privacy questions, contact the office: phone 97513 07063. Email details are on the contact page.",
    "அனைவரும் எளிதாகப் பயன்படுத்தக்கூடிய இணையதளத்தை உருவாக்க நாங்கள் முயற்சிக்கிறோம். தமிழ் மற்றும் ஆங்கிலம் இரண்டிலும் தகவல் கிடைக்கிறது.": "We try to make the website easy for everyone to use. Information is available in both Tamil and English.",
    "இணையதளத்தில் உள்ள வசதிகள்": "Features on this website",
    "விசைப்பலகை மூலம் அனைத்து இணைப்புகள், பொத்தான்கள் மற்றும் படிவங்களையும் பயன்படுத்தலாம்.": "All links, buttons and forms can be used with the keyboard.",
    "முதன்மை உள்ளடக்கத்திற்குச் செல்ல “skip link” உள்ளது.": "A skip link goes to the main content.",
    "எழுத்து அளவை மாற்ற அ− / அ+ பொத்தான்கள் உள்ளன.": "The A− / A+ buttons change the text size.",
    "அதிக மாறுபாட்டை இயக்க ◐ பொத்தான் உள்ளது.": "The ◐ button turns on high contrast.",
    "தமிழ் / English மொழி மாற்றம் உள்ளது.": "There is a Tamil / English language switch.",
    "படிவங்கள் மற்றும் பிழைச் செய்திகள் திரை வாசிப்பான்களுக்கு ஏற்ற ARIA குறிச்சொற்களைப் பயன்படுத்துகின்றன.": "Forms and error messages use ARIA labels for screen readers.",
    "பக்கங்கள் கைபேசி, டேப்லெட் மற்றும் கணினியில் பொருந்தும் வகையில் உள்ளன.": "Pages fit mobile, tablet and computer screens.",
    "அறியப்பட்ட வரம்புகள்": "Known limitations",
    "PDF படிவங்களைப் படிக்க PDF வாசிப்பான் தேவைப்படலாம்.": "A PDF reader may be needed to read the PDF forms.",
    "வரைபடம் Google Maps இணைப்பு வழியாகத் திறக்கிறது; அது வெளி இணையதளம்.": "The map opens through a Google Maps link; it is an external website.",
    "எழுத்துருக்கள் Google Fonts மூலம் ஏற்றப்படுகின்றன; இணையம் இல்லாதபோது கணினியின் எழுத்துரு பயன்படும்.": "Fonts are loaded from Google Fonts; without internet, the computer font is used.",
    "பழைய உலாவிகளில் சில வடிவமைப்புகள் வேறுபடலாம்.": "Some layouts may look different in older browsers.",
    "உதவி தேவைப்பட்டால்": "If you need help",
    "அணுகல்தன்மைப் பிரச்சினை இருந்தால் அலுவலகத்தைத் தொடர்பு கொள்ளவும்: தொலைபேசி 97513 07063. உங்கள் கருத்தை அலுவலகத்தில் தெரிவிக்கலாம்.": "If you have an accessibility problem, contact the office: phone 97513 07063. You can share your feedback at the office.",
    "இந்த இணையதளத்தைப் பயன்படுத்துவதன் மூலம் கீழே உள்ள விதிமுறைகளை ஏற்கிறீர்கள். இணையதளம் மாணிக்கம் பத்திர எழுத்தகம் என்ற தனியார் ஆவண உதவி அலுவலகத்திற்குச் சொந்தமானது.": "By using this website, you accept the terms below. The website belongs to Maanikkam Pathira Ezhuthagam, a private documentation assistance office.",
    "தனியார் அலுவலகம்": "Private office",
    "இது அரசு இணையதளம் அல்ல. இது எந்த அரசு துறையுடனும் இணைக்கப்படவில்லை. அரசுப் பணிகளுக்கு அதிகாரப்பூர்வ அரசு அலுவலகங்களையே அணுகவும்.": "This is not a government website. It is not connected to any government department. For government work, contact official government offices directly.",
    "ஆன்லைன் முன்பதிவு ஒரு கோரிக்கை மட்டுமே. உங்கள் நேரம் உறுதி செய்யப்படும் வரை முன்பதிவு உறுதியாகாது. அலுவலகம் முன்பதிவை மாற்றவோ ரத்து செய்யவோ உரிமை உண்டு. ஆன்லைன் முன்பதிவுக்குக் கட்டணம் இல்லை.": "An online booking is only a request. The booking is not confirmed until your time is confirmed. The office may change or cancel a booking. Online booking is free.",
    "அரசுக் கட்டணம் மற்றும் அலுவலகச் சேவைக் கட்டணம் தனித்தனி. இணையதளத்தில் காட்டப்படும் கட்டணம் தகவல் நோக்கத்திற்கு மட்டுமே; இறுதித் தொகை அலுவலகத்தில் உறுதி செய்யப்படும். இணையதளத்தில் பணம் செலுத்தும் வசதி இல்லை. இணையத்தில் பணம் கேட்டால் அது மோசடி; 14476 எண்ணில் புகார் செய்யலாம்.": "Government fees and office service charges are separate. Fees shown on the website are for information only; the final amount is confirmed at the office. There is no online payment on the website. If anyone asks for money online, it is a fraud; report it on 14476.",
    "உங்கள் பொறுப்பு": "Your responsibility",
    "சரியான பெயர், கைபேசி எண் மற்றும் விவரங்களை மட்டுமே வழங்க வேண்டும். தவறான தகவல் அல்லது மற்றவரின் அடையாளத்தைப் பயன்படுத்துவது தடைசெய்யப்பட்டுள்ளது. உங்கள் பதிவு எண்ணைப் பாதுகாப்பாக வைக்கவும்.": "Give only your correct name, mobile number and details. False information or using another person's identity is not allowed. Keep your booking reference safe.",
    "தகவலின் துல்லியம்": "Accuracy of information",
    "சேவைகள், கட்டணம், நேரம் மற்றும் அலுவலக விடுமுறைகள் மாறலாம். சமீபத்திய தகவலுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும். இணையதளத் தகவலில் பிழை இருந்தால் அலுவலகம் திருத்த முயற்சிக்கும்.": "Services, fees, timing and office holidays can change. Contact the office for the latest information. If website information is wrong, the office will try to correct it.",
    "புகார்கள் ரகசியமாகக் கையாளப்படும். பொதுவாக 15 வேலை நாட்களில் பதில் வழங்கப்படும். அவசரப் புகார்களுக்கு அலுவலகத்தை நேரில் தொடர்பு கொள்ளவும்.": "Grievances are handled in confidence. A reply is usually given within 15 working days. For urgent grievances, contact the office in person.",
    "வெளி இணைப்புகள்": "External links",
    "இந்த இணையதளத்தில் உள்ள வெளி இணைப்புகள் (எ.கா: Google Maps) மூன்றாம் தரப்பு தளங்கள். அவற்றின் விதிமுறைகள் அவற்றுக்கே பொருந்தும்.": "External links on this website (for example Google Maps) are third-party sites. Their own terms apply to them.",
    "பொறுப்பு வரம்பு": "Limitation of liability",
    "இணையதளம் கிடைக்காமல் போவது, தொழில்நுட்பப் பிழை அல்லது தகவல் தாமதம் ஆகியவற்றால் ஏற்படும் நேரடி அல்லது மறைமுக இழப்புக்கு அலுவலகம் பொறுப்பாகாது. இருப்பினும் உங்கள் குறையை விரைவாகத் தீர்க்க முயற்சிக்கும்.": "The office is not liable for direct or indirect loss caused by the website being unavailable, a technical error or a delay in information. However, it will try to solve your issue quickly.",
    "அறிவுசார் சொத்து": "Intellectual property",
    "இந்த இணையதளத்தின் உள்ளடக்கம், பெயர், சின்னம் மற்றும் வடிவமைப்பு மாணிக்கம் பத்திர எழுத்தகத்திற்குச் சொந்தமானது. அனுமதி இல்லாமல் பயன்படுத்தக் கூடாது.": "The content, name, logo and design of this website belong to Maanikkam Pathira Ezhuthagam. Do not use them without permission.",
    "சட்டம்": "Law",
    "இந்த விதிமுறைகள் இந்தியச் சட்டத்திற்கும் தமிழ்நாடு நீதிமன்றங்களுக்கும் உட்பட்டவை.": "These terms are subject to Indian law and the courts of Tamil Nadu.",
    "மாற்றங்கள்": "Changes",
    "இந்த விதிமுறைகள் எப்போது வேண்டுமானாலும் புதுப்பிக்கப்படலாம். புதுப்பிப்பு தேதி இந்தப் பக்கத்தில் காட்டப்படும்.": "These terms may be updated at any time. The update date is shown on this page.",
    "கேள்விகளுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும்: தொலைபேசி 97513 07063. மின்னஞ்சல் விவரம் தொடர்பு பக்கத்தில் உள்ளது.": "For questions, contact the office: phone 97513 07063. Email details are on the contact page."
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
