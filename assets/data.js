/* Urban Piercing: shared data for the website, app and admin.
   EVERY price and piece name here is SAMPLE. Replace from the admin page or edit this file.
   WhatsApp number is empty until the owner gives one. */
(function () {
  const P = (id, name, hi, spot, metal, price) => ({ id, name, hi, spot, metal, price, on: true });
  const DEFAULTS = {
    wa: "",
    catImg: {},
    slides: [
      { art: "hero", en: "We come to your door", hi: "हम आपके घर आते हैं", suben: "Piercing for men, women and children, across Delhi NCR.", subhi: "दिल्ली NCR में पुरुष, महिला और बच्चों के लिए पियर्सिंग।" },
      { art: "p03", en: "Choose your piece", hi: "अपना गहना चुनें", suben: "Gold, silver, steel and titanium, each with its own price.", subhi: "सोना, चाँदी, स्टील और टाइटेनियम, हर एक का अपना दाम।" },
      { art: "repair", en: "Repaired in front of you", hi: "मरम्मत आपके सामने", suben: "Your jewellery never leaves your sight.", subhi: "आपका गहना नज़र से दूर नहीं जाता।" }
    ],
    coupons: [
      { code: "FIRST10", en: "10% off your first visit, up to ₹200", hi: "पहली विज़िट पर 10% छूट, ₹200 तक", pct: 10, max: 200, flat: 0, min: 0, first: true, on: true },
      { code: "FAMILY150", en: "₹150 off when two or more get pierced", hi: "दो या ज़्यादा पियर्सिंग पर ₹150 छूट", pct: 0, max: 0, flat: 150, min: 2, first: false, on: true }
    ],
    charges: { visit: 199, cleanGold: 299, cleanSilver: 199, solder: 349, clasp: 149, string: 199, stone: 249 },
    pieces: [
      P("p01", "Classic dot stud", "क्लासिक डॉट स्टड", "lobe", "gold", 1800),
      P("p02", "Solitaire stud", "सॉलिटेयर स्टड", "lobe", "silver", 900),
      P("p03", "Phool stud", "फूल स्टड", "lobe", "gold", 2600),
      P("p04", "Plain ball stud", "सादा बॉल स्टड", "lobe", "steel", 350),
      P("p05", "Baby hoop", "बेबी बाली", "lobe", "gold", 2200),
      P("p06", "Beaded silver bali", "मोती वाली चाँदी बाली", "lobe", "silver", 750),
      P("p07", "Little star stud", "छोटा स्टार स्टड", "lobe", "gold", 1900),
      P("p08", "Pearl stud", "पर्ल स्टड", "lobe", "gold", 2400),
      P("p09", "Heart stud", "हार्ट स्टड", "lobe", "silver", 650),
      P("p10", "Helix ball ring", "हेलिक्स बॉल रिंग", "cartilage", "steel", 500),
      P("p11", "Tiny stone helix stud", "छोटा नग हेलिक्स स्टड", "cartilage", "titanium", 850),
      P("p12", "Flat disc tragus stud", "फ्लैट डिस्क ट्रेगस स्टड", "cartilage", "gold", 1600),
      P("p13", "Conch ring", "कॉन्च रिंग", "cartilage", "gold", 3200),
      P("p14", "Single stone nose pin", "एक नग नोज़ पिन", "nose", "gold", 1500),
      P("p15", "Phool nose pin", "फूल नथ पिन", "nose", "gold", 2800),
      P("p16", "Fine nose ring", "पतली नथनी", "nose", "gold", 2100),
      P("p17", "Silver dot nose pin", "चाँदी डॉट नोज़ पिन", "nose", "silver", 450),
      P("p18", "Rose stone nose stud", "गुलाबी नग नोज़ स्टड", "nose", "titanium", 700),
      P("p19", "Eyebrow barbell", "आइब्रो बारबेल", "eyebrow", "steel", 550),
      P("p20", "Titanium eyebrow barbell", "टाइटेनियम आइब्रो बारबेल", "eyebrow", "titanium", 800),
      P("p21", "Flat-back lip stud", "फ्लैट-बैक लिप स्टड", "lip", "titanium", 750),
      P("p22", "Lip ring", "लिप रिंग", "lip", "steel", 500),
      P("p23", "Stone belly bar", "नग वाला बेली बार", "belly", "steel", 900),
      P("p24", "Belly drop", "बेली ड्रॉप", "belly", "silver", 1400)
    ]
  };
  const KEY = "up1_data", ORDERS = "up1_bookings";
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  window.UP = {
    DEFAULTS,
    SPOTS: { lobe: ["Earlobe", "कान की लोब"], cartilage: ["Cartilage", "कान की ऊपरी हड्डी"], nose: ["Nose", "नाक"], eyebrow: ["Eyebrow", "आइब्रो"], lip: ["Lip", "होंठ"], belly: ["Belly", "नाभि"] },
    METALS: { gold: ["Gold", "सोना"], silver: ["Silver", "चाँदी"], steel: ["Surgical steel", "सर्जिकल स्टील"], titanium: ["Titanium", "टाइटेनियम"] },
    CHILD_SPOTS: ["lobe", "nose"],
    STATUS: ["New", "Confirmed", "On the way", "Started", "Done", "Cancelled"],
    SERVICES: {
      cleanGold: ["clean", "Gold cleaning", "सोने की सफ़ाई", "One gold item cleaned at your table", "एक सोने का गहना आपके सामने साफ़"],
      cleanSilver: ["clean", "Silver cleaning", "चाँदी की सफ़ाई", "One silver item cleaned at your table", "एक चाँदी का गहना आपके सामने साफ़"],
      solder: ["repair", "Broken chain soldering", "टूटी चेन जोड़ना", "Soldered at home while you watch. Added metal is extra.", "आपके सामने घर पर सोल्डर। अतिरिक्त धातु का दाम अलग।"],
      clasp: ["repair", "Clasp, hook or lock change", "कुंडा, हुक या लॉक बदलना", "Includes jump rings and links", "रिंग और कड़ी भी"],
      string: ["repair", "Mala or mangalsutra re-stringing", "माला या मंगलसूत्र पिरोना", "Fresh thread, same beads", "नया धागा, वही मोती"],
      stone: ["repair", "Stone fixing and polish", "नग जड़ना और पॉलिश", "Loose stone, bent part or dull finish", "ढीला नग, मुड़ा हिस्सा या फीकी चमक"]
    },
    CITIES: ["Delhi", "Gurugram", "Noida", "Ghaziabad", "Faridabad"],
    load() { const s = read(KEY, {}); return { wa: s.wa ?? DEFAULTS.wa, charges: { ...DEFAULTS.charges, ...s.charges }, pieces: s.pieces || DEFAULTS.pieces, coupons: s.coupons || DEFAULTS.coupons, slides: s.slides || DEFAULTS.slides, catImg: s.catImg || {} }; },
    save(d) { return write(KEY, d); },
    reset() { localStorage.removeItem(KEY); },
    bookings() { return read(ORDERS, []); },
    saveBookings(v) { return write(ORDERS, v); },
    img: (x, base) => x.img || `${base}assets/img/${x.art || x.id}.webp`,
    rs: n => "₹" + Number(n).toLocaleString("en-IN"),
    esc: s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))
  };
})();
