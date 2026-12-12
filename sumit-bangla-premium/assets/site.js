(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "sumit-neel-user", LKEY = "sumit-neel-lang", AKEY = "sumit-neel-admit";
  var root = document.documentElement;

  /* ---------- Bangla and English ---------- */
  function setLang(l) {
    root.setAttribute("data-lang", l); root.lang = l;
    document.title = root.getAttribute("data-title-" + l);
    document.querySelectorAll("[data-label-bn]").forEach(function (n) { n.setAttribute("aria-label", n.getAttribute("data-label-" + l)); });
    document.querySelectorAll("option[data-bn]").forEach(function (n) { n.textContent = n.getAttribute("data-" + l); });
    try { localStorage.setItem(LKEY, l); } catch (e) {}
  }
  setLang(root.getAttribute("data-lang") === "en" ? "en" : "bn");
  document.getElementById("lang").addEventListener("click", function () { setLang(root.getAttribute("data-lang") === "bn" ? "en" : "bn"); });

  /* ---------- the account kept in this browser (a demo: no server) ---------- */
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function write(u) { try { localStorage.setItem(KEY, JSON.stringify(u)); return true; } catch (e) { return false; } }
  var user = read();
  var signedIn = !!(user && user.signedIn);
  function paintAccount() {
    document.querySelectorAll("[data-in]").forEach(function (n) { n.hidden = !signedIn; });
    document.querySelectorAll("[data-out]").forEach(function (n) { n.hidden = signedIn; });
    if (signedIn && $("meName")) $("meName").textContent = user.name;
  }
  function both(el, bn, en) {                 /* text in both languages; the stylesheet shows one */
    el.textContent = "";
    [["bn", bn], ["en", en]].forEach(function (p) { var s = document.createElement("span"); s.lang = p[0]; s.textContent = p[1]; el.appendChild(s); });
  }
  var BATCH = { ssc: ["SSC বাংলা", "SSC Bangla"], hsc: ["HSC বাংলা", "HSC Bangla"], adm: ["ভর্তি পরীক্ষার বাংলা", "Admission test Bangla"] };
  var CLS = { "9": ["নবম শ্রেণি", "Class 9", "ssc"], "10": ["দশম শ্রেণি", "Class 10", "ssc"], "11": ["একাদশ শ্রেণি", "Class 11", "hsc"], "12": ["দ্বাদশ শ্রেণি", "Class 12", "hsc"], "other": ["অন্য", "Other", "adm"] };
  paintAccount();
  if ($("logout")) $("logout").addEventListener("click", function () {
    user.signedIn = false; write(user); location.href = "index.html";
  });

  /* ---------- dropdowns ---------- */
  var dds = Array.prototype.slice.call(document.querySelectorAll(".dd"));
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  function setOpen(dd, open) {
    if (open) dd.setAttribute("data-open", ""); else dd.removeAttribute("data-open");
    dd.querySelector(".dd__btn").setAttribute("aria-expanded", open ? "true" : "false");
  }
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) setOpen(d, false); }); }
  dds.forEach(function (dd) {
    var btn = dd.querySelector(".dd__btn"), timer, hovering = false;
    btn.addEventListener("click", function () {
      /* under a mouse the menu is already open from the hover, so a click keeps it open instead of closing it */
      var open = hovering ? true : !dd.hasAttribute("data-open");
      closeAll(dd); setOpen(dd, open);
    });
    if (canHover) {
      dd.addEventListener("mouseenter", function () { hovering = true; clearTimeout(timer); closeAll(dd); setOpen(dd, true); });
      dd.addEventListener("mouseleave", function () { hovering = false; timer = setTimeout(function () { setOpen(dd, false); }, 160); });
    }
    dd.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setOpen(dd, false); }); });
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) setOpen(dd, false); });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".dd")) closeAll(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = document.querySelector(".dd[data-open]");
    if (open) { setOpen(open, false); open.querySelector(".dd__btn").focus(); }
  });

  /* ---------- the menu sheet ---------- */
  var menu = $("menu");
  $("openMenu").addEventListener("click", function () { closeAll(); menu.showModal(); });
  menu.addEventListener("click", function (e) {
    if (e.target === menu || e.target.closest("[data-close]") || e.target.closest("a")) menu.close();
  });

  /* ---------- form helpers ---------- */
  function latin(s) { return s.replace(/[০-৯]/g, function (ch) { return String("০১২৩৪৫৬৭৮৯".indexOf(ch)); }); }
  function mobile(s) { return latin(s).replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, ""); }
  function okMobile(s) { return /^01[3-9]\d{8}$/.test(s); }
  function mark(id, bad) {
    var f = $(id); f.classList.toggle("bad", bad);
    f.querySelector(".err").hidden = !bad;
    f.querySelector("input,textarea").setAttribute("aria-invalid", bad ? "true" : "false");
    return bad;
  }
  function firstBad(pairs) {
    var first = null;
    pairs.forEach(function (p) { if (mark(p[0], p[1]) && !first) first = p[2]; });
    if (first) $(first).focus();
    return !!first;
  }

  /* ---------- admission ---------- */
  var admit = $("admitForm");
  if (admit) {
    var want = new URLSearchParams(location.search).get("batch");
    if (want && admit.querySelector('option[value="' + want.replace(/[^a-z0-9]/g, "") + '"]')) $("batch").value = want;
    admit.addEventListener("submit", function (e) {
      e.preventDefault();
      if (firstBad([["f-name", $("name").value.trim().length < 2, "name"], ["f-phone", !okMobile(mobile($("phone").value)), "phone"]])) return;
      try { localStorage.setItem(AKEY, JSON.stringify({ batch: $("batch").value })); } catch (err) {}
      admit.hidden = true; $("admitDone").hidden = false; $("admitDone").focus();
    });
    $("admitAgain").addEventListener("click", function () { admit.reset(); $("admitDone").hidden = true; admit.hidden = false; $("name").focus(); });
  }

  /* ---------- register ---------- */
  var reg = $("regForm");
  if (reg) reg.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("rname").value.trim(), phone = mobile($("rphone").value);
    if (firstBad([["r-name", name.length < 2, "rname"], ["r-phone", !okMobile(phone), "rphone"], ["r-pass", $("rpass").value.length < 6, "rpass"]])) return;
    user = { name: name, phone: phone, cls: $("rclass").value, signedIn: true };
    write(user);
    location.href = "me.html";
  });

  /* ---------- login ---------- */
  var login = $("loginForm");
  if (login) login.addEventListener("submit", function (e) {
    e.preventDefault();
    var phone = mobile($("lphone").value);
    var known = !!(user && user.phone === phone);
    if (firstBad([["l-phone", !known, "lphone"], ["l-pass", $("lpass").value.length < 1, "lpass"]])) return;
    user.signedIn = true; write(user);
    location.href = "me.html";
  });

  /* ---------- resources ---------- */
  var gets = document.querySelectorAll("[data-get]");
  if (gets.length) {
    if (signedIn) {
      $("gate").hidden = true;
      $("gateIn").hidden = false;
      $("gateName").textContent = user.name;
    }
    gets.forEach(function (b) {
      b.addEventListener("click", function () {
        if (!signedIn) { location.href = "register.html"; return; }
        b.disabled = true; both(b, "নমুনা সাইটে ফাইল নেই", "No file on the sample site");
      });
    });
  }


  /* ---------- lines of verse, shuffled on request (all long out of copyright) ---------- */
  var VERSES = [
    ["হে বঙ্গ, ভাণ্ডারে তব বিবিধ রতন", "O Bengal, your stores hold jewels of every kind.", "মাইকেল মধুসূদন দত্ত, “বঙ্গভাষা”", "Michael Madhusudan Dutt, “Bangabhasha”"],
    ["যে সবে বঙ্গেত জন্মি হিংসে বঙ্গবাণী। সে সব কাহার জন্ম নির্ণয় ন জানি॥", "Those born in Bengal who scorn the Bengali tongue: whose children they are, I cannot tell.", "আবদুল হাকিম, “বঙ্গবাণী”", "Abdul Hakim, “Bangabani”"],
    ["চিত্ত যেথা ভয়শূন্য, উচ্চ যেথা শির", "Where the mind is without fear and the head is held high", "রবীন্দ্রনাথ ঠাকুর, “নৈবেদ্য”", "Rabindranath Tagore, “Naivedya”"],
    ["সবার উপরে মানুষ সত্য, তাহার উপরে নাই", "Above all is humanity; there is nothing above that.", "চণ্ডীদাস", "Chandidas"],
    ["আমার সন্তান যেন থাকে দুধে ভাতে", "May my children always have milk and rice.", "ভারতচন্দ্র রায়গুণাকর, “অন্নদামঙ্গল”", "Bharatchandra Ray, “Annadamangal”"],
    ["সতত, হে নদ, তুমি পড় মোর মনে", "Always, O river, you come to my mind.", "মাইকেল মধুসূদন দত্ত, “কপোতাক্ষ নদ”", "Michael Madhusudan Dutt, “Kapotaksha Nad”"]
  ];
  var vNext = $("vNext");
  if (vNext) {
    var order = [], shownVerse = 0, box = $("verse");
    function deal() {                       /* a fresh shuffle that never opens on the line just shown */
      order = VERSES.map(function (_, i) { return i; }).filter(function (i) { return i !== shownVerse; });
      for (var i = order.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), tmp = order[i]; order[i] = order[k]; order[k] = tmp; }
    }
    vNext.addEventListener("click", function () {
      if (!order.length) deal();
      shownVerse = order.shift();
      var v = VERSES[shownVerse];
      box.classList.add("swap");
      setTimeout(function () {
        $("vLine").textContent = v[0]; $("vGloss").textContent = v[1]; $("vByBn").textContent = v[2]; $("vByEn").textContent = v[3];
        box.classList.remove("swap");
      }, 160);
    });
  }

  /* ---------- resources: one batch at a time ---------- */
  function chips(sel, apply) {
    var all = Array.prototype.slice.call(document.querySelectorAll(sel));
    all.forEach(function (c) {
      c.addEventListener("click", function () {
        all.forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
        apply(c.getAttribute("data-v"));
      });
    });
    return all;
  }
  if (document.querySelector("[data-rchip]")) {
    var rch = chips("[data-rchip]", function (v) {
      document.querySelectorAll(".rgroup").forEach(function (g) { g.hidden = v !== "all" && g.getAttribute("data-grp") !== v; });
    });
    var wantGrp = location.hash.replace("#", "");
    rch.forEach(function (c) { if (c.getAttribute("data-v") === wantGrp) c.click(); });
  }

  /* ---------- notices: search and kind ---------- */
  var nSearch = $("nSearch");
  if (nSearch) {
    var kind = "all", rows = Array.prototype.slice.call(document.querySelectorAll(".notices li"));
    var sift = function () {
      var q = latin(nSearch.value.trim().toLowerCase()), shown = 0;
      rows.forEach(function (r) {
        var ok = (kind === "all" || r.getAttribute("data-cat") === kind) && (!q || latin(r.textContent.toLowerCase()).indexOf(q) > -1);
        r.hidden = !ok; if (ok) shown++;
      });
      $("nEmpty").hidden = shown > 0;
    };
    chips("[data-nchip]", function (v) { kind = v; sift(); });
    nSearch.addEventListener("input", sift);
  }

  /* ---------- the WhatsApp button (no invite link on the sample) ---------- */
  if ($("waBtn")) $("waBtn").addEventListener("click", function () { $("waSay").hidden = false; });

  /* ---------- contact ---------- */
  var msg = $("msgForm");
  if (msg) {
    msg.addEventListener("submit", function (e) {
      e.preventDefault();
      if (firstBad([["c-name", $("cname").value.trim().length < 2, "cname"], ["c-phone", !okMobile(mobile($("cphone").value)), "cphone"], ["c-text", $("ctext").value.trim().length < 5, "ctext"]])) return;
      msg.hidden = true; $("msgDone").hidden = false; $("msgDone").focus();
    });
    $("msgAgain").addEventListener("click", function () { msg.reset(); $("msgDone").hidden = true; msg.hidden = false; $("cname").focus(); });
  }

  /* ---------- my page ---------- */
  if ($("meIn")) {
    $("meOut").hidden = signedIn; $("meIn").hidden = !signedIn;
    if (signedIn) {
      var c = CLS[user.cls] || CLS.other;
      $("mName").textContent = user.name; $("mHello").textContent = user.name;
      both($("mClass"), c[0], c[1]);
      $("mPhone").textContent = user.phone;
      document.querySelectorAll("[data-mres]").forEach(function (n) { n.hidden = n.getAttribute("data-mres") !== c[2]; });
      $("mResAll").setAttribute("href", "resources.html#" + c[2]);
      var sent = null; try { sent = JSON.parse(localStorage.getItem(AKEY)); } catch (err) {}
      if (sent && BATCH[sent.batch]) { $("mAdmitNone").hidden = true; $("mAdmitSent").hidden = false; both($("mAdmitBatch"), BATCH[sent.batch][0], BATCH[sent.batch][1]); }
      $("mLogout").addEventListener("click", function () { user.signedIn = false; write(user); location.href = "index.html"; });
    }
  }

  if ($("yr")) $("yr").textContent = new Date().getFullYear();
})();
