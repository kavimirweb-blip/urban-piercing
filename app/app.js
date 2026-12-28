(() => {
const $ = s => document.querySelector(s), { rs, esc, SERVICES, SPOTS, METALS, CHILD_SPOTS } = UP;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let D = UP.load();
let L = localStorage.getItem("up1_lang") === "hi" ? 1 : 0;
let cart = get("up1_cart", []);              // {id, who, method} for pieces, {id} for services
let user = get("up1_user", null);            // {name, phone, addr:[{tag,text,city}], sel}
let view = "home", arg = "", sheet = null, search = "", toastT, err = "";
const F = { date: "", time: "", coupon: "", consent: false, health: false, name: "", phone: "", otp: "", sent: false, tag: "Home", text: "", city: "Delhi", adding: false };

const T = (en, hi) => L ? hi : en;
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => iso(new Date());
const fmtDate = s => new Date(s + "T00:00").toLocaleDateString(L ? "hi-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short" });
const fmtTime = s => new Date("2000-01-01T" + s).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
const src = p => esc(UP.img(p, "../"));
const art = id => `../assets/img/${id}.webp`;
const catSrc = (k, c) => esc(D.catImg[k] || art(c.img));
const FRAME = new URLSearchParams(location.search).has("frame");
if (FRAME) document.documentElement.classList.add("frame");
let splashT;
const P = id => D.pieces.find(p => p.id === id);
const nm = id => { const p = P(id); return p ? esc(L ? p.hi || p.name : p.name) : T(SERVICES[id][1], SERVICES[id][2]); };
const price = id => P(id) ? P(id).price : D.charges[id];
const count = id => cart.filter(c => c.id === id).length;
const toast = m => { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 3400); };

const I = {
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>', home: '<path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  check: '<path d="m4 12 5 5L20 6"/>', shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', child: '<circle cx="12" cy="7" r="3"/><path d="M7 21v-4a5 5 0 0 1 10 0v4"/>',
  wallet: '<path d="M3 7h16v13H3zM3 7l13-4v4M15 13h4"/>', tool: '<path d="M14 6a4 4 0 0 0 5 5L9 21l-4-4L15 7zM4 4l5 5"/>', spark: '<path d="M12 3v18M3 12h18M7 7l10 10M17 7 7 17"/>'
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* categories */
const CATS = {
  ear: { en: "Ear piercing", hi: "कान पियर्सिंग", img: "p03", spots: ["lobe"] },
  cartilage: { en: "Cartilage", hi: "ऊपरी कान", img: "p10", spots: ["cartilage"] },
  nose: { en: "Nose", hi: "नाक", img: "p15", spots: ["nose"] },
  body: { en: "Body", hi: "बॉडी", img: "p23", spots: ["eyebrow", "lip", "belly"] },
  kids: { en: "Kids", hi: "बच्चे", img: "p07", spots: CHILD_SPOTS },
  clean: { en: "Cleaning", hi: "सफ़ाई", img: "p05", kind: "clean" },
  repair: { en: "Repair", hi: "मरम्मत", img: "repair", kind: "repair" },
  all: { en: "All pieces", hi: "सभी गहने", img: "p02", spots: Object.keys(SPOTS) }
};

/* money */
function bill() {
  const items = cart.reduce((a, c) => a + price(c.id), 0), visit = cart.length ? D.charges.visit : 0;
  const c = D.coupons.find(x => x.code === F.coupon && x.on);
  const off = c && !blocked(c) ? Math.min(c.pct ? Math.min(Math.round(items * c.pct / 100), c.max || 1e9) : c.flat, items) : 0;
  return { items, visit, off, total: items + visit - off, code: off ? c.code : "" };
}
function blocked(c) {
  if (c.first && user && UP.bookings().some(b => b.mine && b.phone === user.phone && b.status !== "Cancelled")) return T("First visit only", "सिर्फ़ पहली विज़िट पर");
  const n = cart.filter(x => P(x.id)).length;
  if (c.min && n < c.min) return T(`Add ${c.min - n} more piercing`, `${c.min - n} और पियर्सिंग जोड़ें`);
  return "";
}

/* cart */
function add(id) {
  const p = P(id), kid = view === "list" && arg === "kids";
  cart.push(p ? { id, who: kid ? "child" : "woman", method: "needle" } : { id });
  F.consent = false; save();
}
function remove(id) { const i = cart.map(c => c.id).lastIndexOf(id); if (i > -1) cart.splice(i, 1); save(); }
const save = () => set("up1_cart", cart);
const stepper = id => count(id)
  ? `<div class="step"><button data-rm="${id}" aria-label="${T("Remove one", "एक हटाएँ")}">−</button><span>${count(id)}</span><button data-add="${id}" aria-label="${T("Add one", "एक जोड़ें")}">+</button></div>`
  : `<button class="add" data-add="${id}">${T("ADD", "जोड़ें")}</button>`;

/* rows */
const pieceRow = p => `<div class="row"><div class="info"><h3>${nm(p.id)}</h3><div class="mute">${T(...SPOTS[p.spot])} · ${T(...METALS[p.metal])}</div><div class="price">${rs(p.price)}</div><button class="link" data-open="${p.id}">${T("View details", "जानकारी देखें")}</button></div><div class="thumb"><img src="${src(p)}" alt="" loading="lazy">${stepper(p.id)}</div></div>`;
const serviceRow = id => { const s = SERVICES[id]; return `<div class="row"><div class="info"><h3>${T(s[1], s[2])}</h3><div class="mute">${T(s[3], s[4])}</div><div class="price">${T("From ", "")}${rs(D.charges[id])}${T("", " से")}</div></div><div class="thumb sym"><div class="box">${ico(s[0] === "clean" ? "spark" : "tool")}</div>${stepper(id)}</div></div>`; };
const bar = title => `<div class="bar"><button data-back aria-label="${T("Back", "पीछे")}">${ico("back")}</button><h1>${title}</h1></div>`;
const langSwitch = () => `<div class="lang" role="group" aria-label="Language"><button data-l="0" aria-pressed="${!L}">EN</button><button data-l="1" aria-pressed="${!!L}">हिं</button></div>`;
const myBookings = () => user ? UP.bookings().filter(b => b.mine && b.phone === user.phone) : [];
const STEPS = () => [["New", T("Booking requested", "बुकिंग भेजी गई")], ["Confirmed", T("Confirmed", "पक्की हुई")], ["On the way", T("Representative on the way", "प्रतिनिधि रास्ते में")], ["Started", T("Visit started", "विज़िट शुरू")], ["Done", T("Done", "पूरी हुई")]];
const statusName = s => s === "Cancelled" ? T("Cancelled", "रद्द") : STEPS().find(x => x[0] === s)?.[1] || esc(s);

function results() {
  const q = search.trim().toLowerCase();
  const ps = D.pieces.filter(p => p.on && `${p.name} ${p.hi} ${SPOTS[p.spot].join(" ")} ${METALS[p.metal].join(" ")}`.toLowerCase().includes(q));
  const ss = Object.keys(SERVICES).filter(k => SERVICES[k].join(" ").toLowerCase().includes(q));
  return ss.map(serviceRow).join("") + ps.map(pieceRow).join("") || `<p class="mute" style="padding:20px 0">${T("Nothing found. Try “nose”, “chain” or “gold”.", "कुछ नहीं मिला। “नाक”, “चेन” या “सोना” लिखें।")}</p>`;
}
const homeBody = () => {
  if (search.trim()) return `<div class="pad">${results()}</div>`;
  const offers = D.coupons.filter(c => c.on);
  return `${offers.length ? `<div class="offers">${offers.map((c, i) => `<button class="offer" data-offer="${c.code}"><span><b>${T(esc(c.en), esc(c.hi))}</b><small>${esc(c.code)} · ${T("SAMPLE OFFER", "नमूना ऑफ़र")}</small></span><img src="${esc(c.img || art(["p03", "p15", "p07"][i % 3]))}" alt=""></button>`).join("")}</div>` : ""}
  <div class="pad" style="padding-top:8px"><h2>${T("What do you need?", "आपको क्या चाहिए?")}</h2><div class="cats">${Object.entries(CATS).map(([k, c]) => `<button class="cat" data-go="list/${k}"><span><img src="${catSrc(k, c)}" alt=""></span>${T(c.en, c.hi)}</button>`).join("")}</div></div>
  <div class="band"></div>
  <div class="pad"><h2>${T("Nose pins and rings", "नोज़ पिन और नथनी")}</h2><div class="rail">${D.pieces.filter(p => p.on && p.spot === "nose").map(p => `<button class="tile" data-open="${p.id}"><img src="${src(p)}" alt="" loading="lazy"><span>${nm(p.id)}</span><b>${rs(p.price)}</b></button>`).join("")}</div></div>
  <button class="trust" data-go="list/repair"><img src="../assets/img/repair.webp" alt=""><div><h2>${T("Your gold never leaves your sight", "आपका सोना नज़र से दूर नहीं जाता")}</h2><p>${T("Chain soldering and repair at your table. Book a repair →", "चेन और गहनों की मरम्मत आपके सामने। बुक करें →")}</p></div></button>
  <div class="pad"><h2>${T("Every visit", "हर विज़िट में")}</h2><ul class="promise">
   <li>${ico("shield")}${T("New sterile needle or stud, sterilised tools and gloves", "नई स्टेराइल सुई या स्टड, साफ़ औज़ार और दस्ताने")}</li>
   <li>${ico("check")}${T("Trained piercer", "प्रशिक्षित पियर्सर")}</li>
   <li>${ico("child")}${T("Children only with a parent present", "बच्चों के साथ माता-पिता ज़रूरी")}</li>
   <li>${ico("wallet")}${T("Pay at the visit", "भुगतान विज़िट पर")}</li></ul>
   <p class="mute" style="margin-top:18px">${T("Prices, names, offers and pictures are samples.", "दाम, नाम, ऑफ़र और तस्वीरें नमूना हैं।")}</p></div>`;
};

const views = {
  splash: () => `<div class="full splash"><div class="ring"></div><h1>Urban Piercing</h1><p>${T("At your doorstep", "आपके दरवाज़े पर")}</p><div class="load"><i></i></div></div>`,
  welcome() {
    const n = Math.min(+arg || 0, D.slides.length - 1), s = D.slides[n], last = n === D.slides.length - 1;
    return `<div class="full onb"><img src="${esc(UP.img(s, "../"))}" alt=""><div class="top">${langSwitch()}<button class="skip" data-go="login">${T("Skip", "छोड़ें")}</button></div><div class="tx"><div class="dots">${D.slides.map((x, i) => `<i class="${i === n ? "on" : ""}"></i>`).join("")}</div><h2>${T(esc(s.en), esc(s.hi))}</h2><p>${T(esc(s.suben), esc(s.subhi))}</p><button class="primary full" data-go="${last ? "login" : "welcome/" + (n + 1)}">${last ? T("Get started", "शुरू करें") : T("Next", "आगे")}</button></div></div>`;
  },
  home() {
    const a = user?.addr?.[user.sel];
    return `<div class="head"><div class="loc"><button data-go="account"><b>${a ? esc(a.tag) : "Urban Piercing"} ▾</b><small>${a ? esc(a.text) + ", " + esc(a.city) : T("Add your address · Delhi NCR", "अपना पता जोड़ें · दिल्ली NCR")}</small></button>${langSwitch()}</div>
    <label class="search">${ico("search")}<input id="q" type="search" value="${esc(search)}" placeholder="${T("Search nose pin, chain repair…", "नोज़ पिन, चेन मरम्मत खोजें…")}" aria-label="${T("Search", "खोजें")}"></label></div><div id="body">${homeBody()}</div>`;
  },
  services: () => `${bar(T("All services", "सभी सेवाएँ"))}<div class="pad"><div class="cats">${Object.entries(CATS).map(([k, c]) => `<button class="cat" data-go="list/${k}"><span><img src="${catSrc(k, c)}" alt=""></span>${T(c.en, c.hi)}</button>`).join("")}</div></div>`,
  list() {
    const c = CATS[arg] || CATS.all;
    if (c.kind) return `${bar(T(c.en, c.hi))}<div class="pad" style="padding-top:0">${Object.keys(SERVICES).filter(k => SERVICES[k][0] === c.kind).map(serviceRow).join("")}<p class="mute" style="margin-top:14px">${T("Sample starting prices. Any extra is told to you before work begins.", "नमूना शुरुआती दाम। अतिरिक्त खर्च काम से पहले बताया जाएगा।")}</p></div>`;
    const all = D.pieces.filter(p => p.on && c.spots.includes(p.spot)), metals = [...new Set(all.map(p => p.metal))];
    const m = metals.includes(views.metal) ? views.metal : "all";
    return `${bar(T(c.en, c.hi))}<div class="chips">${["all", ...metals].map(k => `<button data-metal="${k}" aria-pressed="${k === m}">${k === "all" ? T("All", "सभी") : T(...METALS[k])}</button>`).join("")}</div>
    <div class="pad" style="padding-top:0">${arg === "kids" ? `<p class="mute" style="margin-top:14px">${T("Children are pierced on earlobe and nose only, with a parent or guardian present.", "बच्चों की पियर्सिंग सिर्फ़ कान की लोब और नाक पर, माता-पिता की मौजूदगी में।")}</p>` : ""}${all.filter(p => m === "all" || p.metal === m).map(pieceRow).join("")}</div>`;
  },
  cart() {
    if (!cart.length) return `${bar(T("Your cart", "आपका कार्ट"))}<div class="pad center"><p class="mute" style="margin:40px 0 16px">${T("Your cart is empty.", "कार्ट खाली है।")}</p><button class="primary" data-go="home">${T("Browse services", "सेवाएँ देखें")}</button></div>`;
    const b = bill();
    return `${bar(T("Your cart", "आपका कार्ट"))}<div class="pad" style="padding-top:4px">${cart.map((c, i) => {
      const p = P(c.id);
      return `<div class="item"><div class="top"><span>${nm(c.id)}</span><span>${rs(price(c.id))}</span></div>${p ? `
        <div class="seg" role="group" aria-label="${T("Who is it for", "किसके लिए")}">${[["woman", T("Woman", "महिला")], ["man", T("Man", "पुरुष")], ["child", T("Child", "बच्चा")]].map(([v, l]) => `<button data-who="${i}:${v}" aria-pressed="${c.who === v}" ${v === "child" && !CHILD_SPOTS.includes(p.spot) ? "disabled" : ""}>${l}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="${T("Method", "तरीका")}"><button data-method="${i}:needle" aria-pressed="${c.method === "needle"}">${T("Needle", "सुई")}</button>${p.spot === "lobe" ? `<button data-method="${i}:gun" aria-pressed="${c.method === "gun"}">${T("Gun", "गन")}</button>` : ""}<button class="link" data-del="${i}">${T("Remove", "हटाएँ")}</button></div>` : `<div class="seg"><button class="link" data-del="${i}">${T("Remove", "हटाएँ")}</button></div>`}</div>`;
    }).join("")}<button class="link" data-go="home" style="margin-top:12px">+ ${T("Add more", "और जोड़ें")}</button></div>
    <div class="band"></div><div class="pad"><h2>${T("Offers", "ऑफ़र")}</h2>${D.coupons.filter(c => c.on).map(c => { const why = blocked(c), on = b.code === c.code; return `<div class="coupon"><div><b>${esc(c.code)}</b><div class="mute">${T(esc(c.en), esc(c.hi))}${why ? " · " + why : ""}</div></div><button class="ghost" data-coupon="${c.code}" ${why ? "disabled style=opacity:.4" : ""}>${on ? T("Remove", "हटाएँ") : T("Apply", "लगाएँ")}</button></div>`; }).join("") || `<p class="mute">${T("No offers right now.", "अभी कोई ऑफ़र नहीं।")}</p>`}</div>
    <div class="band"></div><div class="pad">${billHtml(b)}</div>`;
  },
  login: () => `${bar(T("Log in", "लॉग इन"))}<div class="pad"><button class="link" data-go="home" style="float:right">${T("Skip for now", "अभी छोड़ें")}</button><h2>${T("Enter your mobile number", "अपना मोबाइल नंबर लिखें")}</h2>
    <label class="field">${T("Your name", "आपका नाम")}<input data-f="name" value="${esc(F.name)}" autocomplete="name"></label>
    <label class="field">${T("Mobile number", "मोबाइल नंबर")}<input data-f="phone" type="tel" inputmode="numeric" value="${esc(F.phone)}" autocomplete="tel"></label>
    ${F.sent ? `<label class="field">OTP<input data-f="otp" inputmode="numeric" maxlength="4" value="${esc(F.otp)}" autocomplete="one-time-code"></label><p class="mute" style="margin-top:8px">${T("Demo: no SMS is sent. Enter 1234.", "डेमो: कोई SMS नहीं भेजा जाता। 1234 लिखें।")}</p>` : ""}
    <p class="err" role="alert">${err}</p><button class="primary full" data-login style="margin-top:8px">${F.sent ? T("Verify", "पक्का करें") : T("Get OTP", "OTP पाएँ")}</button></div>`,
  slot() {
    const b = bill(), days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
    const kid = cart.some(c => c.who === "child"), pierce = cart.some(c => P(c.id));
    return `${bar(T("Address and time", "पता और समय"))}<div class="pad"><h2>${T("Address", "पता")}</h2>${addresses()}</div>
    <div class="band"></div><div class="pad"><h2>${T("When should we come?", "हम कब आएँ?")}</h2>
      <div class="days">${days.map(d => `<button data-day="${iso(d)}" aria-pressed="${F.date === iso(d)}">${d.toLocaleDateString(L ? "hi-IN" : "en-IN", { weekday: "short" })}<b>${d.getDate()}</b>${d.toLocaleDateString(L ? "hi-IN" : "en-IN", { month: "short" })}</button>`).join("")}</div>
      <label class="field">${T("Or pick any other date", "या कोई और तारीख")}<input data-f="date" type="date" min="${today()}" value="${F.date}"></label>
      <label class="field">${T("Time (any time you like)", "समय (अपनी पसंद का)")}<input data-f="time" type="time" value="${F.time}"></label>
      ${kid ? `<label class="check"><input type="checkbox" data-f="consent" ${F.consent ? "checked" : ""}>${T("I am the child's parent or guardian. I agree to the piercing and will be present.", "मैं बच्चे का माता/पिता या अभिभावक हूँ। मेरी सहमति है और मैं मौजूद रहूँगा/रहूँगी।")}</label>` : ""}
      ${pierce ? `<label class="check"><input type="checkbox" data-f="health" ${F.health ? "checked" : ""}>${T("I will tell the piercer about diabetes, bleeding problems, blood thinners, pregnancy, skin infection, metal allergy or keloids.", "डायबिटीज़, खून की समस्या, खून पतला करने की दवा, गर्भावस्था, त्वचा संक्रमण, धातु एलर्जी या केलॉइड हो तो मैं पियर्सर को बताऊँगा/बताऊँगी।")}</label>` : ""}
    </div><div class="band"></div><div class="pad">${billHtml(b)}<p class="err" role="alert">${err}</p></div>`;
  },
  done() {
    const b = myBookings().find(x => x.id === arg); if (!b) return views.bookings();
    return `<div class="pad center"><div class="big-tick">${ico("check")}</div><h2>${T("Booking requested", "बुकिंग भेज दी गई")}</h2><p class="mute">${fmtDate(b.date)} · ${fmtTime(b.time)}<br>${esc(b.id)}</p>
    <p class="mute" style="margin:14px 0 22px">${D.wa ? T("Send it to us on WhatsApp so we can confirm.", "पक्का करने के लिए WhatsApp पर भेजें।") : T("Demo: saved on this phone only. No WhatsApp number is set, so nothing is sent.", "डेमो: सिर्फ़ इस फ़ोन पर सेव। WhatsApp नंबर न होने से कुछ नहीं भेजा गया।")}</p>
    ${D.wa ? `<button class="primary full" data-wa="${b.id}">${T("Send on WhatsApp", "WhatsApp पर भेजें")}</button>` : ""}<button class="ghost" data-go="booking/${b.id}" style="margin-top:10px">${T("Track booking", "बुकिंग ट्रैक करें")}</button></div>`;
  },
  bookings() {
    const list = myBookings();
    return `${bar(T("My bookings", "मेरी बुकिंग"))}<div class="pad" style="padding-top:4px">${list.map(b => `<button class="card" data-go="booking/${esc(b.id)}"><span class="pill ${esc(b.status)}">${statusName(b.status)}</span><b>${fmtDate(b.date)} · ${fmtTime(b.time)}</b><br>${esc(b.what)}<br><b>${rs(b.total)}</b> · <span class="mute">${esc(b.id)}</span></button>`).join("") || `<p class="mute center" style="margin-top:40px">${user ? T("No bookings yet.", "अभी कोई बुकिंग नहीं।") : T("Log in to see your bookings.", "बुकिंग देखने के लिए लॉग इन करें।")}</p>${user ? "" : `<p class="center" style="margin-top:14px"><button class="primary" data-go="login">${T("Log in", "लॉग इन")}</button></p>`}`}</div>`;
  },
  booking() {
    const b = myBookings().find(x => x.id === arg); if (!b) return views.bookings();
    const steps = STEPS(), at = steps.findIndex(s => s[0] === b.status), early = ["New", "Confirmed"].includes(b.status);
    return `${bar(esc(b.id))}<div class="pad"><h2>${fmtDate(b.date)} · ${fmtTime(b.time)}</h2><p class="mute">${esc(b.address)}, ${esc(b.city)}</p>
    ${b.status === "Cancelled" ? `<p class="err">${T("This booking is cancelled.", "यह बुकिंग रद्द है।")}</p>` : `<ol class="track">${steps.map((s, i) => `<li class="${i <= at ? "on" : ""} ${i < at ? "past" : ""}">${s[1]}</li>`).join("")}</ol>`}
    ${b.rep ? `<p><b>${T("Your representative", "आपके प्रतिनिधि")}:</b> ${esc(b.rep)}</p>` : ""}
    ${!["Done", "Cancelled", "Started"].includes(b.status) && b.code ? `<div class="code"><span><b style="font-size:14px;letter-spacing:0">${T("Start code", "स्टार्ट कोड")}</b><br><span class="mute">${T("Tell it only at your door", "सिर्फ़ दरवाज़े पर बताएँ")}</span></span><b>${esc(b.code)}</b></div>` : ""}</div>
    <div class="band"></div><div class="pad bill"><h2 style="margin-bottom:8px">${T("Details", "विवरण")}</h2>${(b.items || []).map(i => `<div><span>${L ? esc(i.hi) : esc(i.name)}${i.who ? ` · ${{ woman: T("Woman", "महिला"), man: T("Man", "पुरुष"), child: T("Child", "बच्चा") }[i.who]}, ${i.method === "gun" ? T("Gun", "गन") : T("Needle", "सुई")}` : ""}</span><span>${rs(i.price)}</span></div>`).join("")}<div><span>${T("Home visit", "घर आने का शुल्क")}</span><span>${rs(b.visit || 0)}</span></div>${b.discount ? `<div class="off"><span>${esc(b.coupon)}</span><span>−${rs(b.discount)}</span></div>` : ""}<div class="tot"><span>${T("Pay at visit", "विज़िट पर देय")}</span><span>${rs(b.total)}</span></div></div>
    <div class="pad" style="display:flex;gap:10px;flex-wrap:wrap">${early ? `<button class="ghost" data-resched="${b.id}">${T("Change date / time", "तारीख / समय बदलें")}</button><button class="ghost" data-cancel="${b.id}">${T("Cancel booking", "बुकिंग रद्द करें")}</button>` : ""}<button class="ghost" data-again="${b.id}">${T("Book again", "फिर बुक करें")}</button><button class="ghost" data-wa="${b.id}">${T("Help on WhatsApp", "WhatsApp मदद")}</button></div>`;
  },
  account: () => `${bar(T("Account", "खाता"))}<div class="pad">${user ? `<h2>${esc(user.name)}</h2><p class="mute">+91 ${esc(user.phone)}</p><h3 style="margin-top:22px">${T("Saved addresses", "सेव पते")}</h3>${addresses(true)}` : `<p class="mute">${T("Log in to save addresses and track bookings.", "पते सेव करने और बुकिंग ट्रैक करने के लिए लॉग इन करें।")}</p><button class="primary full" data-go="login" style="margin-top:12px">${T("Log in", "लॉग इन")}</button>`}
    <div class="menu" style="margin-top:24px"><button data-go="bookings">${T("My bookings", "मेरी बुकिंग")}<span>›</span></button><button data-l="${L ? 0 : 1}">${L ? "Switch to English" : "हिन्दी में बदलें"}<span>›</span></button><button data-wa="">${T("Help on WhatsApp", "WhatsApp मदद")}<span>›</span></button>${user ? `<button data-logout>${T("Log out", "लॉग आउट")}<span>›</span></button>` : ""}</div></div>`
};

function billHtml(b) {
  return `<div class="bill"><h2 style="margin-bottom:8px">${T("Bill", "बिल")}</h2><div><span>${T("Items", "सामान")}</span><span>${rs(b.items)}</span></div><div><span>${T("Home visit", "घर आने का शुल्क")}</span><span>${rs(b.visit)}</span></div>${b.off ? `<div class="off"><span>${esc(b.code)}</span><span>−${rs(b.off)}</span></div>` : ""}<div class="tot"><span>${T("Pay at visit", "विज़िट पर देय")}</span><span>${rs(b.total)}</span></div></div>`;
}
function addresses(manage) {
  const list = user?.addr || [];
  return list.map((a, i) => `<button class="addr" data-addr="${i}" aria-pressed="${user.sel === i}">${ico("home")}<span><b>${esc(a.tag)}</b><br>${esc(a.text)}, ${esc(a.city)}</span></button>`).join("") +
    (F.adding || !list.length ? `<label class="field">${T("Save as", "नाम")}<select data-f="tag">${["Home", "Work", "Other"].map(t => `<option ${F.tag === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <label class="field">${T("Full address", "पूरा पता")}<textarea data-f="text" rows="3" autocomplete="street-address">${esc(F.text)}</textarea></label>
      <label class="field">${T("City", "शहर")}<select data-f="city">${UP.CITIES.map(c => `<option ${F.city === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      <button class="ghost" data-saveaddr style="margin-top:12px">${T("Save address", "पता सेव करें")}</button>${manage && err ? `<p class="err">${err}</p>` : ""}`
      : `<button class="link" data-newaddr style="margin-top:10px">+ ${T("Add new address", "नया पता जोड़ें")}</button>`);
}

function sheetHtml() {
  const p = sheet && P(sheet); if (!p) return "";
  const care = p.spot === "lobe" ? T("Needle or gun, your choice.", "सुई या गन, आपकी पसंद।") : T("Done with a new sterile needle.", "नई स्टेराइल सुई से।");
  return `<div class="shade" data-close><div class="sheet" role="dialog" aria-modal="true" aria-label="${nm(p.id)}"><button class="close" data-close aria-label="${T("Close", "बंद करें")}">×</button><img class="hero" src="${src(p)}" alt="">
    <div class="pad"><h2>${nm(p.id)}</h2><p class="mute">${T(...SPOTS[p.spot])} · ${T(...METALS[p.metal])}${p.img ? "" : " · " + T("sample picture", "नमूना तस्वीर")}</p>${p.desc ? `<p style="margin-top:8px;font-size:14px">${esc(p.desc)}</p>` : ""}
    <ul class="promise"><li>${ico("shield")}${care}</li><li>${ico("child")}${CHILD_SPOTS.includes(p.spot) ? T("Children too, with a parent present", "बच्चों के लिए भी, माता-पिता के साथ") : T("For adults only", "सिर्फ़ वयस्कों के लिए")}</li><li>${ico("eye")}${T("You see everything before we start", "शुरू करने से पहले सब आपके सामने")}</li></ul>
    <div class="row" style="border:0;padding-bottom:0;align-items:center"><div class="info price" style="font-size:20px">${rs(p.price)}</div><div style="position:relative;width:108px;height:36px">${stepper(p.id)}</div></div></div></div></div>`;
}

function render(keep) {
  const y = scrollY;
  document.documentElement.lang = L ? "hi" : "en";
  if (!views[view]) view = "home";
  if (view === "slot" && !cart.length) view = "cart";
  $("#view").innerHTML = views[view]();
  $("#sheet").innerHTML = sheetHtml();
  document.body.style.overflow = sheet ? "hidden" : "";
  const tabbed = ["home", "services", "list", "bookings", "account"].includes(view);
  $("#tabs").hidden = !tabbed; $("#phone").classList.toggle("bare", !tabbed);
  $("#tabs").innerHTML = [["home", "home", T("Home", "होम")], ["services", "grid", T("Services", "सेवाएँ")], ["bookings", "cal", T("Bookings", "बुकिंग")], ["account", "user", T("Account", "खाता")]].map(([k, i, l]) => `<button data-go="${k}" ${k === view ? 'aria-current="page"' : ""}>${ico(i)}${l}</button>`).join("");
  let cb = "";
  if (cart.length && !sheet) {
    const b = bill(), n = `${cart.length} ${T(cart.length > 1 ? "items" : "item", "आइटम")}`;
    if (["home", "services", "list"].includes(view)) cb = `<div class="cartbar"><span><b>${rs(b.items)}</b><span class="mute">${n}</span></span><button class="primary" data-go="cart">${T("View cart", "कार्ट देखें")}</button></div>`;
    if (view === "cart") cb = `<div class="cartbar low"><span><b>${rs(b.total)}</b><span class="mute">${n}</span></span><button class="primary" data-checkout>${T("Choose address & time", "पता और समय चुनें")}</button></div>`;
    if (view === "slot") cb = `<div class="cartbar low"><span><b>${rs(b.total)}</b><span class="mute">${T("Pay at visit", "विज़िट पर देय")}</span></span><button class="primary" data-place>${T("Book visit", "विज़िट बुक करें")}</button></div>`;
  }
  $("#cartbar").innerHTML = cb;
  scrollTo(0, keep ? y : 0);
}
function route() {
  const [v, a = ""] = location.hash.slice(1).split("/"); view = v || "splash"; arg = a; sheet = null; err = ""; clearTimeout(splashT);
  if (view === "item") { view = "list"; arg = "all"; sheet = a; }
  if (["home", "login"].includes(view)) localStorage.setItem("up1_seen", "1");
  if (FRAME) sample(view);
  render();
  if (view === "splash") splashT = setTimeout(() => replace(!FRAME && localStorage.getItem("up1_seen") ? "home" : "welcome/0"), 1800);
}
/* in the side-button preview, fill empty screens with clearly named sample data */
function sample(v) {
  if (["cart", "slot"].includes(v) && !cart.length) { cart = D.pieces.filter(p => p.on).slice(0, 2).map(p => ({ id: p.id, who: "woman", method: "needle" })); save(); }
  if (["slot", "bookings", "booking", "account"].includes(v) && !user) { user = { name: "Sample customer", phone: "9000000000", addr: [{ tag: "Home", text: "Sample address, Saket", city: "Delhi" }], sel: 0 }; saveUser(); }
  if (["bookings", "booking"].includes(v) && !myBookings().length) {
    const p = D.pieces.find(x => x.on), d = new Date(); d.setDate(d.getDate() + 2);
    UP.saveBookings([{ id: "UP-SAMPLE", items: [{ id: p.id, name: p.name, hi: p.hi, price: p.price, who: "woman", method: "needle" }], what: `SAMPLE: ${p.name}`, date: iso(d), time: "11:00", name: user.name, phone: user.phone, address: user.addr[user.sel].text, city: user.addr[user.sel].city, visit: D.charges.visit, discount: 0, coupon: "", total: p.price + D.charges.visit, status: "Confirmed", code: "4321", rep: "", mine: true }, ...UP.bookings()]);
  }
  if (v === "booking" && !arg) arg = myBookings()[0]?.id || "";
}
const go = h => { if (location.hash === "#" + h) route(); else location.hash = h; };
const replace = h => { history.replaceState(null, "", "#" + h); route(); };
const fail = m => { err = m; render(true); $(".err")?.scrollIntoView({ block: "center" }); };

function place() {
  const a = user?.addr?.[user.sel];
  if (!a) return fail(T("Save an address first.", "पहले पता सेव करें।"));
  if (!F.date || F.date < today()) return fail(T("Choose today or a later date.", "आज या आगे की तारीख चुनें।"));
  if (!F.time || new Date(`${F.date}T${F.time}`) < new Date()) return fail(T("Choose a time that is still ahead.", "आगे का समय चुनें।"));
  if (cart.some(c => c.who === "child") && !F.consent) return fail(T("Parent or guardian consent is needed.", "माता-पिता की सहमति ज़रूरी है।"));
  if (cart.some(c => P(c.id)) && !F.health) return fail(T("Please tick the health note.", "कृपया सेहत वाला बॉक्स टिक करें।"));
  const b = bill();
  const items = cart.map(c => { const p = P(c.id); return { id: c.id, name: p ? p.name : SERVICES[c.id][1], hi: p ? p.hi : SERVICES[c.id][2], price: price(c.id), who: c.who, method: c.method }; });
  const all = UP.bookings(), id = "UP-" + Date.now().toString(36).toUpperCase().slice(-6);
  all.unshift({ id, items, what: items.map(i => i.name + (i.who ? ` (${i.who}, ${i.method})` : "")).join(" + "), date: F.date, time: F.time, name: user.name, phone: user.phone, address: a.text, city: a.city, visit: b.visit, discount: b.off, coupon: b.code, total: b.total, status: "New", code: String(1000 + Math.floor(Math.random() * 9000)), rep: "", mine: true });
  if (!UP.saveBookings(all)) return fail(T("Could not save the booking.", "बुकिंग सेव नहीं हुई।"));
  cart = []; save(); Object.assign(F, { date: "", time: "", coupon: "", consent: false, health: false });
  replace("done/" + id);
}

document.addEventListener("click", e => {
  const el = e.target.closest("button, .shade"); if (!el) return; const d = el.dataset;
  if (el.disabled) return;
  if ("close" in d) { if (e.target === el) { sheet = null; render(true); } return; }
  if (d.go !== undefined) return go(d.go);
  if ("back" in d) return history.length > 1 ? history.back() : go("home");
  if (d.l !== undefined) { L = +d.l; localStorage.setItem("up1_lang", L ? "hi" : "en"); return render(true); }
  if (d.add) { add(d.add); return render(true); }
  if (d.rm) { remove(d.rm); return render(true); }
  if (d.open) { sheet = d.open; return render(true); }
  if (d.offer) { F.coupon = d.offer; return toast(T("Offer picked. It applies in your cart when you qualify.", "ऑफ़र चुना गया। शर्त पूरी होने पर कार्ट में लगेगा।")); }
  if (d.metal) { views.metal = d.metal; return render(true); }
  if (d.del) { cart.splice(+d.del, 1); save(); return render(true); }
  if (d.who) { const [i, v] = d.who.split(":"); cart[i].who = v; F.consent = false; save(); return render(true); }
  if (d.method) { const [i, v] = d.method.split(":"); cart[i].method = v; save(); return render(true); }
  if (d.coupon) { F.coupon = bill().code === d.coupon ? "" : d.coupon; return render(true); }
  if ("checkout" in d) { if (user) return go("slot"); views.next = "slot"; return go("login"); }
  if ("login" in d) {
    const ph = F.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!F.name.trim()) return fail(T("Enter your name.", "अपना नाम लिखें।"));
    if (!/^[6-9]\d{9}$/.test(ph)) return fail(T("Enter a 10-digit mobile number.", "10 अंकों का मोबाइल नंबर लिखें।"));
    if (!F.sent) { F.sent = true; err = ""; return render(true); }
    if (F.otp !== "1234") return fail(T("Wrong OTP. Demo OTP is 1234.", "गलत OTP। डेमो OTP 1234 है।"));
    const old = get("up1_users", {})[ph];
    user = { name: F.name.trim(), phone: ph, addr: old?.addr || [], sel: old?.sel || 0 }; saveUser(); F.sent = false; F.otp = "";
    const next = views.next || "account"; views.next = ""; return replace(next);
  }
  if ("logout" in d) { user = null; localStorage.removeItem("up1_user"); F.name = F.phone = F.text = ""; return render(); }
  if ("newaddr" in d) { F.adding = true; return render(true); }
  if (d.addr) { user.sel = +d.addr; saveUser(); return render(true); }
  if ("saveaddr" in d) {
    if (F.text.trim().length < 8) return fail(T("Enter your full address.", "पूरा पता लिखें।"));
    user.addr.push({ tag: F.tag, text: F.text.trim(), city: F.city }); user.sel = user.addr.length - 1; saveUser(); F.text = ""; F.adding = false; err = ""; return render(true);
  }
  if (d.day) { F.date = d.day; return render(true); }
  if ("place" in d) return place();
  if (d.cancel) { if (confirm(T("Cancel this booking?", "यह बुकिंग रद्द करें?"))) { patch(d.cancel, { status: "Cancelled" }); render(true); } return; }
  if (d.resched) { sheet = null; return reschedule(d.resched); }
  if (d.again) {
    const b = UP.bookings().find(x => x.id === d.again);
    cart = (b.items || []).filter(i => SERVICES[i.id] || P(i.id)?.on).map(i => i.who ? { id: i.id, who: i.who, method: i.method } : { id: i.id }); save(); return go("cart");
  }
  if (d.wa !== undefined) {
    if (!D.wa) return toast(T("WhatsApp number not added yet", "WhatsApp नंबर अभी जोड़ा नहीं गया"));
    const b = d.wa && UP.bookings().find(x => x.id === d.wa);
    const msg = b ? `Urban Piercing booking ${b.id}\n${b.what}\nDate: ${b.date}  Time: ${b.time}\nName: ${b.name}\nPhone: ${b.phone}\nAddress: ${b.address}, ${b.city}\nTotal: ${rs(b.total)}` : "Hi Urban Piercing, I need help.";
    window.open(`https://wa.me/${D.wa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }
});
function patch(id, p) { const all = UP.bookings(); const b = all.find(x => x.id === id); if (b) Object.assign(b, p); UP.saveBookings(all); }
function saveUser() { set("up1_user", user); const u = get("up1_users", {}); u[user.phone] = user; set("up1_users", u); }
function reschedule(id) {
  const b = UP.bookings().find(x => x.id === id);
  $("#sheet").innerHTML = `<div class="shade" data-close><div class="sheet" role="dialog" aria-modal="true"><div class="pad"><h2>${T("New date and time", "नई तारीख और समय")}</h2><label class="field">${T("Date", "तारीख")}<input type="date" id="rd" min="${today()}" value="${esc(b.date)}"></label><label class="field">${T("Time", "समय")}<input type="time" id="rt" value="${esc(b.time)}"></label><p class="err" id="re"></p><button class="primary full" id="rs">${T("Save", "सेव करें")}</button><button class="ghost" data-close style="width:100%;margin-top:8px">${T("Back", "पीछे")}</button></div></div></div>`;
  $("#rs").onclick = () => {
    const date = $("#rd").value, time = $("#rt").value;
    if (!date || !time || new Date(`${date}T${time}`) < new Date()) return $("#re").textContent = T("Choose a date and time that are still ahead.", "आगे की तारीख और समय चुनें।");
    patch(id, { date, time, status: "New" }); render(true); toast(T("Updated. We will confirm again.", "बदल दिया। हम फिर पक्का करेंगे।"));
  };
}
document.addEventListener("input", e => {
  if (e.target.id === "q") { search = e.target.value; $("#body").innerHTML = homeBody(); return; }
  const k = e.target.dataset.f; if (k) F[k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
});
document.addEventListener("change", e => { if (e.target.dataset.f === "date") render(true); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet) { sheet = null; render(true); } });
addEventListener("hashchange", route);
addEventListener("storage", () => { D = UP.load(); cart = get("up1_cart", []).filter(c => SERVICES[c.id] || P(c.id)?.on); if (view === "splash") return; user = get("up1_user", null); if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) render(true); });
cart = cart.filter(c => SERVICES[c.id] || P(c.id)?.on);
route();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
