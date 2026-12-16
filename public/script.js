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
  { name: "திருமணப் பதிவு விண்ணப்பம்", code: "Form-I", size: "PDF · 240 KB" },
  { name: "பிறப்புப் பதிவு விண்ணப்பம்", code: "Form-II", size: "PDF · 180 KB" },
  { name: "இறப்புப் பதிவு விண்ணப்பம்", code: "Form-III", size: "PDF · 175 KB" },
  { name: "வில்லங்கச் சான்றிதழ் விண்ணப்பம்", code: "Form-EC", size: "PDF · 210 KB" },
  { name: "பட்டா மாற்ற விண்ணப்பம்", code: "Form-PT", size: "PDF · 195 KB" },
  { name: "ஆவண நகல் கோரும் விண்ணப்பம்", code: "Form-CC", size: "PDF · 160 KB" },
  { name: "ஆவணத் தேடல் விண்ணப்பம்", code: "Form-DS", size: "PDF · 150 KB" },
  { name: "புகார் படிவம்", code: "Form-GR", size: "PDF · 120 KB" }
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
const svcDesc = (s) => (isEn() ? EN.services[s.id].desc : s.desc);
const svcTime = (s) => (isEn() ? EN.services[s.id].time : s.time);
const svcFee = (s) => (isEn() ? EN.services[s.id].fee : s.fee);
const svcDocs = (s) => (isEn() ? EN.services[s.id].docs : s.docs);
const fmtDate = (d) => d.toLocaleDateString(isEn() ? "en-IN" : "ta-IN", { day: "2-digit", month: "short", year: "numeric" });
const statusLabel = (s) => (isEn() ? EN.status[s] || s : s);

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
  const list = SERVICES.filter(svcMatches);
  $("#serviceGrid").innerHTML = list.map((s) => `
    <article class="svc">
      <div class="ico" aria-hidden="true">${s.icon}</div>
      <h3>${svcName(s)}</h3>
      <p>${svcDesc(s)}</p>
      <div class="meta"><span>⏱ ${svcTime(s)}</span></div>
      <button class="link" data-detail="${s.id}" aria-label="${t(s.name + " விவரங்களைப் பார்", "View details of " + s.en)}">${t("விவரங்கள் & ஆவணங்கள் →", "Details & documents →")}</button>
    </article>`).join("");
  $("#emptyMsg").hidden = list.length > 0;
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
  const s = SERVICES.find((x) => x.id === id);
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
  const bkSel = $("#bkService");
  const options = SERVICES.map((s) => `<option value="${s.id}">${svcName(s)}</option>`).join("");
  if (feeSelect) {
    const feeVal = feeSelect.value;
    feeSelect.innerHTML = options;
    if (feeVal) feeSelect.value = feeVal;
  }
  if (bkSel) {
    const bkVal = bkSel.value;
    bkSel.innerHTML = `<option value="">${t("சேவையைத் தேர்ந்தெடுக்கவும்", "Select a service")}</option>` + options;
    if (bkVal) bkSel.value = bkVal;
  }
}
renderServiceOptions();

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
  const s = SERVICES.find((x) => x.id === id);
  const rate = RATES[id];
  const value = Number($("#feeValue").value) || 0;
  const urban = $("#feeType").value === "urban";
  const box = $("#feeResult");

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
const BOOK_KEY = "sro_bookings";
const minDate = new Date(Date.now() + 86400000);
if ($("#bkDate")) $("#bkDate").min = minDate.toISOString().split("T")[0];

/* service chosen on the services page */
const svcParam = new URLSearchParams(location.search).get("service");
if (svcParam && $("#bkService") && SERVICES.some((s) => s.id === svcParam)) {
  $("#bkService").value = svcParam;
}

function makeToken() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `SRO-${today.getFullYear()}-${n}`;
}

function renderMyBookings() {
  const list = store.get(BOOK_KEY, []);
  const el = $("#myBookings");
  if (!el) return;
  if (!list.length) {
    el.innerHTML = `<li class="muted">${t("இன்னும் முன்பதிவு இல்லை.", "No bookings yet.")}</li>`;
    return;
  }
  el.innerHTML = list.slice().reverse().map((b) => {
    const s = SERVICES.find((x) => x.id === b.service);
    return `<li><span><b>${b.token}</b><br><span class="muted">${s ? svcName(s) : ""} · ${b.date} · ${b.slot}</span></span>
      <span class="status-badge" style="align-self:center">${statusLabel(b.status)}</span></li>`;
  }).join("");
}

on("#bookForm", "submit", (e) => {
  e.preventDefault();
  const name = $("#bkName").value.trim();
  const phone = $("#bkPhone").value.trim();
  const service = $("#bkService").value;
  const date = $("#bkDate").value;
  const slot = $("#bkSlot").value;
  const msg = $("#bookMsg");

  const fail = (m) => { msg.className = "form-msg err"; msg.textContent = "⚠️ " + m; };

  if (name.length < 3) return fail(t("சரியான பெயரை உள்ளிடவும்.", "Enter a valid name."));
  if (!/^[6-9]\d{9}$/.test(phone)) return fail(t("10 இலக்க சரியான கைபேசி எண்ணை உள்ளிடவும்.", "Enter a valid 10-digit mobile number."));
  if (!service) return fail(t("சேவையைத் தேர்ந்தெடுக்கவும்.", "Select a service."));
  if (!date) return fail(t("தேதியைத் தேர்ந்தெடுக்கவும்.", "Select a date."));
  if (slot === "") return fail(t("நேரத்தைத் தேர்ந்தெடுக்கவும்.", "Select a time."));

  const booking = {
    token: makeToken(), name, phone, service, slot, status: "உறுதிசெய்யப்பட்டது",
    date: fmtDate(new Date(date + "T00:00:00")),
    note: $("#bkNote").value.trim(),
    created: new Date().toISOString()
  };
  const all = store.get(BOOK_KEY, []);
  all.push(booking);
  store.set(BOOK_KEY, all);

  msg.className = "form-msg ok";
  msg.textContent = t("✅ முன்பதிவு வெற்றி! கீழே டோக்கன் எண் உள்ளது.", "✅ Booking made! Your token number is below.");
  const s = SERVICES.find((x) => x.id === service);
  $("#ticketToken").textContent = booking.token;
  $("#ticketList").innerHTML = `
    <li><b>${t("பெயர்:", "Name:")}</b> ${name}</li>
    <li><b>${t("சேவை:", "Service:")}</b> ${s ? svcName(s) : service}</li>
    <li><b>${t("தேதி:", "Date:")}</b> ${booking.date}</li>
    <li><b>${t("நேரம்:", "Time:")}</b> ${slot}</li>
    <li><b>${t("இடம்:", "Place:")}</b> ${t("மாணிக்கம் பத்திர எழுத்தகம், கள்ளக்குறிச்சி", "Maanikkam Pathira Ezhuthagam, Kallakurichi")}</li>`;
  $("#ticketBox").hidden = false;
  $("#bookForm").reset();
  renderMyBookings();
  $("#ticketBox").scrollIntoView({ behavior: "smooth", block: "center" });
});

on("#ticketPrint", "click", () => window.print());
on("#clearBookings", "click", () => {
  if (!store.get(BOOK_KEY, []).length) return;
  if (confirm(t("உங்கள் அனைத்து முன்பதிவுகளையும் நீக்கவா?", "Remove all your bookings?"))) {
    store.set(BOOK_KEY, []);
    $("#ticketBox").hidden = true;
    renderMyBookings();
  }
});

/* ---------------- status ---------------- */
on("#statusForm", "submit", (e) => {
  e.preventDefault();
  const code = $("#statusToken").value.trim().toUpperCase();
  const box = $("#statusResult");
  const all = store.get(BOOK_KEY, []);
  const b = all.find((x) => x.token.toUpperCase() === code);
  box.hidden = false;

  if (!code) {
    box.innerHTML = `<p class="form-msg err" style="margin:0">${t("டோக்கன் எண்ணை உள்ளிடவும்.", "Enter a token number.")}</p>`;
    return;
  }
  if (!b) {
    box.innerHTML = `<p class="form-msg err" style="margin:0">${t("இந்த டோக்கன் எண் கிடைக்கவில்லை. சரியாக உள்ளிட்டீர்களா எனப் பார்க்கவும்.", "This token number was not found. Check that you typed it correctly.")}</p>
      <p class="small muted" style="margin-top:8px">${t("குறிப்பு: இந்த மாதிரி தளத்தில் உங்கள் browser-ல் முன்பதிவு செய்த டோக்கன்கள் மட்டுமே தெரியும்.", "Note: in this demo site, you can only see tokens booked in your own browser.")}</p>`;
    return;
  }
  const s = SERVICES.find((x) => x.id === b.service);
  box.innerHTML = `
    <h3 style="margin-top:0">${b.token} <span class="status-badge">${statusLabel(b.status)}</span></h3>
    <div class="fee-row"><span>${t("விண்ணப்பதாரர்", "Applicant")}</span><b>${b.name}</b></div>
    <div class="fee-row"><span>${t("சேவை", "Service")}</span><b>${s ? svcName(s) : b.service}</b></div>
    <div class="fee-row"><span>${t("முன்பதிவு தேதி", "Booked date")}</span><b>${b.date} · ${b.slot}</b></div>
    <div class="track">
      <div class="done">${t("விண்ணப்பம் பெறப்பட்டது", "Application received")}</div>
      <div class="done">${t("ஆவணம் சரிபார்ப்பு", "Document check")}</div>
      <div class="now">${t("பதிவு நடைபெறுகிறது", "Registration in progress")}</div>
      <div>${t("சான்று வழங்கப்பட்டது", "Certificate issued")}</div>
    </div>
    <p class="small muted" style="margin:14px 0 0">${t("மதிப்பிடப்பட்ட நிறைவு:", "Estimated completion:")} ${b.date}. ${t("மேலும் தகவலுக்கு அலுவலகத்தைத் தொடர்பு கொள்ளவும்.", "Contact the office for more information.")}</p>`;
});

/* ---------------- downloads ---------------- */
function renderDownloads() {
  if (!$("#downloadList")) return;
  $("#downloadList").innerHTML = FORMS.map((f, i) => `
  <div class="dl">
    <div class="file" aria-hidden="true">PDF</div>
    <div class="info"><b>${isEn() ? EN.forms[i] : f.name}</b><span>${f.code} · ${f.size}</span></div>
    <button type="button" data-form="${f.code}">${t("பதிவிறக்கம்", "Download")}</button>
  </div>`).join("");

  $$("#downloadList button").forEach((btn) => btn.addEventListener("click", () => {
    const f = FORMS.find((x) => x.code === btn.dataset.form);
    demoDownload(f);
    btn.textContent = t("✓ சேமிக்கப்பட்டது", "✓ Saved");
    setTimeout(() => (btn.textContent = t("பதிவிறக்கம்", "Download")), 2000);
  }));
}

function demoDownload(f) {
  const i = FORMS.indexOf(f);
  const name = isEn() ? EN.forms[i] : f.name;
  const text = isEn()
    ? `${name} (${f.code})\nMaanikkam Pathira Ezhuthagam, Kallakurichi\n\nThis is a sample form. Get the official government form from tnreginet.gov.in.\n\n1. Applicant name: ____________________\n2. Address: ____________________\n3. Aadhaar number: ____________________\n4. Mobile: ____________________\n5. Service details: ____________________\n\nSignature: ____________________\nDate: ____________________\n`
    : `${f.name} (${f.code})\nமாணிக்கம் பத்திர எழுத்தகம், கள்ளக்குறிச்சி\n\nஇது ஒரு மாதிரி படிவம். அதிகாரப்பூர்வ அரசுப் படிவத்தை tnreginet.gov.in இணையதளத்தில் பெறவும்.\n\n1. விண்ணப்பதாரர் பெயர்: ____________________\n2. முகவரி: ____________________\n3. ஆதார் எண்: ____________________\n4. கைபேசி: ____________________\n5. சேவை விவரம்: ____________________\n\nகையொப்பம்: ____________________\nதேதி: ____________________\n`;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = f.code + "-form.txt";
  a.click();
  URL.revokeObjectURL(a.href);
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
const GR_KEY = "sro_grievances";
on("#grievForm", "submit", (e) => {
  e.preventDefault();
  const name = $("#grName").value.trim();
  const phone = $("#grPhone").value.trim();
  const type = $("#grType").value;
  const text = $("#grMsg").value.trim();
  const msg = $("#grievMsg");
  const fail = (m) => { msg.className = "form-msg err"; msg.textContent = "⚠️ " + m; };

  if (name.length < 3) return fail(t("சரியான பெயரை உள்ளிடவும்.", "Enter a valid name."));
  if (!/^[6-9]\d{9}$/.test(phone)) return fail(t("10 இலக்க சரியான கைபேசி எண்ணை உள்ளிடவும்.", "Enter a valid 10-digit mobile number."));
  if (!type) return fail(t("புகார் வகையைத் தேர்ந்தெடுக்கவும்.", "Select a grievance type."));
  if (text.length < 10) return fail(t("புகார் விவரத்தைக் குறைந்தது 10 எழுத்துகளில் எழுதவும்.", "Write at least 10 characters about the grievance."));

  const id = "GR-" + today.getFullYear() + "-" + Math.floor(100 + Math.random() * 900);
  const all = store.get(GR_KEY, []);
  all.push({ id, name, phone, type, text, date: new Date().toISOString() });
  store.set(GR_KEY, all);

  msg.className = "form-msg ok";
  msg.textContent = t(`✅ புகார் பதிவு செய்யப்பட்டது. உங்கள் புகார் எண்: ${id}. 15 வேலை நாட்களில் பதில் வழங்கப்படும்.`, `✅ Grievance registered. Your grievance number is ${id}. You will get a reply within 15 working days.`);
  $("#grievForm").reset();
});

/* ---------------- init ---------------- */
function renderAll() {
  renderFilters();
  renderServices();
  renderServiceOptions();
  renderMyBookings();
  renderDownloads();
  renderNotices();
  renderFaq();
}
window.SRO_RENDER = renderAll;
renderAll();
