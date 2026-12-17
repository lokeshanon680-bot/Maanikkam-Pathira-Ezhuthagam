/* ============================================================
   மாணிக்கம் பத்திர எழுத்தகம் — site logic
   ============================================================ */

const SERVICES = [
  {
    id: "sale",
    cat: "property",
    icon: "🏠",
    name: "விற்பனைப் பத்திரப் பதிவு",
    en: "Sale Deed Registration",
    desc: "நிலம், வீடு, அடுக்குமாடி கட்டிடம் விற்பனைப் பத்திரத்தைப் பதிவு செய்தல்.",
    fee: "சொத்து மதிப்பின் 7% முத்திரைத் தாள் + 4% பதிவுக் கட்டணம்",
    time: "3–5 வேலை நாட்கள்",
    docs: [
      "விற்பனைப் பத்திரம் (முத்திரைத் தாளில்)",
      "சொத்தின் அசல் பட்டா / சிட்டா",
      "கடந்த 30 ஆண்டு ஆவணங்கள் (EC, தாய்ப் பத்திரம்)",
      "வில்லங்கச் சான்றிதழ் (EC)",
      "இரு தரப்பு ஆதார் அட்டை நகல்",
      "இரு தரப்பு புகைப்படம் (2)",
      "சொத்து வரி ரசீது, மின் கட்டண ரசீது"
    ]
  },
  {
    id: "gift",
    cat: "property",
    icon: "🎁",
    name: "தானப் பத்திரம்",
    en: "Gift Deed",
    desc: "குடும்ப உறுப்பினர்களுக்கு சொத்தை தானமாக வழங்கிப் பதிவு செய்தல்.",
    fee: "முத்திரைத் தாள் 7% + பதிவுக் கட்டணம் 4%",
    time: "3–5 வேலை நாட்கள்",
    docs: [
      "தானப் பத்திரம் (முத்திரைத் தாளில்)",
      "தானம் வழங்குபவர் மற்றும் பெறுபவரின் ஆதார்",
      "உறவு சான்றிதழ் (குடும்ப அட்டை / பிறப்புச் சான்று)",
      "சொத்து ஆவணங்கள் மற்றும் EC",
      "பட்டா / சிட்டா நகல்",
      "இரு தரப்பு புகைப்படம்"
    ]
  },
  {
    id: "marriage",
    cat: "civil",
    icon: "💍",
    name: "திருமணப் பதிவு",
    en: "Marriage Registration",
    desc: "தமிழ்நாடு திருமணப் பதிவுச் சட்டம் 2009ன் கீழ் திருமணத்தைப் பதிவு செய்தல்.",
    fee: "₹1,000 (தாமதக் கட்டணம் தனி)",
    time: "அதே நாள் முதல் 7 நாட்கள்",
    docs: [
      "திருமண அழைப்பிதழ்",
      "மணமகன் & மணமகள் ஆதார் அட்டை",
      "இருவரின் பிறப்புச் சான்றிதழ்",
      "இருவரின் பாஸ்போர்ட் அளவு புகைப்படம் (4)",
      "இருவரின் கூட்டுப் புகைப்படம் (2)",
      "3 சாட்சிகள் ஆதார் நகல்",
      "மணமகனுக்கு 21, மணமகளுக்கு 18 வயது நிறைந்திருக்க வேண்டும்"
    ]
  },
  {
    id: "birth",
    cat: "civil",
    icon: "👶",
    name: "பிறப்புப் பதிவு",
    en: "Birth Registration",
    desc: "பிறந்த 21 நாட்களுக்குள் பிறப்பைப் பதிவு செய்தல் மற்றும் சான்றிதழ் பெறுதல்.",
    fee: "₹0 (21 நாட்களுக்குள்) · தாமதம் ₹2,000 வரை",
    time: "அதே நாள்",
    docs: [
      "மருத்துவமனை பிறப்பு அறிக்கை",
      "பெற்றோர் ஆதார் அட்டை",
      "திருமணப் பதிவுச் சான்றிதழ் (இருந்தால்)",
      "குடும்ப அட்டை நகல்"
    ]
  },
  {
    id: "death",
    cat: "civil",
    icon: "🕯️",
    name: "இறப்புப் பதிவு",
    en: "Death Registration",
    desc: "இறப்பைப் பதிவு செய்து இறப்புச் சான்றிதழ் பெறுதல்.",
    fee: "₹0 (21 நாட்களுக்குள்) · தாமதம் ₹2,000 வரை",
    time: "அதே நாள்",
    docs: [
      "மருத்துவமனை இறப்பு அறிக்கை / மருத்துவர் சான்று",
      "இறந்தவரின் ஆதார் அட்டை",
      "விண்ணப்பதாரர் ஆதார் அட்டை",
      "குடும்ப அட்டை நகல்"
    ]
  },
  {
    id: "ec",
    cat: "certificate",
    icon: "📜",
    name: "வில்லங்கச் சான்றிதழ் (EC)",
    en: "Encumbrance Certificate",
    desc: "சொத்தின் மீது கடன், வில்லங்கம் உள்ளதா என்பதை அறியும் சான்றிதழ்.",
    fee: "₹100 + ஆண்டுக்கு கூடுதல் கட்டணம்",
    time: "1–3 வேலை நாட்கள்",
    docs: [
      "சொத்தின் பட்டா / சிட்டா எண்",
      "தொடக்க ஆவணம் அல்லது முந்தைய பத்திர நகல்",
      "விண்ணப்பதாரர் ஆதார் அட்டை",
      "சொத்து முகவரி விவரம்"
    ]
  },
  {
    id: "patta",
    cat: "certificate",
    icon: "🧾",
    name: "பட்டா மாற்றம்",
    en: "Patta Transfer",
    desc: "பத்திரப் பதிவின் பின் சொத்தின் உரிமையைப் பட்டாவில் மாற்றுதல்.",
    fee: "₹— (பதிவு அலுவலகம் மூலம் இலவசம்)",
    time: "15–30 வேலை நாட்கள்",
    docs: [
      "பதிவு செய்யப்பட்ட பத்திரம் நகல்",
      "பழைய பட்டா நகல்",
      "சொத்து வரி ரசீது",
      "விண்ணப்பதாரர் ஆதார் அட்டை",
      "வில்லங்கச் சான்றிதழ் (EC)"
    ]
  },
  {
    id: "lease",
    cat: "property",
    icon: "📄",
    name: "குத்தகைப் பத்திரம்",
    en: "Lease Deed",
    desc: "11 மாதங்களுக்கு மேற்பட்ட குத்தகை ஒப்பந்தங்களைப் பதிவு செய்தல்.",
    fee: "குத்தகைத் தொகை மற்றும் காலத்தின் அடிப்படையில்",
    time: "2–4 வேலை நாட்கள்",
    docs: [
      "குத்தகைப் பத்திரம்",
      "இரு தரப்பு ஆதார் அட்டை",
      "சொத்து உரிமை ஆவணம்",
      "இரு தரப்பு புகைப்படம்",
      "சாட்சிகள் ஆதார் நகல்"
    ]
  },
  {
    id: "will",
    cat: "property",
    icon: "🖋️",
    name: "உயில் (மரணசாசனம்) பதிவு",
    en: "Will Registration",
    desc: "உயிலைப் பாதுகாப்பாகப் பதிவு செய்து வைத்தல்.",
    fee: "₹1,000 + முத்திரைத் தாள்",
    time: "1–2 வேலை நாட்கள்",
    docs: [
      "உயில் ஆவணம் (முத்திரைத் தாளில்)",
      "உயில் எழுதியவரின் ஆதார்",
      "இரு சாட்சிகள் ஆதார் நகல்",
      "மருத்துவச் சான்றிதழ் (தேவைப்பட்டால்)"
    ]
  },
  {
    id: "power",
    cat: "property",
    icon: "🤝",
    name: "பொது அதிகாரப் பத்திரம்",
    en: "Power of Attorney",
    desc: "மற்றொருவருக்கு சொத்து நிர்வாக அதிகாரம் வழங்கிப் பதிவு செய்தல்.",
    fee: "₹1,000 – ₹5,000 (வகையைப் பொறுத்து)",
    time: "2–4 வேலை நாட்கள்",
    docs: [
      "அதிகாரப் பத்திரம் (முத்திரைத் தாளில்)",
      "வழங்குபவர் & பெறுபவர் ஆதார்",
      "இரு தரப்பு புகைப்படம்",
      "சொத்து ஆவணம் / EC",
      "சாட்சிகள் ஆதார் நகல்"
    ]
  },
  {
    id: "partition",
    cat: "property",
    icon: "🧮",
    name: "பங்குப் பிரிவுப் பத்திரம்",
    en: "Partition Deed",
    desc: "கூட்டுக் குடும்பச் சொத்தை உறுப்பினர்களிடையே பிரித்துப் பதிவு செய்தல்.",
    fee: "சொத்து மதிப்பின் அடிப்படையில் முத்திரைத் தாள்",
    time: "3–7 வேலை நாட்கள்",
    docs: [
      "பங்குப் பிரிவுப் பத்திரம்",
      "அனைத்து உறுப்பினர்களின் ஆதார்",
      "குடும்ப அட்டை / உறவு சான்று",
      "சொத்து ஆவணங்கள், பட்டா",
      "EC சான்றிதழ்"
    ]
  },
  {
    id: "agreement",
    cat: "property",
    icon: "✍️",
    name: "விற்பனை ஒப்பந்தம்",
    en: "Agreement to Sale",
    desc: "விற்பனைக்கு முன் செய்யும் ஒப்பந்தத்தைப் பதிவு செய்தல்.",
    fee: "₹500 – ₹1,000 + முத்திரைத் தாள்",
    time: "1–3 வேலை நாட்கள்",
    docs: [
      "ஒப்பந்த ஆவணம்",
      "இரு தரப்பு ஆதார் அட்டை",
      "சொத்து ஆவணம் நகல்",
      "இரு தரப்பு புகைப்படம்"
    ]
  },
  {
    id: "firm",
    cat: "civil",
    icon: "🏢",
    name: "நிறுவனப் பதிவு",
    en: "Firm Registration",
    desc: "கூட்டாண்மை நிறுவனங்களை இந்தியக் கூட்டாண்மைச் சட்டத்தின் கீழ் பதிவு செய்தல்.",
    fee: "₹1,000 – ₹3,000",
    time: "7–15 வேலை நாட்கள்",
    docs: [
      "கூட்டாண்மை ஒப்பந்தப் பத்திரம்",
      "உறுப்பினர்கள் ஆதார் & பான்",
      "நிறுவன முகவரி சான்று",
      "உறுப்பினர்கள் புகைப்படம்"
    ]
  },
  {
    id: "society",
    cat: "civil",
    icon: "🏘️",
    name: "சங்கப் பதிவு",
    en: "Society Registration",
    desc: "சமூக நலச் சங்கங்களைத் தமிழ்நாடு சங்கப் பதிவுச் சட்டத்தின் கீழ் பதிவு செய்தல்.",
    fee: "₹1,000 – ₹5,000",
    time: "15–30 வேலை நாட்கள்",
    docs: [
      "சங்க நிர்வாக விதிகள் (Bye-laws)",
      "நிறுவனர் உறுப்பினர்கள் ஆதார்",
      "சங்கக் கூட்ட நடவடிக்கைக் குறிப்புகள்",
      "முகவரி சான்று"
    ]
  },
  {
    id: "chit",
    cat: "civil",
    icon: "💰",
    name: "சீட்டுப் பதிவு",
    en: "Chit Registration",
    desc: "சீட்டு நிறுவனங்களையும் சீட்டுகளையும் பதிவு செய்தல்.",
    fee: "சீட்டுத் தொகையின் அடிப்படையில்",
    time: "7–15 வேலை நாட்கள்",
    docs: [
      "சீட்டு விதிமுறைகள்",
      "நிறுவனப் பதிவுச் சான்று",
      "உறுப்பினர்கள் விவரம்",
      "வங்கிக் கணக்கு விவரம்"
    ]
  },
  {
    id: "copy",
    cat: "certificate",
    icon: "🔍",
    name: "ஆவண நகல் பெறுதல்",
    en: "Certified Copy of Document",
    desc: "ஏற்கனவே பதிவு செய்யப்பட்ட ஆவணத்தின் சான்றளிக்கப்பட்ட நகல்.",
    fee: "பக்கத்திற்கு ₹— + தேடல் கட்டணம்",
    time: "3–7 வேலை நாட்கள்",
    docs: [
      "ஆவண எண் மற்றும் ஆண்டு",
      "விண்ணப்பதாரர் ஆதார் அட்டை",
      "உரிமை சான்று / காரணம்",
      "விண்ணப்பப் படிவம்"
    ]
  },
  {
    id: "search",
    cat: "certificate",
    icon: "🗂️",
    name: "ஆவணத் தேடல்",
    en: "Document Search",
    desc: "பெயர் அல்லது சொத்து விவரத்தின் மூலம் பதிவு ஆவணங்களைத் தேடுதல்.",
    fee: "ஆண்டுக்கு ₹— (தேடல் கட்டணம்)",
    time: "1–3 வேலை நாட்கள்",
    docs: [
      "தேட வேண்டிய பெயர் / சொத்து விவரம்",
      "கால அளவு (ஆண்டுகள்)",
      "விண்ணப்பதாரர் ஆதார் அட்டை"
    ]
  },
  {
    id: "valuation",
    cat: "certificate",
    icon: "📊",
    name: "சொத்து மதிப்பீட்டுச் சான்று",
    en: "Property Valuation Certificate",
    desc: "பதிவு அலுவலகத்தின் மதிப்பீட்டின்படி சொத்தின் மதிப்புச் சான்று.",
    fee: "₹500 – ₹2,000",
    time: "5–10 வேலை நாட்கள்",
    docs: [
      "சொத்து ஆவணம்",
      "பட்டா / சிட்டா",
      "சொத்து வரி ரசீது",
      "விண்ணப்பதாரர் ஆதார் அட்டை"
    ]
  }
];

const CATEGORIES = [
  { id: "all", label: "அனைத்தும்" },
  { id: "property", label: "சொத்துப் பத்திரங்கள்" },
  { id: "civil", label: "குடிமைப் பதிவுகள்" },
  { id: "certificate", label: "சான்றிதழ்கள்" }
];

const NOTICES = [
  { date: "10 டிச 2026", title: "திருமணப் பதிவுக்கு ஆன்லைன் முன்பதிவு தொடக்கம்", body: "மணமக்கள் இருவரும் ஆதார் மற்றும் புகைப்படத்துடன் வர வேண்டும். தினமும் 30 முன்பதிவுகள் மட்டும்." },
  { date: "05 டிச 2026", title: "டிசம்பர் 25 – கிறிஸ்துமஸ் விடுமுறை", body: "அலுவலகம் முழுவதும் மூடப்பட்டிருக்கும். அவசரப் பதிவுகளுக்கு உதவி எண்ணைத் தொடர்பு கொள்ளவும்." },
  { date: "28 நவ 2026", title: "இ-சேவை மையம் மூலம் EC பெறலாம்", body: "தமிழ்நாடு இ-சேவை மையங்களில் வில்லங்கச் சான்றிதழுக்கு விண்ணப்பிக்கலாம்." },
  { date: "20 நவ 2026", title: "புதிய முத்திரைத் தாள் விகிதம் அமலுக்கு வந்தது", body: "சொத்து வகை மற்றும் மண்டலத்தின் அடிப்படையில் கட்டணம் மாறுபடும். அலுவலக அறிவிப்புப் பலகையைப் பார்க்கவும்." }
];

const FORMS = [
  { name: "திருமணப் பதிவு விண்ணப்பம்", code: "Form-I", file: "assets/forms/form-i-marriage.pdf", size: "PDF · 66 KB" },
  { name: "பிறப்புப் பதிவு விண்ணப்பம்", code: "Form-II", file: "assets/forms/form-ii-birth.pdf", size: "PDF · 64 KB" },
  { name: "இறப்புப் பதிவு விண்ணப்பம்", code: "Form-III", file: "assets/forms/form-iii-death.pdf", size: "PDF · 62 KB" },
  { name: "வில்லங்கச் சான்றிதழ் விண்ணப்பம்", code: "Form-EC", file: "assets/forms/form-ec.pdf", size: "PDF · 63 KB" },
  { name: "பட்டா மாற்ற விண்ணப்பம்", code: "Form-PT", file: "assets/forms/form-pt.pdf", size: "PDF · 62 KB" },
  { name: "ஆவண நகல் கோரும் விண்ணப்பம்", code: "Form-CC", file: "assets/forms/form-cc.pdf", size: "PDF · 62 KB" },
  { name: "ஆவணத் தேடல் விண்ணப்பம்", code: "Form-DS", file: "assets/forms/form-ds.pdf", size: "PDF · 60 KB" },
  { name: "புகார் படிவம்", code: "Form-GR", file: "assets/forms/form-gr.pdf", size: "PDF · 62 KB" }
];

const FAQS = [
  {
    q: "திருமணப் பதிவுக்கு இருவரும் நேரில் வர வேண்டுமா?",
    a: "ஆம். மணமகன், மணமகள் மற்றும் 3 சாட்சிகள் நேரில் வர வேண்டும். வெளிநாட்டில் இருந்தால் வெளிநாட்டு அரசு அலுவலகத்தில் அத்தாட்சிப்படுத்திய படிவம் ஏற்கப்படும்."
  },
  {
    q: "பிறப்புப் பதிவை எத்தனை நாட்களுக்குள் செய்ய வேண்டும்?",
    a: "பிறந்த 21 நாட்களுக்குள் பதிவு செய்தால் கட்டணம் இல்லை. அதற்குப் பின் தாமதக் கட்டணம் செலுத்த வேண்டும். 1 வருடத்திற்குப் பின் நீதிமன்ற உத்தரவு தேவைப்படலாம்."
  },
  {
    q: "இணையத்தில் முன்பதிவு செய்தால் கட்டணம் செலுத்த வேண்டுமா?",
    a: "முன்பதிவு இலவசம். உண்மையான பதிவுக் கட்டணம் அலுவலகத்தில் மட்டுமே செலுத்த வேண்டும். இணையத்தில் பணம் கேட்டால் அது மோசடி."
  },
  {
    q: "என்னென்ன ஆவணங்களைக் கொண்டு வர வேண்டும்?",
    a: "ஒவ்வொரு சேவைக்கும் தேவையான ஆவணங்கள் “சேவைகள்” பகுதியில் பட்டியலிடப்பட்டுள்ளன. அசல் மற்றும் 2 நகல்கள் கொண்டு வருவது நல்லது."
  },
  {
    q: "வில்லங்கச் சான்றிதழ் எவ்வளவு காலம் செல்லுபடியாகும்?",
    a: "EC பொதுவாக 6 மாதங்கள் வரை பயன்படுத்தப்படுகிறது. வங்கிக் கடனுக்கு 3 மாதத்திற்குள் பெற்ற EC கேட்கப்படலாம்."
  },
  {
    q: "இடைத்தரகர் இல்லாமல் நானே விண்ணப்பிக்கலாமா?",
    a: "ஆம். நேரடியாக அலுவலகம் வந்து விண்ணப்பிக்கலாம். இடைத்தரகர் தேவை இல்லை. லஞ்சம் கேட்டால் 14476 எண்ணில் புகார் செய்யலாம்."
  }
];

/* ---------------- English content ---------------- */
const EN = {
  categories: { all: "All", property: "Property Deeds", civil: "Civil Registrations", certificate: "Certificates" },
  services: {
    sale: {
      desc: "Register the sale deed of land, a house or an apartment.",
      fee: "7% stamp duty on property value + 4% registration fee",
      time: "3–5 working days",
      docs: ["Sale deed on stamp paper", "Original patta / chitta of the property", "Documents of the last 30 years (EC, parent deed)", "Encumbrance certificate (EC)", "Aadhaar copies of both parties", "Photos of both parties (2)", "Property tax receipt and electricity bill receipt"]
    },
    gift: {
      desc: "Register a gift of property to family members.",
      fee: "7% stamp duty + 4% registration fee",
      time: "3–5 working days",
      docs: ["Gift deed on stamp paper", "Aadhaar of the donor and the receiver", "Relationship proof (family card / birth certificate)", "Property documents and EC", "Patta / chitta copy", "Photos of both parties"]
    },
    marriage: {
      desc: "Register a marriage under the Tamil Nadu Registration of Marriages Act, 2009.",
      fee: "₹1,000 (late fee extra)",
      time: "Same day to 7 days",
      docs: ["Wedding invitation", "Aadhaar of the groom and the bride", "Birth certificates of both", "Passport size photos of both (4)", "Joint photo of both (2)", "Aadhaar copies of 3 witnesses", "The groom must be 21 and the bride 18 or older"]
    },
    birth: {
      desc: "Register a birth within 21 days and get the certificate.",
      fee: "₹0 (within 21 days) · late fee up to ₹2,000",
      time: "Same day",
      docs: ["Hospital birth report", "Aadhaar of the parents", "Marriage registration certificate (if any)", "Family card copy"]
    },
    death: {
      desc: "Register a death and get the death certificate.",
      fee: "₹0 (within 21 days) · late fee up to ₹2,000",
      time: "Same day",
      docs: ["Hospital death report / doctor's certificate", "Aadhaar of the deceased", "Aadhaar of the applicant", "Family card copy"]
    },
    ec: {
      desc: "Certificate that shows any loan or encumbrance on the property.",
      fee: "₹100 + extra fee for each year",
      time: "1–3 working days",
      docs: ["Patta / chitta number of the property", "Starting document or a copy of the earlier deed", "Aadhaar of the applicant", "Property address details"]
    },
    patta: {
      desc: "Change the ownership in the patta after the deed is registered.",
      fee: "₹— (free through the registration office)",
      time: "15–30 working days",
      docs: ["Copy of the registered deed", "Old patta copy", "Property tax receipt", "Aadhaar of the applicant", "Encumbrance certificate (EC)"]
    },
    lease: {
      desc: "Register lease agreements for 11 months or more.",
      fee: "Based on the lease amount and period",
      time: "2–4 working days",
      docs: ["Lease deed", "Aadhaar of both parties", "Property ownership document", "Photos of both parties", "Aadhaar copies of the witnesses"]
    },
    will: {
      desc: "Register a will and keep it safe.",
      fee: "₹1,000 + stamp paper",
      time: "1–2 working days",
      docs: ["Will document (on stamp paper)", "Aadhaar of the person making the will", "Aadhaar copies of two witnesses", "Medical certificate (if needed)"]
    },
    power: {
      desc: "Register a power of attorney that gives property rights to another person.",
      fee: "₹1,000 – ₹5,000 (depends on the type)",
      time: "2–4 working days",
      docs: ["Power of attorney (on stamp paper)", "Aadhaar of the giver and the receiver", "Photos of both parties", "Property document / EC", "Aadhaar copies of the witnesses"]
    },
    partition: {
      desc: "Register the division of joint family property between members.",
      fee: "Stamp duty based on the property value",
      time: "3–7 working days",
      docs: ["Partition deed", "Aadhaar of all members", "Family card / relationship proof", "Property documents, patta", "EC certificate"]
    },
    agreement: {
      desc: "Register an agreement made before the sale.",
      fee: "₹500 – ₹1,000 + stamp paper",
      time: "1–3 working days",
      docs: ["Agreement document", "Aadhaar of both parties", "Copy of the property document", "Photos of both parties"]
    },
    firm: {
      desc: "Register partnership firms under the Indian Partnership Act.",
      fee: "₹1,000 – ₹3,000",
      time: "7–15 working days",
      docs: ["Partnership deed", "Aadhaar and PAN of the partners", "Proof of the firm address", "Photos of the partners"]
    },
    society: {
      desc: "Register social welfare societies under the Tamil Nadu Societies Registration Act.",
      fee: "₹1,000 – ₹5,000",
      time: "15–30 working days",
      docs: ["Society bye-laws", "Aadhaar of the founder members", "Minutes of the society meeting", "Address proof"]
    },
    chit: {
      desc: "Register chit companies and chits.",
      fee: "Based on the chit amount",
      time: "7–15 working days",
      docs: ["Chit rules", "Company registration certificate", "Details of the members", "Bank account details"]
    },
    copy: {
      desc: "Certified copy of a document that is already registered.",
      fee: "₹— per page + search fee",
      time: "3–7 working days",
      docs: ["Document number and year", "Aadhaar of the applicant", "Proof of right / reason", "Application form"]
    },
    search: {
      desc: "Search registered documents by name or property details.",
      fee: "₹— per year (search fee)",
      time: "1–3 working days",
      docs: ["Name / property details to search", "Period (years)", "Aadhaar of the applicant"]
    },
    valuation: {
      desc: "Certificate of the property value as assessed by the registration office.",
      fee: "₹500 – ₹2,000",
      time: "5–10 working days",
      docs: ["Property document", "Patta / chitta", "Property tax receipt", "Aadhaar of the applicant"]
    }
  },
  notices: [
    { date: "10 Dec 2026", title: "Online booking opened for marriage registration", body: "The bride and the groom must come with Aadhaar and photos. Only 30 bookings per day." },
    { date: "05 Dec 2026", title: "25 December – Christmas holiday", body: "The whole office will be closed. For urgent registrations, call the helpline." },
    { date: "28 Nov 2026", title: "Get EC through e-Sevai centres", body: "You can apply for an encumbrance certificate at Tamil Nadu e-Sevai centres." },
    { date: "20 Nov 2026", title: "New stamp duty rate in effect", body: "The fee changes with the property type and the zone. See the notice board in the office." }
  ],
  forms: ["Marriage Registration Application", "Birth Registration Application", "Death Registration Application", "Encumbrance Certificate Application", "Patta Transfer Application", "Certified Copy Application", "Document Search Application", "Grievance Form"],
  faqs: [
    { q: "Must both persons come in person for marriage registration?", a: "Yes. The groom, the bride and 3 witnesses must come in person. If they are abroad, a form attested by the foreign government office is accepted." },
    { q: "Within how many days must a birth be registered?", a: "There is no fee if the birth is registered within 21 days. After that, a late fee applies. After 1 year, a court order may be needed." },
    { q: "Do I pay a fee when I book online?", a: "Booking is free. The registration fee is paid only at the office. If someone asks for money online, it is a fraud." },
    { q: "Which documents must I bring?", a: "The documents needed for each service are listed in the “Services” section. Bring the originals and 2 copies." },
    { q: "How long is an encumbrance certificate valid?", a: "An EC is usually used for up to 6 months. For a bank loan, an EC obtained within 3 months may be asked for." },
    { q: "Can I apply myself without a middleman?", a: "Yes. You can come to the office and apply directly. No middleman is needed. If a bribe is demanded, complain on 14476." }
  ],
  status: { "உறுதிசெய்யப்பட்டது": "Confirmed" }
};

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const today = new Date();
const dateStr = (d) => d.toLocaleDateString("ta-IN", { day: "2-digit", month: "short", year: "numeric" });
const isEn = () => (window.I18N ? I18N.lang() === "en" : false);
const t = (ta, en) => (isEn() ? en : ta);
const svcName = (s) => (isEn() ? s.en : s.name);
const svcDesc = (s) => (isEn() ? (s.enDesc || (EN.services[s.id] && EN.services[s.id].desc) || s.desc) : s.desc);
const svcTime = (s) => (isEn() ? (s.enTime || (EN.services[s.id] && EN.services[s.id].time) || s.time) : s.time);
const svcFee = (s) => (isEn() ? (s.enFee || (EN.services[s.id] && EN.services[s.id].fee) || s.fee) : s.fee);
const svcDocs = (s) => (isEn() ? (s.enDocs || (EN.services[s.id] && EN.services[s.id].docs) || s.docs) : s.docs);

/* live services from /api/services (active services only) */
let liveServices = null;
let liveServicesErr = null;
function activeServices() { return liveServices || SERVICES; }
function mapApiService(s) {
  const base = SERVICES.find((x) => x.id === s.code) || {};
  return {
    id: s.code, code: s.code, cat: s.category, icon: base.icon || "📄",
    name: s.name_ta || "", en: s.name_en || "",
    desc: s.description_ta || "", enDesc: s.description_en || "",
    fee: s.government_fee_ta || "", enFee: s.government_fee_en || "",
    time: s.processing_ta || "", enTime: s.processing_en || "",
    docs: Array.isArray(s.documents_ta) ? s.documents_ta : [],
    enDocs: Array.isArray(s.documents_en) ? s.documents_en : [],
  };
}
async function initLiveServices() {
  if (!$("#serviceGrid") && !$("#feeService")) return;
  try {
    const d = await api("/api/services");
    liveServices = (d.services || []).map(mapApiService);
    liveServicesErr = null;
  } catch (e) {
    liveServices = [];
    liveServicesErr = e.code || "SERVER_ERROR";
  }
  renderServices();
  renderServiceOptions();
}
async function initContactPage() {
  const row = $("#contactEmailRow");
  if (!row) return;
  try {
    const d = await api("/api/office");
    const email = d.office && d.office.email;
    if (!email) return;
    const a = $("#contactEmail");
    if (a) { a.textContent = email; a.href = "mailto:" + email; }
    row.hidden = false;
  } catch {}
}
const fmtDate = (d) => d.toLocaleDateString(isEn() ? "en-IN" : "ta-IN", { day: "2-digit", month: "short", year: "numeric" });
const statusLabel = (s) => (isEn() ? EN.status[s] || s : s);
const M = window.MPE;
const api = (path, opts) => M.api(path, opts);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* form messages: keep the last state so a language switch can repaint it */
function paintMsg(el) {
  if (!el) return;
  const st = el._mp;
  if (!st || !st.kind) { el.className = "form-msg"; el.textContent = ""; return; }
  if (st.kind === "ok") {
    el.className = "form-msg ok";
    el.textContent = st.text ? (isEn() ? st.text.en : st.text.ta) : t("வெற்றி!", "Done!");
  } else {
    el.className = "form-msg err";
    el.textContent = st.text ? (isEn() ? st.text.en : st.text.ta) : (isEn() ? "⚠️ " : "⚠️ ") + M.errText(st.code);
  }
}
function setMsg(el, kind, code, text) {
  if (!el) return;
  el._mp = kind ? { kind, code: code || null, text: text || null } : null;
  paintMsg(el);
}
function paintAllMsgs() {
  ["#bookMsg", "#statusMsg", "#grievMsg"].forEach((sel) => { const el = $(sel); if (el && el._mp) paintMsg(el); });
}
function setLoading(btn, on, text) {
  if (!btn) return;
  if (on) {
    btn.dataset.label = btn.textContent;
    btn.disabled = true;
    btn.textContent = text || t("காத்திருக்கவும்…", "Please wait…");
  } else {
    btn.disabled = false;
    if (btn.dataset.label) btn.textContent = btn.dataset.label;
  }
}

/* ---------------- header tools ---------------- */
const on = (sel, ev, fn) => {
  const el = $(sel);
  if (el) el.addEventListener(ev, fn);
};
on("#fontInc", "click", () => {
  document.documentElement.classList.remove("small");
  document.documentElement.classList.add("big");
});
on("#fontDec", "click", () => {
  document.documentElement.classList.remove("big");
  document.documentElement.classList.add("small");
});
on("#contrastBtn", "click", () => {
  document.documentElement.classList.toggle("hc");
});
$$("#nav a").forEach((a) => a.addEventListener("click", () => {
  const nav = $("#nav");
  if (nav) nav.classList.remove("open");
}));

/* ---------------- services ---------------- */
let activeCat = "all";
let query = "";

function renderFilters() {
  if (!$("#filters")) return;
  $("#filters").innerHTML = CATEGORIES.map(
    (c) => `<button class="chip ${c.id === activeCat ? "active" : ""}" data-cat="${c.id}" role="tab" aria-selected="${c.id === activeCat}">${t(c.label, EN.categories[c.id])}</button>`
  ).join("");
  $$("#filters .chip").forEach((b) => b.addEventListener("click", () => {
    activeCat = b.dataset.cat;
    query = "";
    renderFilters();
    renderServices();
  }));
}

function svcMatches(s) {
  const okCat = activeCat === "all" || s.cat === activeCat;
  const q = query.trim().toLowerCase();
  const okQ = !q || (s.name + " " + s.en + " " + s.desc + " " + s.id).toLowerCase().includes(q);
  return okCat && okQ;
}

function renderServices() {
  if (!$("#serviceGrid")) return;
  const emptyMsg = $("#emptyMsg");
  const setEmpty = (text, show) => {
    if (!emptyMsg) return;
    if (text) emptyMsg.textContent = text;
    emptyMsg.hidden = !show;
  };
  if (liveServices === null) {
    $("#serviceGrid").innerHTML = "";
    setEmpty(t("ஏற்றுகிறது…", "Loading…"), true);
    return;
  }
  if (liveServicesErr) {
    $("#serviceGrid").innerHTML = "";
    setEmpty(M.errText(liveServicesErr), true);
    return;
  }
  const list = activeServices().filter(svcMatches);
  $("#serviceGrid").innerHTML = list.map((s) => `
    <article class="svc">
      <div class="ico" aria-hidden="true">${s.icon}</div>
      <h3>${svcName(s)}</h3>
      <p>${svcDesc(s)}</p>
      <div class="meta"><span>⏱ ${svcTime(s)}</span></div>
      <button class="link" data-detail="${s.id}" aria-label="${t(s.name + " விவரங்களைப் பார்", "View details of " + s.en)}">${t("விவரங்கள் & ஆவணங்கள் →", "Details & documents →")}</button>
    </article>`).join("");
  setEmpty(t("தேடலுக்கு ஏற்ற சேவை கிடைக்கவில்லை. வேறு சொல்லை முயற்சிக்கவும்.", "No service matches your search. Try another word."), list.length === 0);
  $$("#serviceGrid .link").forEach((b) => b.addEventListener("click", () => openDetail(b.dataset.detail)));
}

on("#heroSearch", "submit", (e) => {
  e.preventDefault();
  const q = $("#searchInput").value.trim();
  location.href = "services.html" + (q ? "?q=" + encodeURIComponent(q) : "");
});

/* search word passed from the home page */
const qParam = new URLSearchParams(location.search).get("q");
if (qParam && $("#serviceGrid")) {
  query = qParam;
  if ($("#searchInput")) $("#searchInput").value = qParam;
}

/* ---------------- modal ---------------- */
let lastFocus = null;
function openDetail(id) {
  const s = activeServices().find((x) => x.id === id);
  if (!s || !$("#modal")) return;
  lastFocus = document.activeElement;
  $("#modalBody").innerHTML = `
    <h2 id="modalTitle">${s.icon} ${svcName(s)}</h2>
    <p class="muted" style="margin-top:-6px">${isEn() ? s.name : s.en}</p>
    <p>${svcDesc(s)}</p>
    <div class="modal-kv">
      <span>⏱ ${svcTime(s)}</span>
      <span>💰 ${svcFee(s)}</span>
    </div>
    <h3>${t("தேவையான ஆவணங்கள்", "Required documents")}</h3>
    <ul class="doc-list">${svcDocs(s).map((d) => `<li>${d}</li>`).join("")}</ul>
    <button class="btn btn-primary" type="button" id="bookFromModal">${t("இந்தச் சேவைக்கு முன்பதிவு செய்", "Book this service")}</button>`;
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
  $("#modalClose").focus();
  $("#bookFromModal").addEventListener("click", () => {
    location.href = "booking.html?service=" + encodeURIComponent(s.id);
  });
}
function closeModal() {
  $("#modal").hidden = true;
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
on("#modalClose", "click", closeModal);
on("#modal", "click", (e) => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", (e) => {
  const modal = $("#modal");
  if (e.key === "Escape" && modal && !modal.hidden) closeModal();
});

/* ---------------- fee calculator ---------------- */
const feeSelect = $("#feeService");

function renderServiceOptions() {
  if (!feeSelect) return;
  if (liveServices === null) {
    feeSelect.disabled = true;
    feeSelect.innerHTML = `<option value="">${esc(t("ஏற்றுகிறது…", "Loading…"))}</option>`;
    return;
  }
  if (liveServicesErr) {
    feeSelect.disabled = true;
    feeSelect.innerHTML = `<option value="">${esc(M.errText(liveServicesErr))}</option>`;
    return;
  }
  const feeVal = feeSelect.value;
  feeSelect.disabled = false;
  feeSelect.innerHTML = activeServices().map((s) => `<option value="${esc(s.id)}">${esc(svcName(s))}</option>`).join("");
  if (feeVal && activeServices().some((s) => s.id === feeVal)) feeSelect.value = feeVal;
}

const RATES = {
  sale:    { stamp: 0.07, reg: 0.04, needValue: true },
  gift:    { stamp: 0.07, reg: 0.04, needValue: true },
  partition: { stamp: 0.04, reg: 0.02, needValue: true },
  lease:   { stamp: 0.01, reg: 0.01, needValue: true },
  agreement: { stamp: 0.01, reg: 0.01, needValue: true }
};

function inr(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

on("#feeForm", "submit", (e) => {
  e.preventDefault();
  const id = feeSelect.value;
  const s = activeServices().find((x) => x.id === id);
  const rate = RATES[id];
  const value = Number($("#feeValue").value) || 0;
  const urban = $("#feeType").value === "urban";
  const box = $("#feeResult");

  if (!s) {
    box.innerHTML = `<h3>${t("மதிப்பீடு", "Estimate")}</h3><p class="form-msg err" style="margin:0">${esc(M.errText(liveServicesErr || "SERVICE_NOT_FOUND"))}</p>`;
    return;
  }

  if (rate) {
    if (value <= 0) {
      box.innerHTML = `<h3>${t("மதிப்பீடு", "Estimate")}</h3><p class="form-msg err" style="margin:0">${t("சொத்தின் மதிப்பை உள்ளிடவும்.", "Enter the property value.")}</p>`;
      return;
    }
    const stamp = value * rate.stamp * (urban ? 1.1 : 1);
    const reg = value * rate.reg;
    const total = stamp + reg;
    box.innerHTML = `
      <h3>${t("மதிப்பீடு", "Estimate")} — ${svcName(s)}</h3>
      <div class="fee-row"><span>${t("சொத்தின் மதிப்பு", "Property value")}</span><b>${inr(value)}</b></div>
      <div class="fee-row"><span>${t("முத்திரைத் தாள்", "Stamp duty")} (${(rate.stamp * 100).toFixed(0)}%${urban ? t(" + நகர்ப்புறம்", " + urban") : ""})</span><b>${inr(stamp)}</b></div>
      <div class="fee-row"><span>${t("பதிவுக் கட்டணம்", "Registration fee")} (${(rate.reg * 100).toFixed(0)}%)</span><b>${inr(reg)}</b></div>
      <div class="fee-row total"><span>${t("மொத்தம் (தோராயம்)", "Total (approx.)")}</span><b>${inr(total)}</b></div>
      <p class="small muted" style="margin-top:10px">${t("இது தோராயமான கணக்கு மட்டுமே. இறுதி தொகையை அலுவலகத்தில் உறுதிப்படுத்தவும்.", "This is an approximate calculation only. Confirm the final amount at the office.")}</p>`;
  } else {
    box.innerHTML = `
      <h3>${t("மதிப்பீடு", "Estimate")} — ${svcName(s)}</h3>
      <p><b>${t("கட்டணம்:", "Fee:")}</b> ${svcFee(s)}</p>
      <p class="small muted">${t("இந்தச் சேவைக்கு நிலையான கட்டணம் உள்ளது. மேலும் விவரங்களுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும்.", "This service has a fixed fee. Contact the office for more details.")}</p>`;
  }
});

/* ---------------- booking ---------------- */
const RECENT_KEY = "mpe_recent_bookings";
let apiServices = [];
let bookServiceInit = false;
let slotHintText = null;
let lastTicket = null;
let idem = null;

function getRecent() {
  try {
    const a = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(a) ? a.filter((x) => x && typeof x.reference === "string") : [];
  } catch { return []; }
}
function saveRecent(item) {
  const list = getRecent().filter((x) => x.reference !== item.reference);
  list.unshift(item);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 10))); } catch {}
}
function paintHint() {
  const hint = $("#slotHint");
  if (hint) hint.textContent = slotHintText ? t(slotHintText.ta, slotHintText.en) : "";
}
function repaintBookingSelect() {
  const bkSel = $("#bkService");
  if (!bkSel || !apiServices.length) return;
  const val = bkSel.value;
  bkSel.innerHTML = `<option value="">${esc(t("சேவையைத் தேர்ந்தெடுக்கவும்", "Select a service"))}</option>` +
    apiServices.map((s) => `<option value="${esc(s.code)}">${esc(isEn() ? s.name_en : s.name_ta)}</option>`).join("");
  bkSel.value = val;
}
async function initBookingPage() {
  const bkSel = $("#bkService");
  const dateInput = $("#bkDate");
  if (!bkSel) return;
  bookServiceInit = true;
  try {
    const d = await api("/api/services");
    apiServices = d.services || [];
  } catch (e) {
    apiServices = [];
    setMsg($("#bookMsg"), "err", e.code);
  }
  if (!apiServices.length) {
    bkSel.disabled = true;
    bkSel.innerHTML = `<option value="">${esc(t("சேவை இல்லை", "No service available"))}</option>`;
  } else {
    bkSel.disabled = false;
    const wanted = (new URLSearchParams(location.search).get("service") || bkSel.value || "").toLowerCase();
    bkSel.innerHTML = `<option value="">${esc(t("சேவையைத் தேர்ந்தெடுக்கவும்", "Select a service"))}</option>` +
      apiServices.map((s) => `<option value="${esc(s.code)}">${esc(isEn() ? s.name_en : s.name_ta)}</option>`).join("");
    if (wanted && apiServices.some((s) => s.code === wanted)) bkSel.value = wanted;
  }
  if (dateInput) {
    try {
      const off = await api("/api/office");
      const o = off.office || {};
      const notice = Number.isInteger(o.booking_notice_days) ? o.booking_notice_days : 1;
      const max = Number.isInteger(o.max_days_ahead) ? o.max_days_ahead : 30;
      dateInput.min = M.istToday(notice);
      dateInput.max = M.istToday(max);
    } catch {
      dateInput.min = M.istToday(1);
      dateInput.max = M.istToday(30);
    }
  }
  if (dateInput && dateInput.value) loadSlots();
}
async function loadSlots() {
  const sel = $("#bkSlot");
  const dateInput = $("#bkDate");
  if (!sel || !dateInput) return;
  const date = dateInput.value;
  slotHintText = null;
  paintHint();
  if (!date) {
    sel.disabled = true;
    sel.innerHTML = `<option value="">${esc(t("முதலில் தேதியைத் தேர்ந்தெடுக்கவும்", "Choose a date first"))}</option>`;
    return;
  }
  sel.disabled = true;
  sel.innerHTML = `<option value="">${esc(t("ஏற்றுகிறது…", "Loading…"))}</option>`;
  try {
    const d = await api("/api/slots", { method: "POST", body: { date } });
    if (!d.is_open) {
      sel.innerHTML = `<option value="">${esc(t("அன்று முன்பதிவு இல்லை", "No booking on that day"))}</option>`;
      slotHintText = { ta: "இந்த நாளில் அலுவலகம் மூடப்பட்டுள்ளது அல்லது முன்பதிவு தொடங்கவில்லை. வேறு தேதியைத் தேர்ந்தெடுக்கவும்.", en: "The office is closed or booking is not open for this date. Pick another date." };
      paintHint();
      return;
    }
    const open = (d.slots || []).filter((s) => s.remaining > 0);
    if (!open.length) {
      sel.innerHTML = `<option value="">${esc(t("அனைத்து நேரங்களும் நிரம்பியுள்ளன", "All slots are full"))}</option>`;
      slotHintText = { ta: "இந்த நாளில் அனைத்து நேரங்களும் நிரம்பியுள்ளன. வேறு தேதியைத் தேர்ந்தெடுக்கவும்.", en: "All slots are full on this date. Pick another date." };
      paintHint();
      return;
    }
    sel.disabled = false;
    sel.innerHTML = `<option value="">${esc(t("தேர்ந்தெடுக்கவும்", "Select"))}</option>` +
      open.map((s) => `<option value="${esc(s.slot)}">${esc(s.slot)} · ${esc(t("மீதம்", "left"))}: ${esc(s.remaining)}</option>`).join("");
  } catch (e) {
    sel.innerHTML = `<option value="">${esc(M.errText(e.code))}</option>`;
  }
}
function paintTicket() {
  const box = $("#ticketBox");
  if (!box || !lastTicket) return;
  const d = lastTicket;
  const svc = isEn() ? (d.service_en || "") : (d.service_ta || "");
  $("#ticketToken").textContent = d.reference;
  $("#ticketList").innerHTML = `
    <li><b>${esc(t("பெயர்:", "Name:"))}</b> ${esc(d.name || "")}</li>
    <li><b>${esc(t("சேவை:", "Service:"))}</b> ${esc(svc)}</li>
    <li><b>${esc(t("தேதி:", "Date:"))}</b> ${esc(M.fmtDate(d.date))}</li>
    <li><b>${esc(t("நேரம்:", "Time:"))}</b> ${esc(d.slot)}</li>
    <li><b>${esc(t("நிலை:", "Status:"))}</b> ${esc(M.bookingStatus(d.status || "received"))}</li>
    <li><b>${esc(t("இடம்:", "Place:"))}</b> ${esc(t("மாணிக்கம் பத்திர எழுத்தகம், கள்ளக்குறிச்சி", "Maanikkam Pathira Ezhuthagam, Kallakurichi"))}</li>`;
  const link = $("#ticketTrack");
  if (link) link.href = "status.html?ref=" + encodeURIComponent(d.reference);
}
function renderMyBookings() {
  const el = $("#myBookings");
  if (!el) return;
  const list = getRecent();
  if (!list.length) {
    el.innerHTML = `<li class="muted">${esc(t("இன்னும் முன்பதிவு இல்லை.", "No bookings yet."))}</li>`;
    return;
  }
  el.innerHTML = list.map((b) => {
    const svc = isEn() ? (b.service_en || "") : (b.service_ta || "");
    return `<li><span><a href="status.html?ref=${encodeURIComponent(b.reference)}"><b>${esc(b.reference)}</b></a><br><span class="muted">${esc(svc)} · ${esc(M.fmtDate(b.date))} · ${esc(b.slot)}</span></span>
      <span class="status-badge" style="align-self:center">${esc(M.bookingStatus(b.status || "received"))}</span></li>`;
  }).join("");
}
on("#bookForm", "submit", async (e) => {
  e.preventDefault();
  const name = $("#bkName").value.trim();
  const phone = $("#bkPhone").value.trim();
  const service = $("#bkService").value;
  const date = $("#bkDate").value;
  const slot = $("#bkSlot").value;
  const note = $("#bkNote").value.trim();
  const msg = $("#bookMsg");
  const btn = $("#bookBtn");

  if (name.length < 3) return setMsg(msg, "err", "CLIENT_NAME");
  if (!/^[6-9]\d{9}$/.test(phone)) return setMsg(msg, "err", "CLIENT_PHONE");
  if (!service) return setMsg(msg, "err", "CLIENT_SERVICE");
  if (!date) return setMsg(msg, "err", "CLIENT_DATE");
  if (!slot) return setMsg(msg, "err", "CLIENT_SLOT");

  const body = { name, phone, service_code: service, date, slot, note: note || null };
  const bodyKey = JSON.stringify(body);
  if (!idem || idem.key !== bodyKey) {
    idem = { key: bodyKey, value: "web-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10) };
  }
  setLoading(btn, true, t("சமர்ப்பிக்கிறது…", "Submitting…"));
  setMsg(msg, "", "");
  try {
    const d = await api("/api/bookings", { method: "POST", body: { ...body, idempotency: idem.value } });
    idem = null;
    lastTicket = { ...d, name };
    saveRecent({ reference: d.reference, service_ta: d.service_ta || "", service_en: d.service_en || "", date: d.date, slot: d.slot, status: d.status || "received" });
    paintTicket();
    $("#ticketBox").hidden = false;
    renderMyBookings();
    setMsg(msg, "ok", null, d.duplicate
      ? { ta: `✅ இந்த முன்பதிவு ஏற்கனவே உள்ளது. பதிவு எண்: ${d.reference}`, en: `✅ This booking already exists. Reference: ${d.reference}` }
      : { ta: "✅ முன்பதிவு பெறப்பட்டது. கீழே உள்ள பதிவு எண்ணைச் சேமிக்கவும்.", en: "✅ Booking received. Save the reference number shown below." });
    $("#bookForm").reset();
    $("#bkSlot").disabled = true;
    $("#bkSlot").innerHTML = `<option value="">${esc(t("முதலில் தேதியைத் தேர்ந்தெடுக்கவும்", "Choose a date first"))}</option>`;
    slotHintText = null;
    paintHint();
    if (bookServiceInit) repaintBookingSelect();
    $("#ticketBox").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (err) {
    setMsg(msg, "err", err.code);
    if (err.code === "SLOT_FULL") loadSlots();
  } finally {
    setLoading(btn, false);
  }
});
on("#bkDate", "change", loadSlots);
on("#bkService", "change", () => setMsg($("#bookMsg"), "", ""));
on("#ticketPrint", "click", () => window.print());
on("#clearBookings", "click", () => {
  if (!getRecent().length) return;
  if (confirm(t("இந்தச் சாதனத்தின் சமீபத்திய முன்பதிவுகள் பட்டியலை அழிக்கவா? (அலுவலகப் பதிவுகள் அழிக்கப்படாது.)", "Clear the recent bookings list on this device? (Office records are not deleted.)"))) {
    try { localStorage.removeItem(RECENT_KEY); } catch {}
    renderMyBookings();
  }
});

/* ---------------- status ---------------- */
let lastTrack = null;
let statusErr = null;
const TRACK_STEPS = [
  { key: "received", ta: "பெறப்பட்டது", en: "Received" },
  { key: "pending_confirmation", ta: "சரிபார்ப்பு", en: "Checking" },
  { key: "confirmed", ta: "உறுதிசெய்தது", en: "Confirmed" },
  { key: "in_progress", ta: "நடைபெறுகிறது", en: "In progress" },
  { key: "documents_preparation", ta: "ஆவணம்", en: "Documents" },
  { key: "ready_for_collection", ta: "தயார்", en: "Ready" },
  { key: "completed", ta: "நிறைவு", en: "Completed" },
];
function renderStatusResult() {
  const box = $("#statusResult");
  const msg = $("#statusMsg");
  if (!box) return;
  if (!lastTrack && !statusErr) {
    box.hidden = true;
    box.innerHTML = "";
    return;
  }
  if (statusErr) {
    setMsg(msg, "err", statusErr);
    box.hidden = true;
    box.innerHTML = "";
    return;
  }
  box.hidden = false;
  setMsg(msg, "", "");
  const d = lastTrack;
  const idx = TRACK_STEPS.findIndex((st) => st.key === d.status);
  const svc = isEn() ? d.service_en : d.service_ta;
  const instr = isEn() ? d.instructions_en : d.instructions_ta;
  box.innerHTML = `
    <h3 style="margin-top:0">${esc(d.reference)} <span class="status-badge">${esc(M.bookingStatus(d.status))}</span></h3>
    <div class="fee-row"><span>${esc(t("விண்ணப்பதாரர்", "Applicant"))}</span><b>${esc(t("பாதுகாப்பாக மறைக்கப்பட்டது", "Kept private"))}</b></div>
    <div class="fee-row"><span>${esc(t("சேவை", "Service"))}</span><b>${esc(svc)}</b></div>
    <div class="fee-row"><span>${esc(t("முன்பதிவு தேதி", "Booked date"))}</span><b>${esc(M.fmtDate(d.date))} · ${esc(d.slot)}</b></div>
    <div class="fee-row"><span>${esc(t("பதிவு செய்த நேரம்", "Booked on"))}</span><b>${esc(M.fmtDateTime(d.booked_on))}</b></div>
    ${idx >= 0 ? `<div class="track">${TRACK_STEPS.map((st, i) => `<div class="${i < idx ? "done" : i === idx ? "now" : ""}">${esc(t(st.ta, st.en))}</div>`).join("")}</div>` : `<p class="small muted" style="margin-top:12px">${esc(t("இந்த முன்பதிவு ரத்து செய்யப்பட்டுள்ளது. மேலும் தகவலுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும்.", "This booking is cancelled. Contact the office for more details."))}</p>`}
    ${instr ? `<p class="small muted" style="margin:14px 0 0"><b>${esc(t("குறிப்பு:", "Note:"))}</b> ${esc(instr)}</p>` : ""}
    <p class="small muted" style="margin:10px 0 0">${esc(t("மேலும் தகவலுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும்.", "Contact the office for more information."))}</p>`;
}
on("#statusForm", "submit", async (e) => {
  e.preventDefault();
  const ref = $("#statusRef").value.trim().toUpperCase();
  const last4 = $("#statusLast4").value.trim();
  const msg = $("#statusMsg");
  const btn = $("#statusBtn");
  if (!/^MPE-[A-F0-9]{12}$/.test(ref)) { lastTrack = null; statusErr = "CLIENT_REF"; renderStatusResult(); return; }
  if (!/^[0-9]{4}$/.test(last4)) { lastTrack = null; statusErr = "CLIENT_LAST4"; renderStatusResult(); return; }
  setLoading(btn, true, t("தேடுகிறது…", "Checking…"));
  try {
    const d = await api("/api/track", { method: "POST", body: { reference: ref, last4 } });
    lastTrack = d;
    statusErr = null;
  } catch (err) {
    lastTrack = null;
    statusErr = err.code;
  } finally {
    setLoading(btn, false);
  }
  renderStatusResult();
  const box = $("#statusResult");
  if (box && !box.hidden) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
});
const refParam = new URLSearchParams(location.search).get("ref");
if (refParam && $("#statusRef")) $("#statusRef").value = refParam.trim().toUpperCase();

/* ---------------- downloads ---------------- */
function renderDownloads() {
  if (!$("#downloadList")) return;
  $("#downloadList").innerHTML = FORMS.map((f, i) => `
  <div class="dl">
    <div class="file" aria-hidden="true">PDF</div>
    <div class="info"><b>${isEn() ? EN.forms[i] : f.name}</b><span>${f.code} · ${f.size}</span></div>
    <a href="${f.file}" download>${t("பதிவிறக்கம்", "Download")}</a>
  </div>`).join("");
}

/* ---------------- notices ---------------- */
function renderNotices() {
  if (!$("#noticeList")) return;
  const list = isEn() ? EN.notices : NOTICES;
  $("#noticeList").innerHTML = list.map((n) => `
  <li><span class="date">${n.date}</span><div><b>${n.title}</b><span class="n">${n.body}</span></div></li>`).join("");
}

/* ---------------- faq ---------------- */
function renderFaq() {
  if (!$("#faqList")) return;
  const list = isEn() ? EN.faqs : FAQS;
  $("#faqList").innerHTML = list.map((f, i) => `
  <details ${i === 0 ? "open" : ""}>
    <summary>${f.q}</summary>
    <p>${f.a}</p>
  </details>`).join("");
}

/* ---------------- grievance ---------------- */
let lastGriev = null;
function paintGrievResult() {
  const box = $("#grResult");
  if (!box) return;
  if (!lastGriev) { box.hidden = true; box.textContent = ""; return; }
  box.hidden = false;
  box.innerHTML = `<b>${esc(t("உங்கள் புகார் எண்:", "Your grievance number:"))}</b> <span class="ref">${esc(lastGriev.reference)}</span><br><span class="small">${esc(t("நிலை:", "Status:"))} ${esc(M.grievanceStatus(lastGriev.status))} · ${esc(t("15 வேலை நாட்களில் பதில் வழங்கப்படும். இந்த எண்ணைச் சேமித்து வைக்கவும்.", "You will get a reply within 15 working days. Save this number."))}</span>`;
}
on("#grievForm", "submit", async (e) => {
  e.preventDefault();
  const name = $("#grName").value.trim();
  const phone = $("#grPhone").value.trim();
  const category = $("#grType").value;
  const reference = $("#grRef").value.trim().toUpperCase();
  const message = $("#grMsg").value.trim();
  const msg = $("#grievMsg");
  const btn = $("#grievBtn");
  if (name.length < 3) return setMsg(msg, "err", "CLIENT_NAME");
  if (!/^[6-9]\d{9}$/.test(phone)) return setMsg(msg, "err", "CLIENT_PHONE");
  if (!category) return setMsg(msg, "err", "CLIENT_CATEGORY");
  if (reference && !/^MPE-[A-F0-9]{12}$/.test(reference)) return setMsg(msg, "err", "CLIENT_REF");
  if (message.length < 10) return setMsg(msg, "err", "CLIENT_MESSAGE");
  setLoading(btn, true, t("சமர்ப்பிக்கிறது…", "Submitting…"));
  setMsg(msg, "", "");
  try {
    const d = await api("/api/grievances", { method: "POST", body: { name, phone, category, message, reference: reference || null } });
    lastGriev = { reference: d.reference, status: d.status || "open" };
    setMsg(msg, "ok", null, { ta: "✅ புகார் பதிவு செய்யப்பட்டது.", en: "✅ Grievance registered." });
    paintGrievResult();
    $("#grievForm").reset();
  } catch (err) {
    setMsg(msg, "err", err.code);
  } finally {
    setLoading(btn, false);
  }
});
const grRefParam = new URLSearchParams(location.search).get("ref");
if (grRefParam && $("#grRef")) $("#grRef").value = grRefParam.trim().toUpperCase();

/* ---------------- init ---------------- */
function renderAll() {
  renderFilters();
  renderServices();
  renderServiceOptions();
  if (bookServiceInit) {
    repaintBookingSelect();
    paintHint();
    paintTicket();
  }
  renderMyBookings();
  renderDownloads();
  renderNotices();
  renderFaq();
  paintAllMsgs();
  renderStatusResult();
  paintGrievResult();
}
window.SRO_RENDER = renderAll;
if ($("#bkService")) initBookingPage();
if ($("#serviceGrid") || $("#feeService")) initLiveServices();
if ($("#contactEmailRow")) initContactPage();
renderAll();
