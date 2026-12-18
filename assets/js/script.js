/* ================= MODE & PERSONA ================= */
var IS_LOCAL = (new URLSearchParams(window.location.search).get("mode") || "").toLowerCase() === "lokal";
var PERSONA = IS_LOCAL ? {
  title: "SakuKos — Dompet Anak Kos",
  tagline: "Bagi uang kos tanpa bingung.",
  name: "Raka",
  initials: "RK",
  email: "raka@mail.com",
  badge: "Mahasiswa ID",
  bio: "Bandung, ID · Kos Melati, Pekalongan",
  currencyLabel: "Rupiah (IDR)",
  chipRemittance: "Rp1.800.000 / bln",
  notif1: "Rp1.800.000 dari Ibu · 1 Des",
  notif2: "1 Januari · Ibu (Bandung)",
  goalPlaceholder: "cth. Beli laptop",
  splitPlaceholder: "cth. Budi, Nisa",
  registerToast: "Daftar memakai verifikasi KTP & KTM.",
  helpToast: "Pusat bantuan SakuKos.",
  blockToast: "Blokir akun butuh verifikasi KTP di pusat bantuan.",
  initMainBal: 1800000,
  initThb: 0,
  initFxSrc: "IDR",
  initFxDest: "USD",
  initTxs: [{ name: "Kiriman bulanan masuk", kantong: "Saldo Utama · Ibu", kid: "main", when: "1 Des", amt: 1800000 }]
} : {
  title: "SakuKos — Dompet Anak Kos Internasional",
  tagline: "Valas ke kantong kos.",
  name: "Mas Sau",
  initials: "MS",
  email: "mas.sau@mail.com",
  badge: "Paspor TH",
  bio: "Bangkok, TH · Kos Melati, Pekalongan",
  currencyLabel: "Multi-valas",
  chipRemittance: '<span class="baht-sym">฿</span>6.100 / bln',
  notif1: '<span class="baht-sym">฿</span>6.100 dari Ayah · 1 Des',
  notif2: "1 Januari · Ayah (Bangkok)",
  goalPlaceholder: "cth. Pulang ke Bangkok",
  splitPlaceholder: "cth. Mei Lin, Somchai",
  registerToast: "Daftar memakai verifikasi paspor & KITAS.",
  helpToast: "Pusat bantuan dwibahasa ID / EN.",
  blockToast: "Blokir akun butuh verifikasi paspor di pusat bantuan.",
  initMainBal: 0,
  initThb: 6100,
  initFxSrc: "THB",
  initFxDest: "IDR",
  initTxs: []
};

/* ================= STATE ================= */
var FEE = 5000;
var KANTONG = [
  { id: "kos",       name: "Kos",            pct: 30, color: "#0c5b40", soft: "#e2efe4", bal: 0, cap: 0, lockable: true,
    icon: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22v-8h6v8"/>' },
  { id: "makan",     name: "Makan",          pct: 40, color: "#c96a1e", soft: "#fbeedd", bal: 0, cap: 0, lockable: false,
    icon: '<path d="M4 2v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2"/><path d="M6 2v20"/><path d="M20 15V2a5 5 0 0 0-4 5v6a2 2 0 0 0 2 2h2Zm0 0v7"/>' },
  { id: "transport", name: "Transport",      pct: 10, color: "#2b6cb0", soft: "#e3edf8", bal: 0, cap: 0, lockable: false,
    icon: '<path d="M5 17H3V6a1 1 0 0 1 1-1h10v12"/><path d="M14 8h4l3 4v5h-2"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/><path d="M9.5 17.5h5"/>' },
  { id: "tugas",     name: "Tugas & Print",  pct: 8,  color: "#7c4dbd", soft: "#efe7fa", bal: 0,  cap: 0, lockable: false,
    icon: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>' },
  { id: "jajan",     name: "Jajan",          pct: 12, color: "#c2457e", soft: "#fae6ef", bal: 0,  cap: 0, lockable: false,
    icon: '<path d="M12 2a7 7 0 0 1 7 7c0 2.4-1.2 4.2-2.6 5.6L12 20l-4.4-5.4C6.2 13.2 5 11.4 5 9a7 7 0 0 1 7-7Z"/><circle cx="12" cy="9" r="2.6"/>' }
];
var state = {
  day: 1,
  cycle: 31,
  mainBal: PERSONA.initMainBal,
  kosLocked: true,
  qrisPick: "main",
  qrisMerchant: "",
  topupPick: "main",
  topupMethod: "qris",
  topupProvider: "",
  moveFrom: "makan",
  moveTo: "main",
  goalPick: "main",
  allocMode: "template",
  goals: [],
  activeGoalId: null,
  detailId: "makan",
  txFilter: "all",
  remittancePending: PERSONA.initThb > 0,
  txs: PERSONA.initTxs.slice(),
  splits: [],
  splitCategory: "Kuliah"
};

/* ================= HELPERS ================= */
function $(id){ return document.getElementById(id); }
function escHtml(s){
  return String(s).replace(/[&<>"']/g, function(ch){
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}
function wrapBaht(html){
  return String(html).replace(/฿/g, '<span class="baht-sym">฿</span>');
}
function rp(n){ return "Rp" + Math.round(n).toLocaleString("id-ID"); }
function kantongById(id){ for (var i=0;i<KANTONG.length;i++) if (KANTONG[i].id===id) return KANTONG[i]; return null; }
function kantongTotal(){
  var t = 0;
  KANTONG.forEach(function(k){ t += k.bal; });
  return t;
}
function totalBalance(){
  return state.mainBal + kantongTotal();
}
function spendable(){
  var t = state.mainBal;
  KANTONG.forEach(function(k){ if (k.id !== "kos") t += k.bal; });
  return t;
}
function sourceBal(id){
  if (id === "main") return state.mainBal;
  var k = kantongById(id);
  return k ? k.bal : 0;
}
function sourceName(id){
  if (id === "main") return "Saldo Utama";
  var k = kantongById(id);
  return k ? "Kantong " + k.name : "—";
}
function sourceShortName(id){
  if (id === "main") return "Saldo Utama";
  var k = kantongById(id);
  return k ? k.name : "—";
}
function addBalance(id, delta){
  if (id === "main"){ state.mainBal += delta; return; }
  var k = kantongById(id);
  if (!k) return;
  k.bal += delta;
  if (delta > 0) k.cap = Math.max(k.cap, k.bal);
}
function remainingDays(){ return state.cycle - state.day + 1; }
function safePerDay(){ var r = remainingDays(); return r > 0 ? Math.floor(spendable() / r) : spendable(); }
function splitAmounts(net){
  var amounts = KANTONG.map(function(k){ return Math.round(net * k.pct / 100); });
  var sum = amounts.reduce(function(a, b){ return a + b; }, 0);
  var big = 0;
  KANTONG.forEach(function(k, i){ if (k.pct > KANTONG[big].pct) big = i; });
  amounts[big] += net - sum;
  return amounts;
}
function splitTotalPct(){ return KANTONG.reduce(function(a, k){ return a + k.pct; }, 0); }

var toastTimer = null;
function toast(msg){
  var t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 2600);
}
function countUp(el, from, to, dur, formatter){
  var start = null;
  function step(ts){
    if (!start) start = ts;
    var p = Math.min((ts - start) / dur, 1);
    var eased = 1 - Math.pow(1 - p, 3);
    el.textContent = formatter(from + (to - from) * eased);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function iconSvg(k, size){
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + k.color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + k.icon + "</svg>";
}
function kantongPct(k){ return k.cap > 0 ? Math.max(0, Math.min(100, k.bal / k.cap * 100)) : 0; }
function ringHtml(k, size, cls){
  var stroke = size >= 80 ? 8 : 6;
  var r = (size - stroke) / 2;
  var c = 2 * Math.PI * r;
  var pct = kantongPct(k);
  var off = c * (1 - pct / 100);
  var ctr = size / 2;
  return '<span class="ring ' + cls + '" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="Terisi ' + Math.round(pct) + '%">' +
    '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">' +
    '<circle cx="' + ctr + '" cy="' + ctr + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="' + stroke + '"/>' +
    '<circle cx="' + ctr + '" cy="' + ctr + '" r="' + r + '" fill="none" stroke="' + k.color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" transform="rotate(-90 ' + ctr + " " + ctr + ')"/>' +
    '</svg><span class="ring-pct">' + Math.round(pct) + "%</span></span>";
}

/* ================= NAVIGATION ================= */
var currentScreen = "splash";
var TAB_FOR = { home: "home", kantong: "kantong", detail: "kantong", exchange: "exchange", patungan: "patungan", profil: "profil", riwayat: "home", notif: "home" };
function goTo(name, back){
  /* Sudah di tab ini (mis. tombol Tukar dipencet saat sheet Tukar sudah
     terbuka): jangan jalankan transisi apa pun — nol flick. */
  if (name === currentScreen) return;
  var old = $("scr-" + currentScreen);
  old.classList.remove("active"); old.classList.remove("back-anim"); old.classList.remove("sheet-enter");
  var el = $("scr-" + name);
  if (name === "exchange"){
    el.classList.remove("back-anim");
    el.classList.remove("sheet-enter"); void el.offsetWidth;
    el.classList.add("sheet-enter");
    setTimeout(function(){ el.classList.remove("sheet-enter"); }, 620);
  } else if (back) el.classList.add("back-anim");
  el.classList.add("active");
  el.scrollTop = 0;
  currentScreen = name;
  var tabName = TAB_FOR[name] || name;
  document.querySelectorAll(".tab").forEach(function(t){ t.classList.toggle("sel", t.getAttribute("data-nav") === tabName); });
  if (name === "detail") renderDetail();
  if (name === "riwayat") renderTxFull();
  if (name === "exchange") renderFx();
}
document.querySelectorAll(".tab").forEach(function(t){
  t.addEventListener("click", function(){ goTo(t.getAttribute("data-nav")); });
});
function bindGoto(){
  document.querySelectorAll("[data-goto]").forEach(function(a){
    if (a.getAttribute("data-bound")) return;
    a.setAttribute("data-bound", "1");
    a.addEventListener("click", function(e){
      e.preventDefault();
      var target = a.getAttribute("data-goto");
      goTo(target, target === "home" || target === "kantong");
    });
  });
}

/* ================= SHEET SYSTEM ================= */
var pickerTriggerEl = null;
function openSheet(view){
  document.querySelectorAll(".sheet-view").forEach(function(v){ v.classList.remove("show"); });
  var el = $("view-" + view);
  el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
  $("sheetVeil").classList.add("open");
  $("sheet").classList.add("open");
}
function closeSheet(){
  stopTopupTimer();
  topupSession = null;
  templateReturnToAlloc = false;
  var trig = pickerTriggerEl;
  pickerTriggerEl = null;
  if (trig){ trig.setAttribute("aria-expanded", "false"); }
  $("sheetVeil").classList.remove("open");
  $("sheet").classList.remove("open");
  if (trig){ try { trig.focus(); } catch (e) {} }
}
document.addEventListener("keydown", function(e){
  if (e.key === "Escape" && $("sheet").classList.contains("open")) closeSheet();
});
function openPickerSheet(opts){
  $("pickerTitle").textContent = opts.title || "Pilih";
  var list = $("pickerList");
  list.innerHTML = "";
  opts.items.forEach(function(item){
    var isSel = item.value === opts.selected;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sk-picker-opt" + (isSel ? " sel" : "");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", isSel ? "true" : "false");
    btn.setAttribute("data-pick-val", item.value);
    btn.innerHTML =
      (item.symHtml ? '<span class="skp-ic" aria-hidden="true">' + item.symHtml + "</span>" : "") +
      '<span class="skp-tx"><b>' + escHtml(item.label) + "</b>" +
      (item.sub ? "<span>" + escHtml(item.sub) + "</span>" : "") + "</span>" +
      (item.rightHtml ? '<span class="skp-bal">' + item.rightHtml + "</span>" : "") +
      '<span class="tu-m-radio" aria-hidden="true">' + (isSel ? TOPUP_CHECK_SVG : "") + "</span>";
    btn.addEventListener("click", function(){
      closeSheet();
      if (opts.onSelect) opts.onSelect(item.value);
    });
    list.appendChild(btn);
  });
  pickerTriggerEl = opts.trigger || null;
  if (pickerTriggerEl) pickerTriggerEl.setAttribute("aria-expanded", "true");
  openSheet("picker");
  $("sheet").scrollTop = 0;
}
var successActionCb = null;
function openSuccess(title, text, breakdownHtml, opts){
  $("successTitle").textContent = title;
  $("successText").innerHTML = wrapBaht(escHtml(text));
  var bd = $("successBreakdown");
  if (breakdownHtml){ bd.innerHTML = breakdownHtml; bd.style.display = "block"; }
  else bd.style.display = "none";
  var actBtn = $("successAction");
  if (opts && opts.actionLabel && opts.onAction){
    actBtn.textContent = opts.actionLabel;
    actBtn.style.display = "";
    successActionCb = opts.onAction;
  } else {
    actBtn.style.display = "none";
    successActionCb = null;
  }
  openSheet("success");
}
$("sheetVeil").addEventListener("click", closeSheet);
document.querySelectorAll("[data-close-sheet]").forEach(function(b){
  b.addEventListener("click", closeSheet);
});
$("successAction").addEventListener("click", function(){
  var cb = successActionCb;
  successActionCb = null;
  if (cb) cb();
});
$("successClose").addEventListener("click", function(){
  successActionCb = null;
  closeSheet();
  if (currentScreen !== "home") goTo("home", true);
});
function splitBreakdown(net){
  var amounts = splitAmounts(net);
  var html = "";
  KANTONG.forEach(function(k, i){
    html += '<div class="calc-row"><span>' + k.name + " · " + k.pct + '%</span><b>' + rp(amounts[i]) + "</b></div>";
  });
  return html;
}

/* ================= AUTH: SPLASH & LOGIN ================= */
var splashTimer = setTimeout(function(){
  if (currentScreen === "splash") goTo("login");
}, 1750);
$("scr-splash").addEventListener("click", function(){
  clearTimeout(splashTimer);
  if (currentScreen === "splash") goTo("login");
});
$("passEye").addEventListener("click", function(){
  var inp = $("loginPass");
  inp.type = inp.type === "password" ? "text" : "password";
});
$("loginBtn").addEventListener("click", function(){
  if (!$("loginId").value.trim() || !$("loginPass").value){ toast("Isi email dan kata sandinya dulu."); return; }
  var btn = this;
  btn.disabled = true; btn.textContent = "Memeriksa akun…";
  setTimeout(function(){
    btn.disabled = false; btn.textContent = "Masuk";
    goTo("pin");
  }, 650);
});
$("forgotBtn").addEventListener("click", function(){ toast("Tautan atur ulang kata sandi dikirim ke " + PERSONA.email + "."); });
$("registerBtn").addEventListener("click", function(){ toast(PERSONA.registerToast); });
$("bioLoginBtn").addEventListener("click", function(){
  openBio("login");
});
$("pinForgot").addEventListener("click", function(){ toast("Atur ulang PIN lewat pusat bantuan."); });

/* ================= PIN ================= */
var pinBuffer = "";
function renderPin(){
  var dots = $("pinDots").children;
  for (var i = 0; i < dots.length; i++) dots[i].classList.toggle("fill", i < pinBuffer.length);
}
function enterApp(){
  $("phone").classList.add("logged-in");
  goTo("home");
  toast("Selamat datang, " + PERSONA.name + ".");
}

/* ================= BIOMETRIK: TAHAN JEMPOL ================= */
var BIO_HOLD_MS = 100;
var BIO_CIRC = 2 * Math.PI * 72;
var bioSource = "login";
var bioRaf = null, bioStart = 0, bioState = "idle", bioTimer = null;
var bioRing = $("bioRing");
bioRing.style.strokeDasharray = BIO_CIRC;
bioRing.style.strokeDashoffset = BIO_CIRC;
function bioSetProgress(p){
  bioRing.style.strokeDashoffset = BIO_CIRC * (1 - p);
  $("bioPct").textContent = p > 0 && p < 1 ? Math.round(p * 100) + "%" : "";
}
function bioSetStatus(text, cls){
  var st = $("bioStatus");
  st.textContent = text;
  st.className = "bio-status" + (cls ? " " + cls : "");
}
function bioReset(){
  if (bioRaf) cancelAnimationFrame(bioRaf);
  bioRaf = null;
  if (bioTimer){ clearTimeout(bioTimer); bioTimer = null; }
  bioState = "idle";
  var m = $("bioModal");
  m.classList.remove("holding", "failed", "success");
  bioSetProgress(0);
  bioSetStatus("Tahan di sensor", "");
}
function openBio(source){
  bioSource = source || "login";
  bioReset();
  $("bioUsePin").textContent = bioSource === "pin" ? "Ke PIN" : "Pakai PIN";
  $("bioVeil").classList.add("open");
  $("bioModal").classList.add("open");
}
function closeBio(){
  bioReset();
  $("bioVeil").classList.remove("open");
  $("bioModal").classList.remove("open");
}
function bioTick(now){
  if (bioState !== "holding") return;
  var p = Math.min(1, (now - bioStart) / BIO_HOLD_MS);
  bioSetProgress(p);
  if (p >= 1){ bioSuccess(); return; }
  bioRaf = requestAnimationFrame(bioTick);
}
function bioPressStart(e){
  if (e) e.preventDefault();
  if (bioState === "holding" || bioState === "success") return;
  bioState = "holding";
  var m = $("bioModal");
  m.classList.remove("failed");
  m.classList.add("holding");
  bioSetStatus("Tahan sebentar…", "");
  bioStart = performance.now();
  bioRaf = requestAnimationFrame(bioTick);
}
function bioPressEnd(){
  if (bioState !== "holding") return;
  if (bioRaf) cancelAnimationFrame(bioRaf);
  bioRaf = null;
  bioState = "failed";
  var m = $("bioModal");
  m.classList.remove("holding");
  m.classList.add("failed");
  bioSetProgress(0);
  bioSetStatus("Lepas terlalu cepat. Tahan lagi.", "err");
}
function bioSuccess(){
  bioState = "success";
  var m = $("bioModal");
  m.classList.remove("holding", "failed");
  m.classList.add("success");
  bioSetProgress(1);
  $("bioPct").textContent = "100%";
  bioSetStatus("Sidik jari cocok", "ok");
  bioTimer = setTimeout(function(){
    closeBio();
    enterApp();
  }, 700);
}
var bioPad = $("bioPad");
bioPad.addEventListener("pointerdown", bioPressStart);
bioPad.addEventListener("pointerup", bioPressEnd);
bioPad.addEventListener("pointerleave", bioPressEnd);
bioPad.addEventListener("pointercancel", bioPressEnd);
bioPad.addEventListener("contextmenu", function(e){ e.preventDefault(); });
bioPad.addEventListener("keydown", function(e){
  if ((e.key === " " || e.key === "Enter") && !e.repeat) bioPressStart(e);
});
bioPad.addEventListener("keyup", function(e){
  if (e.key === " " || e.key === "Enter") bioPressEnd();
});
bioPad.addEventListener("click", function(e){ e.preventDefault(); });
$("bioCancel").addEventListener("click", closeBio);
$("bioVeil").addEventListener("click", closeBio);
$("bioUsePin").addEventListener("click", function(){
  var src = bioSource;
  closeBio();
  if (src === "login") goTo("pin");
});
$("keypad").addEventListener("click", function(e){
  var btn = e.target.closest("[data-key]");
  if (!btn) return;
  var key = btn.getAttribute("data-key");
  if (key === "del"){ pinBuffer = pinBuffer.slice(0, -1); renderPin(); return; }
  if (key === "bio"){
    openBio("pin");
    return;
  }
  if (pinBuffer.length >= 6) return;
  pinBuffer += key;
  renderPin();
  if (pinBuffer.length === 6){
    $("pinDots").classList.add("ok");
    setTimeout(function(){
      $("pinDots").classList.remove("ok");
      pinBuffer = ""; renderPin();
      enterApp();
    }, 450);
  }
});
$("logoutBtn").addEventListener("click", function(){
  $("phone").classList.remove("logged-in");
  closeSheet();
  goTo("login", true);
  toast("Sampai jumpa, " + PERSONA.name + ".");
});

/* ================= RENDER: BERANDA ================= */
function renderKantongGrid(){
  var g = $("kantongGrid"); g.innerHTML = "";
  KANTONG.forEach(function(k, idx){
    var pct = k.cap > 0 ? Math.max(0, Math.min(100, k.bal / k.cap * 100)) : 0;
    var btn = document.createElement("button");
    btn.className = "kantong" + (idx === KANTONG.length - 1 ? " wide" : "");
    var inner =
      '<span class="k-top"><span class="k-ic" style="background:' + k.soft + '">' + iconSvg(k, 18) + "</span>" +
      (k.id === "kos" && state.kosLocked
        ? '<span class="lock-tag"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>TERKUNCI</span>'
        : "") +
      "</span>" +
      '<span style="flex:1;min-width:0"><span class="k-name">' + k.name + '</span>' +
      '<span class="k-bal" data-bal="' + k.id + '">' + rp(k.bal) + "</span>" +
      '<span class="k-bar"><i style="width:' + pct + "%;background:" + k.color + '"></i></span></span>';
    btn.innerHTML = inner;
    btn.addEventListener("click", function(){ openDetail(k.id); });
    g.appendChild(btn);
  });
}
function foreignBalances(){
  return Object.keys(fxWallets).filter(function(c){ return fxWallets[c] > 0; })
    .sort(function(a, b){ return fxWallets[b] * ALL[b].rateIDR - fxWallets[a] * ALL[a].rateIDR; });
}
function renderHero(animate){
  var kos = kantongById("kos");
  var hasKos = !!(kos && kos.bal > 0);
  var spd = hasKos ? safePerDay() : 0, el = $("safePerDay");
  if (animate && hasKos){
    var cur = parseInt(el.getAttribute("data-val") || "0", 10);
    countUp(el, cur, spd, 700, function(v){ return rp(v); });
  } else {
    el.textContent = rp(spd);
  }
  el.setAttribute("data-val", spd);
  renderHomeWallets();
  var mainIdr = state.mainBal;
  var pocketIdr = kantongTotal();
  var idr = mainIdr + pocketIdr;
  var fx = foreignBalances();
  var bottomEl = $("heroBottom"), divEl = $("heroDivider"), ctaEl = $("heroCta");
  function showBottom(code, shownCount){
    divEl.style.display = "";
    bottomEl.style.display = "";
    $("heroBottomLabel").textContent = "Sisa " + code;
    $("heroBottomAmt").innerHTML = destFmtHtml(code, fxWallets[code]);
    var rateHtml = "1 " + code + " = " + rp(ALL[code].rateIDR);
    var extras = fx.slice(shownCount);
    if (extras.length){
      rateHtml += "<br />" + extras.map(function(c){ return c + " " + destFmtHtml(c, fxWallets[c]); }).join("<br />");
    }
    $("heroBottomRate").innerHTML = rateHtml;
  }
  function hideBottom(){
    divEl.style.display = "none";
    bottomEl.style.display = "none";
  }
  if (IS_LOCAL){
    $("heroKlabel").textContent = "Saldo Utama";
    $("currentMoney").textContent = rp(mainIdr);
    $("heroSub").textContent = "Di kantong · " + rp(pocketIdr);
    if (fx.length) showBottom(fx[0], 1); else hideBottom();
    if (mainIdr > 0){
      ctaEl.textContent = "Bagi ke Kantong";
      ctaEl.setAttribute("data-action", "allocate");
    } else {
      ctaEl.textContent = "Top Up";
      ctaEl.setAttribute("data-action", "topup");
    }
  } else if (idr > 0){
    $("heroKlabel").textContent = "Saldo Utama";
    $("currentMoney").textContent = rp(mainIdr);
    $("heroSub").textContent = "Di kantong · " + rp(pocketIdr);
    if (fx.length) showBottom(fx[0], 1); else hideBottom();
    if (mainIdr > 0){
      ctaEl.textContent = "Bagi ke Kantong";
      ctaEl.setAttribute("data-action", "allocate");
    } else if (fx.length){
      ctaEl.textContent = "Tukar " + fx[0];
      ctaEl.setAttribute("data-action", "exchange");
    } else {
      ctaEl.textContent = "Top Up";
      ctaEl.setAttribute("data-action", "topup");
    }
  } else if (fx.length){
    var top = fx[0];
    $("heroKlabel").textContent = top === "THB" ? "Kiriman 1 Des · THB" : "Saldo " + top;
    $("currentMoney").innerHTML = destFmtHtml(top, fxWallets[top]);
    $("heroSub").textContent = top === "THB" ? "Dari Ayah · Bangkok" : "Saldo valas";
    if (fx.length > 1) showBottom(fx[1], 2); else hideBottom();
    ctaEl.textContent = "Tukar " + top;
    ctaEl.setAttribute("data-action", "exchange");
  } else {
    $("heroKlabel").textContent = "Saldo Utama";
    $("currentMoney").textContent = rp(0);
    $("heroSub").textContent = "Di kantong · Rp0";
    hideBottom();
    ctaEl.textContent = "Tukar Valas";
    ctaEl.setAttribute("data-action", "exchange");
  }
  $("safeCard").style.display = hasKos ? "" : "none";
  var sdEl = $("safeDaysLabel"); if (sdEl) sdEl.textContent = remainingDays() + " hr";
  $("chipDay").textContent = "Hari " + state.day + "/" + state.cycle;
  $("monthBarFill").style.width = Math.round(state.day / state.cycle * 100) + "%";
  var hemat = hasKos && spd < 50000;
  $("hematBanner").classList.toggle("show", hemat);
  if (hemat){
    $("hematText").textContent = "Sisa aman " + rp(spd) + "/hr · " + remainingDays() + " hari lagi.";
  }
}
function txRowHtml(tx){
  var nameHtml = wrapBaht(escHtml(tx.name));
  var subHtml = wrapBaht(escHtml(tx.kantong)) + " · " + escHtml(tx.when);
  if (tx.fxNote){
    return '<span class="t-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="m14 10 7-7"/><path d="m3 21 7-7"/></svg></span>' +
      '<span class="t-tx"><b>' + nameHtml + "</b><span>" + subHtml + "</span></span>" +
      '<span class="t-amt">Tukar</span>';
  }
  if (tx.internal){
    return '<span class="t-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg></span>' +
      '<span class="t-tx"><b>' + nameHtml + "</b><span>" + subHtml + "</span></span>" +
      '<span class="t-amt">' + rp(Math.abs(tx.amt)) + "</span>";
  }
  return '<span class="t-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    (tx.amt > 0
      ? '<path d="M4 14h6v6"/><path d="M20 10h-6V4"/><path d="m14 10 7-7"/><path d="m3 21 7-7"/>'
      : '<path d="M3 6h18l-2 12a2 2 0 0 1-2 1.7H7.3A2 2 0 0 1 5.3 18L3 6Z"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>') +
    "</svg></span>" +
    '<span class="t-tx"><b>' + nameHtml + "</b><span>" + subHtml + "</span></span>" +
    '<span class="t-amt' + (tx.amt > 0 ? " plus" : "") + '">' + (tx.amt > 0 ? "+" : "−") + rp(Math.abs(tx.amt)) + "</span>";
}
function renderTxs(){
  var list = $("txList"); list.innerHTML = "";
  if (!state.txs.length){ list.innerHTML = '<p class="empty-note">Belum ada aktivitas.</p>'; return; }
  state.txs.slice(0, 5).forEach(function(tx){
    var row = document.createElement("div");
    row.className = "tx"; row.innerHTML = txRowHtml(tx);
    list.appendChild(row);
  });
}
function renderTxFull(){
  var list = $("txFullList"); list.innerHTML = "";
  var shown = 0;
  state.txs.forEach(function(tx){
    if (state.txFilter === "in" && (tx.internal || tx.amt <= 0)) return;
    if (state.txFilter === "out" && (tx.internal || tx.amt >= 0)) return;
    shown++;
    var row = document.createElement("div");
    row.className = "tx"; row.innerHTML = txRowHtml(tx);
    list.appendChild(row);
  });
  if (!shown) list.innerHTML = '<p class="empty-note">Tidak ada transaksi.</p>';
}
$("txFilters").addEventListener("click", function(e){
  var b = e.target.closest("[data-filter]");
  if (!b) return;
  state.txFilter = b.getAttribute("data-filter");
  this.querySelectorAll(".cur-pill").forEach(function(p){ p.classList.toggle("sel", p === b); });
  renderTxFull();
});
$("heroCta").addEventListener("click", function(){
  var act = this.getAttribute("data-action") || "exchange";
  if (act === "allocate") openAllocate();
  else if (act === "topup") openTopup("main");
  else goTo("exchange");
});
$("copyAcctBtn").addEventListener("click", function(){
  var raw = "000011110116";
  var btn = this;
  function done(){
    btn.classList.add("copied");
    toast("ID akun disalin: 0000 1111 0116");
    setTimeout(function(){
      btn.classList.remove("copied");
    }, 1800);
  }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(raw).then(done).catch(function(){ fallbackCopy(); });
  } else fallbackCopy();
  function fallbackCopy(){
    var ta = document.createElement("textarea");
    ta.value = raw;
    ta.style.position = "absolute"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    done();
  }
});
$("bellBtn").addEventListener("click", function(){
  $("bellDot").style.display = "none";
  goTo("notif");
});
var exCloseBtn = $("exCloseBtn");
if (exCloseBtn) exCloseBtn.addEventListener("click", function(){ goTo("home", true); });

/* ================= RENDER: KANTONG & DETAIL ================= */
function goalById(id){ for (var i=0;i<state.goals.length;i++) if (state.goals[i].id===id) return state.goals[i]; return null; }
function openGoalForm(){
  $("goalFormCard").classList.add("open");
  $("goalFormCard").setAttribute("aria-hidden", "false");
  $("goalNewBtn").style.display = "none";
  setTimeout(function(){ $("goalNameInput").focus(); }, 60);
  $("scr-kantong").scrollTo({ top: 9999, behavior: "smooth" });
}
function closeGoalForm(){
  $("goalFormCard").classList.remove("open");
  $("goalFormCard").setAttribute("aria-hidden", "true");
  $("goalNewBtn").style.display = "";
}
function goalCardHtml(g, forHome){
  var pctv = g.target > 0 ? Math.min(100, Math.round(g.saved / g.target * 100)) : 0;
  var left = g.target - g.saved;
  return '<span class="g-top"><span class="g-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg></span>' +
    '<span class="g-tx"><b>' + escHtml(g.name) + '</b><span>' + escHtml(g.note || "Tabungan") + '</span></span>' +
    '<span class="g-amt"><span>' + rp(g.saved) + '</span><span>/ ' + rp(g.target) + '</span></span></span>' +
    '<span class="goal-bar"><i style="width:' + pctv + '%"></i></span>' +
    '<span style="display:block;font-size:12.5px;color:var(--ink-2);margin-top:10px">' + (left > 0 ? "Kurang " + rp(left) + " · " + pctv + "%" : "Tercapai · " + pctv + "%") + '</span>';
}
function renderGoals(){
  var wrap = $("goalList");
  if (wrap){
    wrap.innerHTML = "";
    if (!state.goals.length){
      var empty = document.createElement("div");
      empty.className = "goal-empty";
      empty.innerHTML = "<b>Belum ada target</b>";
      wrap.appendChild(empty);
    } else {
      state.goals.forEach(function(g){
        var card = document.createElement("div");
        card.className = "goal-card goal-card-item";
        card.style.marginTop = "0"; card.style.marginBottom = "12px";
        card.innerHTML = goalCardHtml(g, false) +
          '<div class="goal-actions">' +
          '<button class="goal-add-btn" type="button">Nabung</button>' +
          '<button class="goal-wd-btn" type="button"' + (g.saved <= 0 ? " disabled" : "") + '>Tarik Dana</button>' +
          '<button class="goal-del-btn' + (g.saved > 0 ? " locked" : "") + '" type="button" aria-label="Hapus target ' + escHtml(g.name) + '"' + (g.saved > 0 ? ' aria-disabled="true"' : "") + '>Hapus</button>' +
          '</div>';
        card.querySelector(".goal-add-btn").addEventListener("click", function(){ openGoalSheet(g.id); });
        card.querySelector(".goal-wd-btn").addEventListener("click", function(){
          if (g.saved <= 0) return;
          openGoalWithdrawSheet(g.id);
        });
        card.querySelector(".goal-del-btn").addEventListener("click", function(){
          if (g.saved > 0){
            toast("Tarik semua dana dulu sebelum hapus target.");
            return;
          }
          state.goals = state.goals.filter(function(item){ return item.id !== g.id; });
          if (state.activeGoalId === g.id) state.activeGoalId = state.goals[0] ? state.goals[0].id : null;
          renderGoals();
          toast("Target “" + g.name + "” dihapus.");
        });
        wrap.appendChild(card);
      });
    }
  }
  var homeWrap = $("homeGoalWrap");
  if (homeWrap){
    homeWrap.innerHTML = "";
    if (!state.goals.length){
      var hempty = document.createElement("button");
      hempty.className = "goal-card";
      hempty.type = "button";
      hempty.innerHTML = '<span class="g-top"><span class="g-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg></span><span class="g-tx"><b>Tabungan</b><span>Belum ada target</span></span><span class="g-amt"><span>Rp0</span></span></span>';
      hempty.addEventListener("click", function(){ goTo("kantong"); setTimeout(openGoalForm, 380); });
      homeWrap.appendChild(hempty);
    } else {
      var first = state.goals[0];
      var hcard = document.createElement("button");
      hcard.className = "goal-card"; hcard.type = "button";
      hcard.innerHTML = goalCardHtml(first, true);
      hcard.addEventListener("click", function(){ goTo("kantong"); });
      homeWrap.appendChild(hcard);
    }
  }
  var active = goalById(state.activeGoalId) || state.goals[0];
  if (active){
    var info = $("goalSheetInfo"); if (info) info.textContent = rp(active.saved) + " / " + rp(active.target);
    var title = $("goalSheetTitle"); if (title) title.textContent = "Nabung · " + active.name;
  }
}
function renderGoal(){ renderGoals(); }
function lockRowHtml(k){
  return '<div class="lock-box"><div class="lock-row" style="margin-top:0;padding-top:0;border-top:none">' +
    '<div class="lr-tx"><b>Kunci kantong</b>' +
    "<span>Blokir bayar &amp; tarik</span></div>" +
    '<label class="switch"><input type="checkbox" data-lock="' + k.id + '"' + (state.kosLocked ? " checked" : "") + ' /><span class="track"></span></label></div></div>';
}
function bindLock(scope){
  scope.querySelectorAll("[data-lock]").forEach(function(inp){
    inp.addEventListener("change", function(){
      state.kosLocked = this.checked;
      refreshMoney(false);
      if (currentScreen === "detail") renderDetail();
      toast(this.checked ? "Kantong Kos dikunci." : "Kantong Kos dibuka.");
    });
  });
}
function renderKantongFull(){
  var wrap = $("kantongFullList"); wrap.innerHTML = "";
  KANTONG.forEach(function(k){
    var card = document.createElement("div");
    card.className = "kantong-full";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", "Buka detail kantong " + k.name);
    card.innerHTML =
      '<div class="kf-head"><span class="k-ic" style="background:' + k.soft + '">' + iconSvg(k, 20) + "</span>" +
      '<div style="flex:1;min-width:0"><div class="kf-name">' + k.name +
      (k.id === "kos" && state.kosLocked
        ? ' <span class="lock-tag"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>TERKUNCI</span>'
        : "") +
      '</div><div class="kf-bal-text" data-bal="' + k.id + '">' + rp(k.bal) + "</div></div>" +
      ringHtml(k, 54, "sm") + "</div>";
    card.addEventListener("click", function(){ openDetail(k.id); });
    card.addEventListener("keydown", function(e){
      if (e.key === "Enter" || e.key === " "){ e.preventDefault(); openDetail(k.id); }
    });
    wrap.appendChild(card);
  });
  var kmb = $("kantongMainBal"); if (kmb) kmb.textContent = rp(state.mainBal);
  $("templateSummary").textContent = KANTONG.map(function(k){ return k.pct; }).join("/");
  $("profileTemplateVal").textContent = KANTONG.map(function(k){ return k.pct; }).join("/");
}
function openDetail(id){
  state.detailId = id;
  goTo("detail");
}
function renderDetail(){
  var k = kantongById(state.detailId);
  if (!k) return;
  var icTopup = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';
  var icMove = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/></svg>';
  var icPaykos = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 8h8"/><path d="M8 12h8"/></svg>';
  var icQris = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/></svg>';
  var actionsHtml = k.id === "kos"
    ? '<div class="detail-actions cols-4">' +
      '<button class="d-act" data-dact="topup"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icTopup + "</span>Top Up</button>" +
      '<button class="d-act" data-dact="move"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icMove + "</span>Tarik</button>" +
      '<button class="d-act" data-dact="paykos"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icPaykos + "</span>Bayar Kos</button>" +
      '<button class="d-act" data-dact="qris"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icQris + "</span>QRIS</button></div>"
    : '<div class="detail-actions">' +
      '<button class="d-act" data-dact="topup"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icTopup + "</span>Top Up</button>" +
      '<button class="d-act" data-dact="move"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icMove + "</span>Pindah</button>" +
      '<button class="d-act" data-dact="qris"><span class="da-ic" style="background:' + k.soft + ";color:" + k.color + '">' + icQris + "</span>QRIS</button></div>";
  $("detailHero").innerHTML =
    '<div class="dh-top"><span class="k-ic" style="background:' + k.soft + '">' + iconSvg(k, 24) + "</span>" +
    '<div><div class="dh-name">' + k.name + "</div>" +
    (k.id === "kos" && state.kosLocked ? '<div class="dh-sub">Terkunci</div>' : "") + "</div></div>" +
    '<div class="dh-main"><div class="dh-left"><span class="dh-label">Saldo</span>' +
    '<div class="dh-bal" data-bal="' + k.id + '">' + rp(k.bal) + "</div>" +
    '<div class="dh-cap">' + (k.cap > 0 ? "Alokasi " + rp(k.cap) : "Belum dialokasi") + "</div></div>" +
    ringHtml(k, 88, "lg") + "</div>" + actionsHtml;
  $("detailHero").querySelectorAll("[data-dact]").forEach(function(b){
    b.addEventListener("click", function(){
      var act = b.getAttribute("data-dact");
      if (act === "topup") openTopup(k.id);
      else if (act === "move") openMove(k.id, "main");
      else if (act === "qris"){ state.qrisPick = k.id; openScanner(false); }
      else if (act === "paykos"){
        if (state.kosLocked){ toast("Kantong Kos terkunci — buka dulu untuk bayar kos."); return; }
        if (k.bal <= 0){ toast("Kantong Kos kosong."); return; }
        var amt = k.bal; k.bal = 0;
        pushTx("Bayar kos bulan ini", "Kos", "kos", -amt);
        refreshMoney(true); renderDetail();
        toast("Kos terbayar " + rp(amt) + ".");
      }
    });
  });
  var lockWrap = $("detailLock");
  lockWrap.innerHTML = k.lockable ? lockRowHtml(k) : "";
  bindLock(lockWrap);
  var list = $("detailTxList"); list.innerHTML = "";
  var mine = state.txs.filter(function(tx){ return tx.kid === k.id || tx.fromKid === k.id; });
  if (!mine.length) list.innerHTML = '<p class="empty-note">Belum ada transaksi.</p>';
  mine.forEach(function(tx){
    var row = document.createElement("div");
    row.className = "tx"; row.innerHTML = txRowHtml(tx);
    list.appendChild(row);
  });
}

/* ================= EXCHANGE — source & destination both selectable ================= */
var THB_RATE_IDR = 538;
var DEST = {
  IDR: { name: "Rupiah",           sym: "Rp",  rateIDR: 1,     dec: 0 },
  USD: { name: "Dolar AS",         sym: "$",   rateIDR: 16200, dec: 2 },
  SGD: { name: "Dolar Singapura",  sym: "S$",  rateIDR: 12150, dec: 2 },
  MYR: { name: "Ringgit Malaysia", sym: "RM",  rateIDR: 3850,  dec: 2 },
  EUR: { name: "Euro",             sym: "\u20ac",   rateIDR: 17650, dec: 2 },
  GBP: { name: "Pound Inggris",    sym: "\u00a3",   rateIDR: 20550, dec: 2 },
  JPY: { name: "Yen Jepang",       sym: "\u00a5",   rateIDR: 105,   dec: 0 },
  AUD: { name: "Dolar Australia",  sym: "A$",  rateIDR: 10600, dec: 2 }
};
var fxWallets = { THB: PERSONA.initThb, USD: 0, SGD: 0, MYR: 0, EUR: 0, GBP: 0, JPY: 0, AUD: 0 };
var fxDest = PERSONA.initFxDest;
var fxSrc = PERSONA.initFxSrc;
var ALL = { THB: { name: "Baht Thailand", sym: "฿", rateIDR: THB_RATE_IDR, dec: 0 } };
Object.keys(DEST).forEach(function(c){ ALL[c] = DEST[c]; });
var SRC_CODES = ["IDR", "THB", "USD", "SGD", "MYR", "EUR", "GBP", "JPY", "AUD"];
var DEST_CODES = ["IDR", "THB", "USD", "SGD", "MYR", "EUR", "GBP", "JPY", "AUD"];
function walletBal(code){ return code === "IDR" ? state.mainBal : (fxWallets[code] || 0); }
function srcBal(){ return walletBal(fxSrc); }
function roundFx(code, amt){
  var f = Math.pow(10, ALL[code].dec);
  return Math.round(amt * f) / f;
}
function destFmt(code, amt){
  var d = ALL[code];
  if (code === "IDR") return rp(amt);
  return d.sym + roundFx(code, Number(amt)).toLocaleString("id-ID", { minimumFractionDigits: d.dec, maximumFractionDigits: d.dec });
}
function destFmtHtml(code, amt){
  return wrapBaht(escHtml(destFmt(code, amt)));
}
function thbFmt(amt){ return destFmt("THB", amt); }
function crossRateText(code){
  var s = ALL[fxSrc], d = ALL[code];
  if (code === "IDR") return "1 " + fxSrc + " = " + rp(s.rateIDR);
  if (fxSrc === "IDR") return "1 " + code + " = " + rp(d.rateIDR);
  var r = s.rateIDR / d.rateIDR;
  var dec = r >= 100 ? 2 : (r >= 1 ? 3 : 4);
  return "1 " + fxSrc + " = " + d.sym + r.toLocaleString("id-ID", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
function fxNumbers(){
  var raw = roundFx(fxSrc, parseFloat($("fxAmountInput").value) || 0);
  var grossIdr = raw * ALL[fxSrc].rateIDR;
  var feeIdr = raw > 0 ? FEE : 0;
  var netIdr = Math.max(0, grossIdr - feeIdr);
  var d = ALL[fxDest];
  var grossDest = roundFx(fxDest, fxDest === "IDR" ? grossIdr : grossIdr / d.rateIDR);
  var netDest = roundFx(fxDest, fxDest === "IDR" ? netIdr : netIdr / d.rateIDR);
  var feeDest = roundFx(fxDest, fxDest === "IDR" ? feeIdr : feeIdr / d.rateIDR);
  var same = fxSrc === fxDest;
  return { src: fxSrc, dest: fxDest, amt: raw, grossIdr: grossIdr, feeIdr: feeIdr, netIdr: netIdr, grossDest: grossDest, netDest: netDest, feeDest: feeDest, bal: srcBal(), over: raw > srcBal(), same: same };
}
function hasWallets(){
  return Object.keys(fxWallets).some(function(c){ return c !== "THB" && fxWallets[c] > 0; });
}
function walletsHtml(){
  var html = '<div class="calc-row"><span style="font-weight:700;color:var(--ink)">Saldo hasil tukar</span><b></b></div>';
  Object.keys(fxWallets).forEach(function(code){
    if (code !== "THB" && fxWallets[code] > 0) html += '<div class="calc-row"><span>' + DEST[code].name + ' (' + code + ')</span><b>' + destFmtHtml(code, fxWallets[code]) + '</b></div>';
  });
  return html;
}
function renderHomeWallets(){
  var el = $("homeWallets");
  if (!el) return;
  el.style.display = "none"; el.innerHTML = "";
}
function renderFxWallets(){ /* saldo valas kini tampil di hero Beranda, tidak diulang di Tukar */ }
function renderFx(){
  if (fxDest === fxSrc) fxDest = fxSrc === "IDR" ? (IS_LOCAL ? "USD" : "THB") : "IDR";
  var sMeta = ALL[fxSrc], dMeta = ALL[fxDest];
  $("fxSrcSym").innerHTML = wrapBaht(escHtml(sMeta.sym));
  $("fxSrcCode").textContent = fxSrc;
  $("fxSrcSub").textContent = sMeta.name;
  $("fxDestSym").innerHTML = wrapBaht(escHtml(dMeta.sym));
  $("fxDestCode").textContent = fxDest;
  $("fxDestSub").textContent = dMeta.name;
  var balNow = srcBal();
  var balBig = $("fxThbBalBig"); if (balBig) balBig.innerHTML = destFmtHtml(fxSrc, balNow);
  $("fxSym").innerHTML = wrapBaht(escHtml(sMeta.sym));
  $("fxFromTitle").textContent = fxSrc === "IDR" ? "Saldo Utama (IDR)" : "Saldo " + fxSrc;
  updateFxCalc();
  updateFxGate();
}
function openFxPicker(side){
  var isSrc = side === "src";
  var codes = isSrc ? SRC_CODES : DEST_CODES.filter(function(c){ return c !== fxSrc; });
  openPickerSheet({
    title: isSrc ? "Mata Uang Asal" : "Mata Uang Tujuan",
    selected: isSrc ? fxSrc : fxDest,
    trigger: $(isSrc ? "fxSrcBtn" : "fxDestBtn"),
    items: codes.map(function(code){
      var meta = ALL[code];
      return {
        value: code,
        symHtml: wrapBaht(escHtml(meta.sym)),
        label: code,
        sub: meta.name,
        rightHtml: isSrc ? destFmtHtml(code, walletBal(code)) : ""
      };
    }),
    onSelect: function(code){
      if (isSrc){
        if (code === fxDest) fxDest = fxSrc !== code ? fxSrc : (code === "IDR" ? (IS_LOCAL ? "USD" : "THB") : "IDR");
        fxSrc = code;
        $("fxAmountInput").value = "";
      } else {
        if (code === fxSrc){ toast("Mata uang asal dan tujuan tidak boleh sama."); return; }
        fxDest = code;
      }
      renderFx();
    }
  });
}
function updateFxCalc(){
  var n = fxNumbers();
  $("calcSrcCode").textContent = fxSrc;
  $("calcDestCode").textContent = fxDest;
  $("calcRate").innerHTML = wrapBaht(escHtml(crossRateText(fxDest)));
  $("calcFee").innerHTML = (fxDest === "IDR" || fxSrc === "IDR") ? escHtml(rp(n.feeIdr)) : destFmtHtml(fxDest, n.feeDest) + "  (" + escHtml(rp(n.feeIdr)) + ")";
  $("calcNetLabel").textContent = fxDest === "IDR" ? "Terima" : "Terima (" + fxDest + ")";
  $("calcNet").innerHTML = destFmtHtml(fxDest, n.netDest);
}
$("fxSrcBtn").addEventListener("click", function(){ openFxPicker("src"); });
$("fxDestBtn").addEventListener("click", function(){ openFxPicker("dest"); });
$("fxSwapBtn").addEventListener("click", function(){
  if (fxSrc === fxDest) return;
  var oldSrc = fxSrc;
  fxSrc = fxDest; fxDest = oldSrc;
  $("fxAmountInput").value = "";
  renderFx();
});
$("fxAmountInput").addEventListener("input", function(){ updateFxCalc(); updateFxGate(); });
$("fxAllBtn").addEventListener("click", function(){
  $("fxAmountInput").value = srcBal() > 0 ? srcBal() : "";
  updateFxCalc(); updateFxGate();
});
function updateFxGate(){
  var n = fxNumbers();
  var btn = $("fxConfirm");
  var tooSmall = n.amt > 0 && !n.over && (n.netIdr <= 0 || n.netDest <= 0);
  btn.disabled = !(n.amt > 0 && !n.over && !n.same && n.netIdr > 0 && n.netDest > 0);
  if (n.same) btn.textContent = "Asal dan tujuan sama";
  else if (srcBal() <= 0) btn.textContent = fxSrc === "IDR" ? "Saldo Utama kosong" : "Saldo " + fxSrc + " habis";
  else if (n.over) btn.textContent = fxSrc === "IDR" ? "Melebihi Saldo Utama" : "Melebihi saldo " + fxSrc;
  else if (tooSmall) btn.textContent = "Nominal terlalu kecil";
  else btn.textContent = "Tukar ke " + fxDest;
}
$("fxConfirm").addEventListener("click", function(){
  var n = fxNumbers();
  if (n.same){ toast("Mata uang asal dan tujuan tidak boleh sama."); return; }
  if (n.amt <= 0 || n.over || n.netIdr <= 0 || n.netDest <= 0) return;
  $("rvFromLabel").textContent = fxSrc === "IDR" ? "Dari · Saldo Utama (IDR)" : "Dari · " + fxSrc;
  $("rvFrom").innerHTML = fxSrc === "IDR" ? escHtml(rp(n.amt)) : destFmtHtml(fxSrc, n.amt) + " (" + escHtml(fxSrc) + ")";
  $("rvTo").textContent = ALL[fxDest].name + " (" + fxDest + ")";
  $("rvRate").innerHTML = wrapBaht(escHtml(crossRateText(fxDest)));
  var rvGrossEl = $("rvGross"); if (rvGrossEl) rvGrossEl.innerHTML = destFmtHtml(fxDest, n.grossDest);
  $("rvFee").innerHTML = (fxDest === "IDR" || fxSrc === "IDR") ? escHtml(rp(n.feeIdr)) : destFmtHtml(fxDest, n.feeDest) + " (" + escHtml(rp(n.feeIdr)) + ")";
  $("rvNet").innerHTML = destFmtHtml(fxDest, n.netDest);
  var destRow = fxDest === "IDR"
    ? '<div class="calc-row"><span>Masuk ke</span><b>Saldo Utama</b></div>'
    : '<div class="calc-row"><span>Masuk ke</span><b>Saldo ' + escHtml(fxDest) + '</b></div>';
  var remRow = fxSrc === "IDR"
    ? '<div class="calc-row"><span>Sisa Saldo Utama</span><b>' + escHtml(rp(srcBal() - n.amt)) + '</b></div>'
    : '<div class="calc-row"><span>Sisa ' + escHtml(fxSrc) + '</span><b>' + destFmtHtml(fxSrc, srcBal() - n.amt) + '</b></div>';
  $("rvSplit").innerHTML = destRow + remRow;
  openSheet("review");
});
$("reviewConfirm").addEventListener("click", function(){
  var n = fxNumbers();
  if (n.same){ toast("Mata uang asal dan tujuan tidak boleh sama."); closeSheet(); return; }
  if (n.amt <= 0 || n.over || n.netIdr <= 0 || n.netDest <= 0) return;
  var btn = this;
  btn.disabled = true; btn.textContent = "Memproses\u2026";
  setTimeout(function(){
    if (fxSrc === "IDR"){
      state.mainBal = Math.round(state.mainBal - n.amt);
    } else {
      fxWallets[fxSrc] = roundFx(fxSrc, fxWallets[fxSrc] - n.amt);
    }
    var breakdown = null, successText = "", opts = null;
    if (fxDest === "IDR"){
      state.mainBal += n.netIdr;
      pushTx("Tukar " + fxSrc + " \u2192 Rupiah (" + destFmt(fxSrc, n.amt) + ")", "Saldo Utama", "main", n.netIdr);
      breakdown =
        '<div class="calc-row"><span>Dari ' + escHtml(fxSrc) + '</span><b>' + destFmtHtml(fxSrc, n.amt) + '</b></div>' +
        '<div class="calc-row"><span>Biaya</span><b>' + rp(n.feeIdr) + '</b></div>' +
        '<div class="calc-row total"><span>Masuk Saldo Utama</span><b>' + rp(n.netIdr) + '</b></div>' +
        '<div class="calc-row"><span>Saldo Utama</span><b>' + rp(state.mainBal) + '</b></div>' +
        '<div class="calc-row"><span>Sisa ' + escHtml(fxSrc) + '</span><b>' + destFmtHtml(fxSrc, fxWallets[fxSrc]) + '</b></div>';
      successText = destFmt(fxSrc, n.amt) + " \u2192 " + rp(n.netIdr) + " masuk Saldo Utama";
      opts = { actionLabel: "Bagi ke Kantong", onAction: function(){ openAllocate(); } };
    } else if (fxSrc === "IDR"){
      fxWallets[fxDest] = roundFx(fxDest, (fxWallets[fxDest] || 0) + n.netDest);
      state.txs.unshift({
        name: "Tukar Rupiah \u2192 " + fxDest + " (" + destFmt(fxDest, n.netDest) + ")",
        kantong: "Saldo Utama \u00b7 Biaya " + rp(n.feeIdr),
        kid: "main",
        when: "Baru saja",
        amt: -n.amt
      });
      breakdown =
        '<div class="calc-row"><span>Dari Saldo Utama</span><b>' + rp(n.amt) + '</b></div>' +
        '<div class="calc-row"><span>Biaya</span><b>' + rp(n.feeIdr) + '</b></div>' +
        '<div class="calc-row total"><span>Masuk saldo ' + escHtml(fxDest) + '</span><b>' + destFmtHtml(fxDest, n.netDest) + '</b></div>' +
        '<div class="calc-row"><span>Total saldo ' + escHtml(fxDest) + '</span><b>' + destFmtHtml(fxDest, fxWallets[fxDest]) + '</b></div>' +
        '<div class="calc-row"><span>Sisa Saldo Utama</span><b>' + rp(state.mainBal) + '</b></div>';
      successText = rp(n.amt) + " \u2192 " + destFmt(fxDest, n.netDest) + " \u00b7 sisa Saldo Utama " + rp(state.mainBal);
    } else {
      fxWallets[fxDest] = roundFx(fxDest, (fxWallets[fxDest] || 0) + n.netDest);
      state.txs.unshift({ name: "Tukar " + fxSrc + " \u2192 " + ALL[fxDest].name, kantong: "Saldo " + fxDest + " \u00b7 " + destFmt(fxDest, n.netDest), kid: null, when: "Baru saja", amt: 0, fxNote: true });
      breakdown = '<div class="calc-row"><span>Dari ' + escHtml(fxSrc) + '</span><b>' + destFmtHtml(fxSrc, n.amt) + '</b></div><div class="calc-row"><span>Biaya</span><b>' + rp(n.feeIdr) + '</b></div><div class="calc-row total"><span>Masuk saldo ' + escHtml(fxDest) + '</span><b>' + destFmtHtml(fxDest, n.netDest) + '</b></div><div class="calc-row"><span>Total saldo ' + escHtml(fxDest) + '</span><b>' + destFmtHtml(fxDest, fxWallets[fxDest]) + '</b></div><div class="calc-row"><span>Sisa ' + escHtml(fxSrc) + '</span><b>' + destFmtHtml(fxSrc, fxWallets[fxSrc]) + '</b></div>';
      successText = destFmt(fxSrc, n.amt) + " \u2192 " + destFmt(fxDest, n.netDest) + " · sisa " + destFmt(fxSrc, fxWallets[fxSrc]);
    }
    state.remittancePending = fxWallets.THB > 0;
    refreshMoney(true);
    $("fxAmountInput").value = "";
    renderFx();
    btn.disabled = false; btn.textContent = "Konfirmasi Tukar";
    openSuccess("Penukaran berhasil", successText, breakdown, opts);
  }, 900);
});

/* ================= PATUNGAN ================= */
function initials(name){ return name.split(" ").map(function(w){ return w[0]; }).join("").slice(0, 2).toUpperCase(); }
var MEMBER_COLORS = ["#c96a1e", "#2b6cb0", "#7c4dbd", "#c2457e", "#0e7a6d", "#8a6d1b", "#4a6fa5", "#a34a2a"];
function parseParticipantNames(){
  var raw = $("spPeopleNames").value || "";
  var seen = {};
  var names = [];
  raw.split(",").forEach(function(part){
    var n = part.trim();
    if (!n) return;
    var key = n.toLowerCase();
    if (key === "kamu" || seen[key]) return;
    seen[key] = true;
    names.push(n);
  });
  return names;
}
function openSplitForm(){
  $("spFormCard").classList.add("open");
  $("spFormCard").setAttribute("aria-hidden", "false");
  $("spNewBtn").style.display = "none";
  setTimeout(function(){ $("spTitle").focus(); }, 60);
  $("scr-patungan").scrollTo({ top: 9999, behavior: "smooth" });
}
function closeSplitForm(){
  $("spFormCard").classList.remove("open");
  $("spFormCard").setAttribute("aria-hidden", "true");
  $("spNewBtn").style.display = "";
}
function renderSplits(){
  var wrap = $("splitList"); wrap.innerHTML = "";
  if (!state.splits.length){
    var empty = document.createElement("div");
    empty.className = "split-empty";
    empty.innerHTML = "<b>Belum ada patungan</b>";
    wrap.appendChild(empty);
    return;
  }
  state.splits.forEach(function(sp, idx){
    var per = Math.round(sp.total / sp.members.length);
    var paidCount = sp.members.filter(function(m){ return m.paid; }).length;
    var card = document.createElement("div");
    card.className = "split-card";
    var html =
      '<div class="sc-head"><div><h3>' + escHtml(sp.title) + (sp.jenis ? '<span class="jenis-tag">' + escHtml(sp.jenis) + "</span>" : "") + '</h3><div class="sc-meta">' + escHtml(sp.meta) + '</div></div>' +
      '<div class="sc-total"><b>' + rp(sp.total) + "</b><span>" + rp(per) + " / orang</span></div></div>";
    sp.members.forEach(function(m, mi){
      html +=
        '<div class="member"><span class="m-av" style="background:' + m.color + '">' + escHtml(initials(m.name)) + "</span>" +
        '<span class="m-name">' + escHtml(m.name) + '</span><span class="m-amt">' + rp(per) + "</span>" +
        (m.paid
          ? '<span class="status-paid">LUNAS</span>'
          : '<button class="remind-btn" data-remind="' + idx + ":" + mi + '">Ingatkan</button>') +
        "</div>";
    });
    html += '<div class="progress-line"><i style="width:' + Math.round(paidCount / sp.members.length * 100) + '%"></i></div>';
    card.innerHTML = html;
    card.querySelectorAll("[data-remind]").forEach(function(b){
      b.addEventListener("click", function(){
        var parts = b.getAttribute("data-remind").split(":");
        var member = state.splits[+parts[0]].members[+parts[1]];
        toast("Pengingat terkirim ke " + member.name + ".");
        setTimeout(function(){
          member.paid = true;
          renderSplits();
          toast(member.name + " sudah melunasi.");
        }, 2200);
      });
    });
    wrap.appendChild(card);
  });
}
function updatePerPerson(){
  var total = parseFloat($("spTotal").value) || 0;
  var people = 1 + parseParticipantNames().length;
  var box = $("spPerPerson");
  if (total > 0 && people >= 2){
    box.classList.add("show");
    box.innerHTML = people + " orang · <b>" + rp(total / people) + "/orang</b>";
  } else {
    box.classList.remove("show");
  }
}
$("spTotal").addEventListener("input", updatePerPerson);
$("spPeopleNames").addEventListener("input", updatePerPerson);
$("spNewBtn").addEventListener("click", openSplitForm);
$("spCancel").addEventListener("click", function(){
  closeSplitForm();
  $("scr-patungan").scrollTo({ top: 0, behavior: "smooth" });
});
var SPLIT_CATEGORIES = ["Kuliah", "Makan", "Transport", "Jajan", "Kos", "Lainnya"];
function setSplitCategory(cat){
  state.splitCategory = SPLIT_CATEGORIES.indexOf(cat) !== -1 ? cat : SPLIT_CATEGORIES[0];
  var v = $("spJenisVal"); if (v) v.textContent = state.splitCategory;
}
$("spJenisBtn").addEventListener("click", function(){
  openPickerSheet({
    title: "Kategori Patungan",
    selected: state.splitCategory,
    trigger: $("spJenisBtn"),
    items: SPLIT_CATEGORIES.map(function(cat){ return { value: cat, label: cat }; }),
    onSelect: setSplitCategory
  });
});
$("spCreate").addEventListener("click", function(){
  var title = $("spTitle").value.trim();
  var jenis = state.splitCategory;
  var total = parseFloat($("spTotal").value) || 0;
  var names = parseParticipantNames();
  if (!title){ toast("Isi dulu patungan ini untuk apa."); $("spTitle").focus(); return; }
  if (total <= 0){ toast("Isi total tagihannya dulu."); $("spTotal").focus(); return; }
  if (!names.length){ toast("Isi siapa saja yang ikut patungan."); $("spPeopleNames").focus(); return; }
  var members = [{ name: "Kamu", color: "#0c5b40", paid: true }];
  names.forEach(function(n, i){
    members.push({ name: n, color: MEMBER_COLORS[i % MEMBER_COLORS.length], paid: false });
  });
  state.splits.unshift({ title: title, jenis: jenis, meta: "Baru saja", total: total, members: members });
  $("spTitle").value = ""; $("spTotal").value = ""; $("spPeopleNames").value = ""; setSplitCategory("Kuliah");
  updatePerPerson();
  closeSplitForm();
  renderSplits();
  $("scr-patungan").scrollTo({ top: 0, behavior: "smooth" });
  toast("Patungan “" + title + "” dibuat.");
});
/* ================= SCANNER & QRIS ================= */
var scanTimer = null;
function openScanner(autoDetect){
  $("scanner").classList.add("open");
  $("scannerText").textContent = "Arahkan ke kode QRIS";
  clearTimeout(scanTimer);
  if (autoDetect !== false){
    scanTimer = setTimeout(function(){
      closeScanner();
      state.qrisMerchant = "Warteg Bahari";
      $("qrisAmount").value = 25000;
      openQrisSheet();
      toast("QRIS: Warteg Bahari");
    }, 1600);
  }
}
function closeScanner(){
  clearTimeout(scanTimer);
  $("scanner").classList.remove("open");
}
$("heroQrisBtn").addEventListener("click", function(){ state.qrisPick = "main"; openScanner(true); });
$("heroTopupBtn").addEventListener("click", function(){ openTopup("main"); });
$("scanCancel").addEventListener("click", closeScanner);
$("scanManual").addEventListener("click", function(){
  closeScanner();
  state.qrisMerchant = "";
  $("qrisAmount").value = "";
  openQrisSheet();
});
function openQrisSheet(){
  var mEl = $("qrisMerchant");
  mEl.textContent = state.qrisMerchant || "";
  mEl.style.display = state.qrisMerchant ? "" : "none";
  renderQrisPicks();
  checkQris();
  openSheet("qris");
}
function renderQrisPicks(){
  renderPicks($("qrisPicks"), state.qrisPick, function(id){
    state.qrisPick = id;
    renderQrisPicks(); checkQris();
  }, { showBal: true, includeMain: true, showLock: true });
}
function checkQris(){
  var amt = parseFloat($("qrisAmount").value) || 0;
  var bal = sourceBal(state.qrisPick);
  var warn = $("qrisWarn");
  if (state.qrisPick === "kos" && state.kosLocked && amt > 0){
    warn.textContent = "Kantong Kos terkunci.";
    warn.classList.add("show"); return false;
  }
  if (amt > 500000){
    warn.textContent = "Sekali bayar maks. Rp500.000.";
    warn.classList.add("show"); return false;
  }
  if (amt > bal && amt > 0){
    warn.textContent = "Saldo " + sourceShortName(state.qrisPick) + " kurang " + rp(amt - bal) + ".";
    warn.classList.add("show"); return false;
  }
  warn.classList.remove("show");
  return amt > 0;
}
$("qrisAmount").addEventListener("input", checkQris);
$("qrisPay").addEventListener("click", function(){
  var amt = parseFloat($("qrisAmount").value) || 0;
  if (amt <= 0){ toast("Isi nominal pembayarannya dulu."); return; }
  if (!checkQris()) return;
  addBalance(state.qrisPick, -amt);
  var label = state.qrisMerchant ? "Bayar QRIS — " + state.qrisMerchant : "Bayar QRIS — merchant";
  pushTx(label, sourceShortName(state.qrisPick), state.qrisPick, -amt);
  $("qrisAmount").value = "";
  refreshMoney(true);
  if (currentScreen === "detail") renderDetail();
  openSuccess("Pembayaran berhasil", rp(amt) + " dari " + sourceName(state.qrisPick) + " · sisa " + rp(sourceBal(state.qrisPick)));
});

/* ================= TOP UP ================= */
/* Satu sumber kebenaran biaya Top Up — acuan tarif contoh Midtrans (dicek 19 Des 2026) */
var TOPUP_MIN = 10000;
var TOPUP_MAX = 2000000;
var TOPUP_MAX_DIGITS = 7; // Rp2.000.000 = 7 digit
var TOPUP_GATEWAY_FEES = {
  qrisRate: 0.007,    // QRIS 0,7% dibulatkan ke atas kelipatan Rp100
  ewalletRate: 0.02,  // E-Wallet 2% (menutup tarif tertinggi 1,5%–2%) kelipatan Rp100
  vaFlat: 4500,       // Virtual Account flat Rp4.500 (Midtrans Rp4.000 + PPN)
  retailFlat: 6000,   // Minimarket flat Rp6.000 (Midtrans Rp5.000 + PPN)
  cardRate: 0.029,    // Kartu Debit & Kredit: (2,9% + Rp2.000) x 1,11 PPN kelipatan Rp100
  cardFixed: 2000,
  cardVat: 1.11
};

function ceil100(n){
  var cleaned = Math.round(n * 1e6) / 1e6;
  return Math.ceil(cleaned / 100) * 100;
}
function parseTopupDigits(raw){
  return String(raw || "").replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, TOPUP_MAX_DIGITS);
}
function formatTopupInput(digits){
  return digits ? Number(digits).toLocaleString("id-ID") : "";
}
function readTopupAmount(){
  var digits = parseTopupDigits($("topupAmount").value);
  return digits ? parseInt(digits, 10) : 0;
}
function setTopupAmount(val){
  var digits = parseTopupDigits(val);
  $("topupAmount").value = formatTopupInput(digits);
}

function renderPicks(rowEl, selectedId, onPick, opts){
  var showBal = typeof opts === "object" ? !!opts.showBal : !!opts;
  var includeMain = typeof opts === "object" && !!opts.includeMain;
  var mainLast = typeof opts === "object" && !!opts.mainLast;
  var showLock = typeof opts === "object" && !!opts.showLock;
  var items = [];
  if (includeMain && !mainLast) items.push({ id: "main", name: "Saldo Utama", bal: state.mainBal, locked: false });
  KANTONG.forEach(function(k){
    items.push({ id: k.id, name: k.name, bal: k.bal, locked: showLock && k.id === "kos" && state.kosLocked });
  });
  if (includeMain && mainLast) items.push({ id: "main", name: "Saldo Utama", bal: state.mainBal, locked: false });
  rowEl.innerHTML = "";
  items.forEach(function(it){
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pick-chip" + (selectedId === it.id ? " sel" : "");
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", selectedId === it.id ? "true" : "false");
    b.setAttribute("data-pick-id", it.id);
    b.innerHTML = it.name + (showBal ? "<small>" + rp(it.bal) + (it.locked ? " · terkunci" : "") + "</small>" : "");
    b.addEventListener("click", function(){ onPick(it.id); });
    rowEl.appendChild(b);
  });
}
var TOPUP_METHOD_ORDER = ["qris", "ewallet", "va", "retail", "debit", "credit"];
var TOPUP_METHODS = {
  qris: {
    label: "QRIS", badge: "Paling hemat",
    feeType: "percent", rate: TOPUP_GATEWAY_FEES.qrisRate,
    providers: [], isCard: false,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/></svg>'
  },
  ewallet: {
    label: "E-Wallet",
    feeType: "percent", rate: TOPUP_GATEWAY_FEES.ewalletRate,
    providers: ["DANA", "OVO", "GoPay", "ShopeePay"], isCard: false,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>'
  },
  va: {
    label: "Virtual Account",
    feeType: "flat", fee: TOPUP_GATEWAY_FEES.vaFlat,
    providers: ["BCA", "BRI", "Mandiri", "BNI"], isCard: false,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18"/><path d="M5 10v8"/><path d="M9 10v8"/><path d="M15 10v8"/><path d="M19 10v8"/><path d="M2 20h20"/><path d="M12 3 2 8v2h20V8l-10-5Z"/></svg>'
  },
  retail: {
    label: "Minimarket",
    feeType: "flat", fee: TOPUP_GATEWAY_FEES.retailFlat,
    providers: ["Indomaret", "Alfamart"], isCard: false,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>'
  },
  debit: {
    label: "Kartu Debit",
    feeType: "card", rate: TOPUP_GATEWAY_FEES.cardRate, fixed: TOPUP_GATEWAY_FEES.cardFixed, vat: TOPUP_GATEWAY_FEES.cardVat,
    providers: [], isCard: true,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>'
  },
  credit: {
    label: "Kartu Kredit",
    feeType: "card", rate: TOPUP_GATEWAY_FEES.cardRate, fixed: TOPUP_GATEWAY_FEES.cardFixed, vat: TOPUP_GATEWAY_FEES.cardVat,
    providers: [], isCard: true,
    icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><circle cx="16.5" cy="15" r="1.6"/><circle cx="13.8" cy="15" r="1.6"/></svg>'
  }
};
var TOPUP_CHECK_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
var TOPUP_COPY_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
var topupSession = null;
var topupTimer = null;

function topupPctText(rate){
  return (rate * 100).toLocaleString("id-ID", { maximumFractionDigits: 2 }) + "%";
}
function calcTopupFee(m, amt){
  if (m.feeType === "flat") return m.fee;
  if (amt <= 0) return 0;
  if (m.feeType === "percent") return ceil100(amt * m.rate);
  if (m.feeType === "card") return ceil100((amt * m.rate + m.fixed) * m.vat);
  return 0;
}
function topupMethodTariffText(m){
  if (m.feeType === "percent") return topupPctText(m.rate);
  if (m.feeType === "flat") return rp(m.fee);
  if (m.feeType === "card") return "(" + topupPctText(m.rate) + " + " + rp(m.fixed) + ") + PPN " + Math.round((m.vat - 1) * 100) + "%";
  return rp(0);
}
function topupFeeSummaryLabel(m){
  return m.feeType === "percent" ? "Biaya (" + topupPctText(m.rate) + ")" : "Biaya";
}
function topupNumbers(){
  var amt = readTopupAmount();
  var m = TOPUP_METHODS[state.topupMethod];
  var fee = calcTopupFee(m, amt);
  var total = amt > 0 ? amt + fee : 0;
  return { amt: amt, fee: fee, total: total, method: m };
}
function renderTopupPicks(){
  renderPicks($("topupPicks"), state.topupPick, function(id){
    state.topupPick = id;
    renderTopupPicks();
    updateTopupSummary();
  }, { showBal: true, includeMain: true });
}
function renderTopupMethods(){
  var list = $("topupMethods");
  list.innerHTML = "";
  TOPUP_METHOD_ORDER.forEach(function(key){
    var m = TOPUP_METHODS[key];
    var isSel = state.topupMethod === key;
    var item = document.createElement("div");
    item.className = "tu-method-item" + (isSel ? " sel" : "");

    var row = document.createElement("button");
    row.type = "button";
    row.className = "tu-method-row";
    row.setAttribute("role", "radio");
    row.setAttribute("aria-checked", isSel ? "true" : "false");
    row.setAttribute("data-tu-method", key);
    row.innerHTML =
      '<span class="tu-m-ic" aria-hidden="true">' + m.icon + "</span>" +
      '<span class="tu-m-name-wrap"><span class="tu-m-name">' + m.label + "</span>" +
      (m.badge ? '<span class="tu-m-badge">' + m.badge + "</span>" : "") + "</span>" +
      '<span class="tu-m-fee' + (m.feeType === "card" ? " tariff-card" : "") + '" data-tu-fee="' + key + '">' + topupMethodTariffText(m) + "</span>" +
      '<span class="tu-m-radio" aria-hidden="true">' + (isSel ? TOPUP_CHECK_SVG : "") + "</span>";
    row.addEventListener("click", function(){
      state.topupMethod = key;
      state.topupProvider = m.providers.length ? m.providers[0] : "";
      renderTopupMethods();
      updateTopupSummary();
    });
    item.appendChild(row);

    if (isSel && m.providers.length){
      var sub = document.createElement("div");
      sub.className = "tu-sub-providers";
      sub.setAttribute("role", "radiogroup");
      sub.setAttribute("aria-label", "Pilih penyedia " + m.label);
      m.providers.forEach(function(p){
        var pb = document.createElement("button");
        pb.type = "button";
        pb.className = "tu-sub-chip" + (state.topupProvider === p ? " sel" : "");
        pb.setAttribute("role", "radio");
        pb.setAttribute("aria-checked", state.topupProvider === p ? "true" : "false");
        pb.textContent = p;
        pb.addEventListener("click", function(){
          state.topupProvider = p;
          renderTopupMethods();
          updateTopupSummary();
        });
        sub.appendChild(pb);
      });
      item.appendChild(sub);
    }
    list.appendChild(item);
  });
}
function syncTopupPresets(amt){
  document.querySelectorAll("[data-tu-amt]").forEach(function(b){
    b.classList.toggle("sel", Number(b.getAttribute("data-tu-amt")) === amt);
  });
}
function updateTopupSummary(){
  var n = topupNumbers();
  var m = n.method;
  $("tuSumKantong").textContent = sourceName(state.topupPick);
  $("tuSumNominal").textContent = rp(n.amt);
  $("tuSumFeeLabel").textContent = topupFeeSummaryLabel(m);
  $("tuSumFee").textContent = rp(n.fee);
  $("tuSumTotal").textContent = rp(n.total);
  $("tuSumCredit").textContent = rp(n.amt);

  var feeMeta = m.feeType === "percent"
    ? ("Biaya " + topupPctText(m.rate) + (n.amt > 0 ? " (" + rp(n.fee) + ")" : ""))
    : ("Biaya " + rp(n.fee));
  $("tuMetaLine").textContent = feeMeta + " · Total " + rp(n.total) + " · Saldo masuk setelah konfirmasi";
  $("topupNext").textContent = m.isCard ? "Bayar Sekarang" : "Buat Kode Bayar";

  var warn = $("topupWarn");
  var tooLow = n.amt > 0 && n.amt < TOPUP_MIN;
  var tooHigh = n.amt > TOPUP_MAX;
  var msg = tooHigh ? "Maksimal top up " + rp(TOPUP_MAX) + "." : (tooLow ? "Minimal top up " + rp(TOPUP_MIN) + "." : "");
  warn.textContent = msg;
  warn.classList.toggle("show", !!msg);
  $("topupAmount").setAttribute("aria-invalid", msg ? "true" : "false");
  $("topupNext").disabled = tooLow || tooHigh;
  syncTopupPresets(n.amt);
}
function openTopup(kid){
  state.topupPick = kid || "main";
  state.topupMethod = "qris";
  state.topupProvider = "";
  setTopupAmount("");
  renderTopupPicks();
  renderTopupMethods();
  updateTopupSummary();
  openSheet("topup");
  $("sheet").scrollTop = 0;
}
$("topupAmount").addEventListener("input", function(){
  var el = this;
  var raw = el.value;
  var caret = el.selectionStart || 0;
  var digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length;
  var digits = parseTopupDigits(raw);
  var formatted = formatTopupInput(digits);
  if (el.value !== formatted){
    el.value = formatted;
    var pos = 0, seen = 0;
    while (pos < formatted.length && seen < digitsBefore){
      if (/\d/.test(formatted[pos])) seen++;
      pos++;
    }
    try { el.setSelectionRange(pos, pos); } catch (e) {}
  }
  updateTopupSummary();
});
document.querySelectorAll("[data-tu-amt]").forEach(function(b){
  b.addEventListener("click", function(){
    setTopupAmount(b.getAttribute("data-tu-amt"));
    updateTopupSummary();
  });
});
function makePayCode(){
  var d = "";
  for (var i = 0; i < 12; i++) d += Math.floor(Math.random() * 10);
  if (state.topupMethod === "va") return "8808 " + d.slice(0, 4) + " " + d.slice(4, 8) + " " + d.slice(8, 12);
  if (state.topupMethod === "retail") return d.slice(0, 4) + " " + d.slice(4, 8) + " " + d.slice(8, 12);
  if (state.topupMethod === "debit") return "DEB-" + d.slice(0, 6);
  if (state.topupMethod === "credit") return "KRD-" + d.slice(0, 6);
  return d;
}
function copyTopupCode(raw, btn){
  function done(){
    btn.classList.add("copied");
    toast("Kode bayar disalin.");
    setTimeout(function(){ btn.classList.remove("copied"); }, 1600);
  }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(raw).then(done).catch(fallback);
  } else fallback();
  function fallback(){
    var ta = document.createElement("textarea");
    ta.value = raw;
    ta.style.position = "absolute"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    done();
  }
}
function drawQr(container, seed){
  container.innerHTML = "";
  container.className = "qr-grid";
  var s = seed * 7919 + 13;
  function rnd(){ s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
  for (var y = 0; y < 21; y++){
    for (var x = 0; x < 21; x++){
      var cell = document.createElement("i");
      var inTL = x < 8 && y < 8, inTR = x > 12 && y < 8, inBL = x < 8 && y > 12;
      var on;
      if (inTL || inTR || inBL){
        var lx = inTR ? x - 14 : x, ly = inBL ? y - 14 : y;
        on = (lx >= 0 && lx <= 6 && ly >= 0 && ly <= 6) &&
             (lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4));
      } else on = rnd() > 0.52;
      if (on) cell.className = "on";
      container.appendChild(cell);
    }
  }
}
function stopTopupTimer(){ if (topupTimer){ clearInterval(topupTimer); topupTimer = null; } }
function startTopupTimer(){
  stopTopupTimer();
  var left = 15 * 60;
  var el = $("tpCountdown");
  el.textContent = "15:00";
  topupTimer = setInterval(function(){
    left--;
    if (left < 0){
      stopTopupTimer();
      topupSession = null;
      toast("Waktu pembayaran habis. Buat ulang transaksi.");
      openSheet("topup");
      return;
    }
    el.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
  }, 1000);
}
$("topupNext").addEventListener("click", function(){
  var n = topupNumbers();
  if (n.amt <= 0){
    $("topupAmount").setAttribute("aria-invalid", "true");
    $("topupAmount").focus();
    toast("Isi nominal top up-nya dulu.");
    return;
  }
  if (n.amt < TOPUP_MIN){
    $("topupWarn").textContent = "Minimal top up " + rp(TOPUP_MIN) + ".";
    $("topupWarn").classList.add("show");
    $("topupAmount").setAttribute("aria-invalid", "true");
    $("topupAmount").focus();
    toast("Minimal top up " + rp(TOPUP_MIN) + ".");
    return;
  }
  if (n.amt > TOPUP_MAX){
    $("topupWarn").textContent = "Maksimal top up " + rp(TOPUP_MAX) + ".";
    $("topupWarn").classList.add("show");
    $("topupAmount").setAttribute("aria-invalid", "true");
    $("topupAmount").focus();
    toast("Maksimal top up " + rp(TOPUP_MAX) + ".");
    return;
  }
  var m = n.method;
  topupSession = {
    amt: n.amt, fee: n.fee, feeLabel: topupFeeSummaryLabel(m), total: n.total,
    method: state.topupMethod, provider: state.topupProvider,
    kid: state.topupPick, code: makePayCode(),
    token: Date.now() + "-" + Math.floor(Math.random() * 1e6)
  };
  $("tpMethodLine").textContent = m.label + (topupSession.provider ? " · " + topupSession.provider : "");
  var wrap = $("tpCodeWrap");
  if (state.topupMethod === "qris"){
    wrap.innerHTML =
      '<div class="tu-code-label">Pindai QRIS</div>' +
      '<div id="tpQr"></div>' +
      '<p class="tu-pay-hint">Pindai via bank / e-wallet.</p>';
    drawQr($("tpQr"), n.total);
  } else if (state.topupMethod === "ewallet"){
    wrap.innerHTML =
      '<div class="tu-code-label">Tagihan ' + escHtml(topupSession.provider) + "</div>" +
      '<div class="tu-code-row"><span class="tu-code-val">0812 ···· 3456</span></div>' +
      '<p class="tu-pay-hint">Konfirmasi di aplikasi ' + escHtml(topupSession.provider) + ".</p>";
  } else if (state.topupMethod === "debit"){
    wrap.innerHTML =
      '<div class="tu-card-ref"><span class="tu-m-ic" aria-hidden="true">' + m.icon + "</span>" +
      '<div class="tu-cr-tx"><b>Otorisasi Kartu Debit</b><span>Ref ' + topupSession.code + " · Biaya " + rp(n.fee) + "</span></div></div>" +
      '<p class="tu-pay-hint">Selesaikan otorisasi, lalu konfirmasi.</p>';
  } else if (state.topupMethod === "credit"){
    wrap.innerHTML =
      '<div class="tu-card-ref"><span class="tu-m-ic" aria-hidden="true">' + m.icon + "</span>" +
      '<div class="tu-cr-tx"><b>Otorisasi Kartu Kredit</b><span>Ref ' + topupSession.code + " · Biaya " + rp(n.fee) + "</span></div></div>" +
      '<p class="tu-pay-hint">Selesaikan otorisasi 3DS, lalu konfirmasi.</p>';
  } else {
    var codeLbl = state.topupMethod === "va"
      ? "Virtual Account · " + escHtml(topupSession.provider)
      : "Kode bayar · " + escHtml(topupSession.provider);
    var payHint = state.topupMethod === "va"
      ? "Transfer via m-banking / ATM " + escHtml(topupSession.provider) + "."
      : "Tunjukkan kode ke kasir " + escHtml(topupSession.provider) + ".";
    wrap.innerHTML =
      '<div class="tu-code-label">' + codeLbl + "</div>" +
      '<div class="tu-code-row"><span class="tu-code-val" id="tpCode">' + topupSession.code + "</span>" +
      '<button type="button" class="copy-btn" id="tpCopyBtn" aria-label="Salin kode bayar">' + TOPUP_COPY_SVG + "</button></div>" +
      '<p class="tu-pay-hint">' + payHint + "</p>";
    var cbtn = $("tpCopyBtn");
    if (cbtn){
      var rawCode = topupSession.code.replace(/\s+/g, "");
      cbtn.addEventListener("click", function(){ copyTopupCode(rawCode, cbtn); });
    }
  }
  $("tpKantong").textContent = sourceName(state.topupPick);
  $("tpNominal").textContent = rp(n.amt);
  $("tpFeeLabel").textContent = topupSession.feeLabel;
  $("tpFee").textContent = rp(n.fee);
  $("tpTotal").textContent = rp(n.total);
  $("tpCredit").textContent = rp(n.amt);
  openSheet("topup-pay");
  $("sheet").scrollTop = 0;
  startTopupTimer();
});
$("tpBackBtn").addEventListener("click", function(){
  stopTopupTimer();
  topupSession = null;
  openSheet("topup");
  $("sheet").scrollTop = 0;
});
$("tpPaidBtn").addEventListener("click", function(){
  if (!topupSession) return;
  stopTopupTimer();
  var s = topupSession;
  var m = TOPUP_METHODS[s.method];
  $("tpCheckMethod").textContent = s.provider ? m.label + " · " + s.provider : m.label;
  openSheet("topup-check");
  $("sheet").scrollTop = 0;
  setTimeout(function(){
    if (!topupSession || topupSession.token !== s.token) return;
    topupSession = null;
    addBalance(s.kid, s.amt);
    var methodTitle = m.label + (s.provider ? " " + s.provider : "");
    state.txs.unshift({
      name: "Top up via " + methodTitle,
      kantong: sourceShortName(s.kid) + " · Biaya " + rp(s.fee) + " · Total " + rp(s.total),
      kid: s.kid,
      when: "Baru saja",
      amt: s.amt,
      fee: s.fee,
      total: s.total
    });
    refreshMoney(true);
    if (currentScreen === "detail") renderDetail();
    var destLbl = sourceName(s.kid);
    var bd =
      '<div class="calc-row"><span>Metode</span><b>' + escHtml(methodTitle) + "</b></div>" +
      '<div class="calc-row"><span>Tujuan</span><b>' + escHtml(destLbl) + "</b></div>" +
      '<div class="calc-row"><span>Nominal</span><b>' + rp(s.amt) + "</b></div>" +
      '<div class="calc-row"><span>' + escHtml(s.feeLabel) + "</span><b>" + rp(s.fee) + "</b></div>" +
      '<div class="calc-row"><span>Total bayar</span><b>' + rp(s.total) + "</b></div>" +
      '<div class="calc-row total"><span>Saldo masuk</span><b>' + rp(s.amt) + "</b></div>";
    openSuccess("Pembayaran terverifikasi", rp(s.amt) + " masuk ke " + destLbl + " · saldo " + rp(sourceBal(s.kid)), bd);
  }, 1900);
});

/* ================= BAGI KE KANTONG ================= */
var allocManualVals = {};
var templateReturnToAlloc = false;
function allocateValues(){
  if (state.allocMode === "template"){
    var amt = Math.max(0, Math.round(parseFloat($("allocAmount").value) || 0));
    return amt > 0 ? splitAmounts(amt) : KANTONG.map(function(){ return 0; });
  }
  return KANTONG.map(function(k){ return Math.max(0, Math.round(allocManualVals[k.id] || 0)); });
}
function renderAllocateRows(){
  var wrap = $("allocRows"); wrap.innerHTML = "";
  var tplWrap = $("allocTplWrap");
  tplWrap.style.display = state.allocMode === "template" ? "" : "none";
  if (state.allocMode === "template"){
    var vals = allocateValues();
    KANTONG.forEach(function(k, i){
      var row = document.createElement("div");
      row.className = "split-row";
      row.innerHTML =
        '<span class="s-dot" style="background:' + k.color + '"></span>' +
        '<span class="s-name">' + k.name + "</span>" +
        '<span class="s-pct">' + k.pct + '%</span>' +
        '<b data-alloc-amt="' + k.id + '">' + rp(vals[i]) + "</b>";
      wrap.appendChild(row);
    });
  } else {
    KANTONG.forEach(function(k){
      var row = document.createElement("div");
      row.className = "alloc-manual-row";
      var curVal = allocManualVals[k.id] || "";
      row.innerHTML =
        '<span class="s-dot" style="background:' + k.color + '"></span>' +
        '<span class="am-tx"><b>' + k.name + "</b><small>Saldo " + rp(k.bal) + "</small></span>" +
        '<input type="number" min="0" inputmode="numeric" placeholder="0" value="' + curVal + '" data-alloc-man="' + k.id + '" aria-label="Alokasi ' + k.name + '" />';
      wrap.appendChild(row);
    });
    wrap.querySelectorAll("[data-alloc-man]").forEach(function(inp){
      inp.addEventListener("input", function(){
        allocManualVals[inp.getAttribute("data-alloc-man")] = Math.max(0, parseFloat(inp.value) || 0);
        updateAllocateSummary();
      });
    });
  }
}
function updateAllocateSummary(){
  var vals = allocateValues();
  var total = vals.reduce(function(a, b){ return a + b; }, 0);
  var remain = state.mainBal - total;
  if (state.allocMode === "template"){
    KANTONG.forEach(function(k, i){
      var cell = document.querySelector('[data-alloc-amt="' + k.id + '"]');
      if (cell) cell.textContent = rp(vals[i]);
    });
  }
  $("allocAvail").textContent = rp(state.mainBal);
  $("allocSumTotal").textContent = rp(total);
  var remEl = $("allocSumRemain");
  remEl.textContent = remain >= 0 ? rp(remain) : "−" + rp(Math.abs(remain));
  remEl.style.color = remain >= 0 ? "var(--green)" : "var(--red)";
  var warn = $("allocWarn");
  var msg = "";
  if (state.mainBal <= 0) msg = "Saldo Utama kosong.";
  else if (total > state.mainBal) msg = "Melebihi Saldo Utama (" + rp(total - state.mainBal) + ").";
  warn.textContent = msg;
  warn.classList.toggle("show", !!msg);
  $("allocConfirm").disabled = !(total > 0 && total <= state.mainBal);
}
function openAllocate(){
  allocManualVals = {};
  $("allocAmount").value = "";
  document.querySelectorAll("[data-alloc-pct]").forEach(function(b){ b.classList.remove("sel"); });
  document.querySelectorAll("[data-alloc-mode]").forEach(function(b){
    var on = b.getAttribute("data-alloc-mode") === state.allocMode;
    b.classList.toggle("sel", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  renderAllocateRows();
  updateAllocateSummary();
  openSheet("allocate");
  $("sheet").scrollTop = 0;
}
$("allocModes").addEventListener("click", function(e){
  var b = e.target.closest("[data-alloc-mode]");
  if (!b) return;
  state.allocMode = b.getAttribute("data-alloc-mode");
  document.querySelectorAll("[data-alloc-mode]").forEach(function(x){
    var on = x === b;
    x.classList.toggle("sel", on);
    x.setAttribute("aria-selected", on ? "true" : "false");
  });
  renderAllocateRows();
  updateAllocateSummary();
});
$("allocAmount").addEventListener("input", function(){
  document.querySelectorAll("[data-alloc-pct]").forEach(function(b){ b.classList.remove("sel"); });
  updateAllocateSummary();
});
document.querySelectorAll("[data-alloc-pct]").forEach(function(b){
  b.addEventListener("click", function(){
    var pct = parseInt(b.getAttribute("data-alloc-pct"), 10);
    var amt = pct === 100 ? state.mainBal : Math.floor(state.mainBal * pct / 100);
    $("allocAmount").value = amt > 0 ? amt : "";
    document.querySelectorAll("[data-alloc-pct]").forEach(function(x){ x.classList.toggle("sel", x === b); });
    updateAllocateSummary();
  });
});
$("allocEditTplBtn").addEventListener("click", function(){
  templateReturnToAlloc = true;
  openTemplate();
});
$("kantongAllocBtn").addEventListener("click", openAllocate);
$("kantongMoveBtn").addEventListener("click", function(){ openMove(); });
$("allocConfirm").addEventListener("click", function(){
  var vals = allocateValues();
  var total = vals.reduce(function(a, b){ return a + b; }, 0);
  if (total <= 0){ toast("Isi nominal yang mau dibagi dulu."); return; }
  if (total > state.mainBal){ toast("Melebihi Saldo Utama."); return; }
  state.mainBal -= total;
  var bd = "";
  KANTONG.forEach(function(k, i){
    if (vals[i] > 0){
      k.bal += vals[i];
      k.cap = Math.max(k.cap, k.bal);
      bd += '<div class="calc-row"><span>' + k.name + "</span><b>" + rp(vals[i]) + "</b></div>";
    }
  });
  bd += '<div class="calc-row total"><span>Sisa Saldo Utama</span><b>' + rp(state.mainBal) + "</b></div>";
  state.txs.unshift({
    name: "Bagi ke kantong",
    kantong: state.allocMode === "template" ? "Template" : "Manual",
    kid: "main",
    when: "Baru saja",
    amt: total,
    internal: true
  });
  refreshMoney(true);
  openSuccess("Berhasil dibagi", rp(total) + " dibagi ke kantong · sisa Saldo Utama " + rp(state.mainBal), bd);
});

/* ================= PINDAH / TARIK ================= */
function renderMovePicks(){
  renderPicks($("moveFromPicks"), state.moveFrom, function(id){
    state.moveFrom = id; renderMovePicks(); checkMove();
  }, { showBal: true, includeMain: true, mainLast: true, showLock: true });
  renderPicks($("moveToPicks"), state.moveTo, function(id){
    state.moveTo = id; renderMovePicks(); checkMove();
  }, { showBal: false, includeMain: true });
}
function checkMove(){
  var amt = parseFloat($("moveAmount").value) || 0;
  var bal = sourceBal(state.moveFrom);
  var warn = $("moveWarn");
  var msg = "";
  if (state.moveFrom === state.moveTo) msg = "Asal dan tujuan tidak boleh sama.";
  else if (state.moveFrom === "kos" && state.kosLocked) msg = "Kantong Kos terkunci.";
  else if (amt > bal && amt > 0) msg = "Saldo " + sourceShortName(state.moveFrom) + " kurang " + rp(amt - bal) + ".";
  warn.textContent = msg;
  warn.classList.toggle("show", !!msg);
  return !msg && amt > 0;
}
function openMove(fromId, toId){
  state.moveFrom = fromId || "makan";
  state.moveTo = toId || (state.moveFrom === "main" ? "makan" : "main");
  if (state.moveTo === state.moveFrom) state.moveTo = state.moveFrom === "main" ? "makan" : "main";
  $("moveAmount").value = "";
  renderMovePicks(); checkMove();
  openSheet("move");
  $("sheet").scrollTop = 0;
}
$("moveAmount").addEventListener("input", checkMove);
$("moveConfirm").addEventListener("click", function(){
  var amt = parseFloat($("moveAmount").value) || 0;
  if (state.moveFrom === "kos" && state.kosLocked){ checkMove(); toast("Kantong Kos terkunci."); return; }
  if (amt <= 0){ toast("Isi nominal yang mau dipindahkan dulu."); return; }
  if (!checkMove()) return;
  addBalance(state.moveFrom, -amt);
  addBalance(state.moveTo, amt);
  var isWithdraw = state.moveTo === "main";
  var title = isWithdraw
    ? "Tarik " + sourceShortName(state.moveFrom) + " → Saldo Utama"
    : "Pindah " + sourceShortName(state.moveFrom) + " → " + sourceShortName(state.moveTo);
  state.txs.unshift({
    name: title,
    kantong: sourceShortName(state.moveTo),
    kid: state.moveTo,
    fromKid: state.moveFrom,
    when: "Baru saja",
    amt: amt,
    internal: true
  });
  refreshMoney(true);
  if (currentScreen === "detail") renderDetail();
  openSuccess(isWithdraw ? "Berhasil ditarik" : "Berhasil dipindahkan", rp(amt) + " dari " + sourceName(state.moveFrom) + " ke " + sourceName(state.moveTo) + ".");
});

/* ================= TABUNGAN / TARGET ================= */
function renderGoalPicks(){
  renderPicks($("goalPicks"), state.goalPick, function(id){
    state.goalPick = id; renderGoalPicks(); checkGoal();
  }, { showBal: true, includeMain: true, showLock: true });
}
function checkGoal(){
  var amt = parseFloat($("goalAmount").value) || 0;
  var bal = sourceBal(state.goalPick);
  var warn = $("goalWarn");
  var msg = "";
  if (!goalById(state.activeGoalId)) msg = "";
  else if (state.goalPick === "kos" && state.kosLocked && amt > 0) msg = "Kantong Kos terkunci.";
  else if (amt > bal && amt > 0) msg = "Saldo " + sourceShortName(state.goalPick) + " hanya " + rp(bal) + ".";
  warn.textContent = msg;
  warn.classList.toggle("show", !!msg);
  return !msg && amt > 0;
}
function openGoalSheet(goalId){
  state.activeGoalId = goalId;
  state.goalPick = "main";
  renderGoals();
  renderGoalPicks(); checkGoal();
  openSheet("goal");
}
$("goalNewBtn").addEventListener("click", openGoalForm);
$("goalCancelBtn").addEventListener("click", function(){
  closeGoalForm();
  $("scr-kantong").scrollTo({ top: 0, behavior: "smooth" });
});
$("goalCreateBtn").addEventListener("click", function(){
  var name = $("goalNameInput").value.trim();
  var target = parseFloat($("goalTargetInput").value) || 0;
  var note = $("goalNoteInput").value.trim();
  if (!name){ toast("Isi nama targetnya dulu."); $("goalNameInput").focus(); return; }
  if (target <= 0){ toast("Isi jumlah targetnya dulu."); $("goalTargetInput").focus(); return; }
  var g = { id: "g" + Date.now(), name: name, note: note, target: target, saved: 0 };
  state.goals.unshift(g);
  state.activeGoalId = g.id;
  $("goalNameInput").value = ""; $("goalTargetInput").value = ""; $("goalNoteInput").value = "";
  closeGoalForm();
  renderGoals();
  $("scr-kantong").scrollTo({ top: 0, behavior: "smooth" });
  toast("Target “" + name + "” dibuat.");
});
document.querySelectorAll("[data-goal-amt]").forEach(function(b){
  b.addEventListener("click", function(){
    $("goalAmount").value = b.getAttribute("data-goal-amt");
    document.querySelectorAll("[data-goal-amt]").forEach(function(x){ x.classList.toggle("sel", x === b); });
    checkGoal();
  });
});
$("goalAmount").addEventListener("input", checkGoal);
$("goalConfirm").addEventListener("click", function(){
  var g = goalById(state.activeGoalId);
  if (!g){ toast("Buat target dulu."); closeSheet(); return; }
  var amt = parseFloat($("goalAmount").value) || 0;
  if (amt <= 0){ toast("Isi nominal tabungannya dulu."); return; }
  if (!checkGoal()) return;
  addBalance(state.goalPick, -amt);
  g.saved += amt;
  pushTx("Nabung — " + g.name, sourceShortName(state.goalPick), state.goalPick, -amt);
  renderGoals();
  refreshMoney(true);
  openSuccess("Tabungan bertambah", rp(amt) + " dari " + sourceName(state.goalPick) + " · " + g.name + " terkumpul " + rp(g.saved) + " / " + rp(g.target));
});
function checkGoalWithdraw(){
  var g = goalById(state.activeGoalId);
  var amt = parseFloat($("gwAmount").value) || 0;
  var warn = $("gwWarn");
  var msg = "";
  if (!g || g.saved <= 0) msg = "Belum ada dana terkumpul.";
  else if (amt > g.saved) msg = "Melebihi dana terkumpul (" + rp(g.saved) + ").";
  warn.textContent = msg;
  warn.classList.toggle("show", !!msg);
  $("gwConfirm").disabled = !(g && amt > 0 && amt <= g.saved);
  return !msg && amt > 0 && g && amt <= g.saved;
}
function openGoalWithdrawSheet(goalId){
  var g = goalById(goalId);
  if (!g || g.saved <= 0){ toast("Belum ada dana untuk ditarik."); return; }
  state.activeGoalId = goalId;
  $("gwSheetTitle").textContent = "Tarik · " + g.name;
  $("gwSheetInfo").textContent = "Terkumpul " + rp(g.saved);
  $("gwAmount").value = "";
  document.querySelectorAll("[data-gw-pct]").forEach(function(b){ b.classList.remove("sel"); });
  checkGoalWithdraw();
  openSheet("goal-withdraw");
  $("sheet").scrollTop = 0;
}
document.querySelectorAll("[data-gw-pct]").forEach(function(b){
  b.addEventListener("click", function(){
    var g = goalById(state.activeGoalId);
    if (!g) return;
    var pct = parseInt(b.getAttribute("data-gw-pct"), 10);
    var amt = pct === 100 ? g.saved : Math.floor(g.saved * pct / 100);
    $("gwAmount").value = amt > 0 ? amt : "";
    document.querySelectorAll("[data-gw-pct]").forEach(function(x){ x.classList.toggle("sel", x === b); });
    checkGoalWithdraw();
  });
});
$("gwAmount").addEventListener("input", function(){
  document.querySelectorAll("[data-gw-pct]").forEach(function(b){ b.classList.remove("sel"); });
  checkGoalWithdraw();
});
$("gwConfirm").addEventListener("click", function(){
  var g = goalById(state.activeGoalId);
  if (!g){ closeSheet(); return; }
  var amt = parseFloat($("gwAmount").value) || 0;
  if (amt <= 0){ toast("Isi nominal yang mau ditarik dulu."); return; }
  if (!checkGoalWithdraw()) return;
  g.saved -= amt;
  addBalance("main", amt);
  pushTx("Tarik tabungan — " + g.name, "Saldo Utama", "main", amt);
  renderGoals();
  refreshMoney(true);
  openSuccess("Dana tabungan ditarik", rp(amt) + " kembali ke Saldo Utama · sisa " + g.name + " " + rp(g.saved) + " / " + rp(g.target));
});

/* ================= TEMPLATE EDITOR ================= */
function openTemplate(){
  var wrap = $("tplRows"); wrap.innerHTML = "";
  KANTONG.forEach(function(k){
    var row = document.createElement("div");
    row.className = "tpl-row";
    row.innerHTML =
      '<span class="s-dot" style="background:' + k.color + '"></span>' +
      '<span class="t-name">' + k.name + "</span>" +
      '<input type="number" min="0" max="100" value="' + k.pct + '" data-tpl="' + k.id + '" inputmode="numeric" />' +
      '<span class="t-pct">%</span>';
    wrap.appendChild(row);
  });
  wrap.querySelectorAll("[data-tpl]").forEach(function(inp){
    inp.addEventListener("input", updateTplTotal);
  });
  updateTplTotal();
  openSheet("template");
}
function tplTotal(){
  var t = 0;
  document.querySelectorAll("[data-tpl]").forEach(function(inp){ t += parseInt(inp.value, 10) || 0; });
  return t;
}
function updateTplTotal(){
  var t = tplTotal(), el = $("tplTotalVal");
  el.textContent = t + "%";
  el.className = t === 100 ? "good" : "bad";
  $("tplSave").disabled = t !== 100;
}
$("editTemplateBtn").addEventListener("click", function(){ templateReturnToAlloc = false; openTemplate(); });
$("profileTemplateBtn").addEventListener("click", function(){ templateReturnToAlloc = false; openTemplate(); });
$("tplSave").addEventListener("click", function(){
  if (tplTotal() !== 100) return;
  document.querySelectorAll("[data-tpl]").forEach(function(inp){
    kantongById(inp.getAttribute("data-tpl")).pct = parseInt(inp.value, 10) || 0;
  });
  renderKantongFull();
  toast("Template disimpan.");
  if (templateReturnToAlloc){
    templateReturnToAlloc = false;
    openAllocate();
  } else {
    closeSheet();
  }
});

/* ================= SHARED REFRESH ================= */
function pushTx(name, kantong, kid, amt){
  state.txs.unshift({ name: name, kantong: kantong, kid: kid, when: "Baru saja", amt: amt });
}
function refreshMoney(animate){
  renderHero(animate);
  renderKantongGrid();
  renderKantongFull();
  renderTxs();
  renderGoal();
  renderFx();
  document.querySelectorAll("[data-bal]").forEach(function(el){
    el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
  });
}

/* ================= PROFIL MISC ================= */
$("bioToggle").addEventListener("change", function(){
  toast(this.checked ? "Biometrik diaktifkan." : "Biometrik dimatikan. Masuk aplikasi memakai PIN.");
});
$("langBtn").addEventListener("click", function(){
  var el = $("langVal");
  var en = el.textContent !== "English";
  el.textContent = en ? "English" : "Indonesia";
  toast(en ? "Language: English." : "Bahasa: Indonesia.");
});
$("helpBtn").addEventListener("click", function(){ toast(PERSONA.helpToast); });
$("blockBtn").addEventListener("click", function(){ toast(PERSONA.blockToast); });
function tickClock(){
  var d = new Date();
  $("clock").textContent = String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");
}
tickClock(); setInterval(tickClock, 30000);

function applyPersona(){
  document.title = PERSONA.title;
  $("splashTagline").textContent = PERSONA.tagline;
  $("loginId").value = PERSONA.email;
  $("loginBadge").textContent = PERSONA.badge;
  $("pinAvatar").textContent = PERSONA.initials;
  $("pinName").textContent = PERSONA.name;
  $("homeAvatar").textContent = PERSONA.initials;
  $("homeGreet").textContent = "Halo, " + PERSONA.name;
  $("chipRemittance").innerHTML = PERSONA.chipRemittance;
  $("goalNameInput").placeholder = PERSONA.goalPlaceholder;
  $("spPeopleNames").placeholder = PERSONA.splitPlaceholder;
  $("notif1Sub").innerHTML = PERSONA.notif1;
  $("notif2Sub").textContent = PERSONA.notif2;
  $("profileAvatar").textContent = PERSONA.initials;
  $("profileName").textContent = PERSONA.name;
  $("profileBio").textContent = PERSONA.bio;
  $("profileCurVal").textContent = PERSONA.currencyLabel;
  if (IS_LOCAL){
    $("heroBottomLabel").textContent = "";
    $("heroBottomAmt").textContent = "";
    $("rvFromLabel").textContent = "Dari · USD";
    $("rvFrom").textContent = "$0,00";
    $("rvRate").textContent = "1 USD = Rp16.200";
  }
}

/* ================= INIT ================= */
applyPersona();
bindGoto();
renderKantongGrid();
renderHero(false);
renderTxs();
renderFx();
renderKantongFull();
renderSplits();
renderGoal();
