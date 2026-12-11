/* ==========================================================================
   Osmara - main.js
   Plain JavaScript, no libraries. Each block below checks whether its page
   element exists, so the same file runs on every page.

   1. Helpers
   2. Header and mobile menu
   3. Dates and the availability bar
   4. Rooms list
   5. Room page
   6. Booking page
   7. Gallery and lightbox
   8. Contact and newsletter forms
   ========================================================================== */
(function () {
  "use strict";

  /* 1. HELPERS ------------------------------------------------------------ */
  var $ = function (id) { return document.getElementById(id); };
  var DAY = 86400000;
  function money(n) { return OSMARA.currency + Math.round(n).toLocaleString("en-US"); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function parse(s) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return p ? new Date(+p[1], +p[2] - 1, +p[3]) : null; }
  function nights(a, b) { var x = parse(a), y = parse(b); return x && y ? Math.round((y - x) / DAY) : 0; }
  function pretty(s) { var d = parse(s); return d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""; }
  function room(id) { for (var i = 0; i < OSMARA.rooms.length; i++) { if (OSMARA.rooms[i].id === id) return OSMARA.rooms[i]; } return null; }
  function query(name) { return new URLSearchParams(location.search).get(name); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function fieldError(input, message) {          /* show or clear the message under a field */
    var box = input.closest(".field"), msg = box.querySelector(".error");
    box.classList.toggle("has-error", !!message);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message && !msg) { msg = el("p", "error"); msg.id = input.id + "-error"; input.setAttribute("aria-describedby", msg.id); box.appendChild(msg); }
    if (msg) { msg.textContent = message || ""; msg.hidden = !message; }
    return !message;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  /* 2. HEADER AND MOBILE MENU -------------------------------------------- */
  var header = document.querySelector(".header"), toggle = $("navToggle"), nav = $("nav");
  if (header) {
    var stuck = function () { header.classList.toggle("is-stuck", window.scrollY > 8); };
    stuck(); window.addEventListener("scroll", stuck, { passive: true });
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }
  if ($("year")) $("year").textContent = new Date().getFullYear();

  /* 3. DATES AND THE AVAILABILITY BAR ------------------------------------- */
  /* Fills every room <select data-rooms> and keeps check-out after check-in. */
  document.querySelectorAll("select[data-rooms]").forEach(function (sel) {
    OSMARA.rooms.forEach(function (r) { var o = el("option", "", r.name + " (" + money(r.price) + ")"); o.value = r.id; sel.appendChild(o); });
  });
  function wireDates(inp, out) {
    if (!inp || !out) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    inp.min = iso(today);
    if (!inp.value) inp.value = iso(new Date(today.getTime() + 14 * DAY));
    var fix = function () {
      var start = parse(inp.value) || today, next = new Date(start.getTime() + DAY);
      out.min = iso(next);
      if (!parse(out.value) || parse(out.value) <= start) out.value = iso(new Date(start.getTime() + 3 * DAY));
    };
    fix(); inp.addEventListener("change", fix);
  }
  var bar = $("bookbar");
  if (bar) {
    wireDates($("barIn"), $("barOut"));
    bar.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = new URLSearchParams({ "in": $("barIn").value, out: $("barOut").value, guests: $("barGuests").value });
      if ($("barRoom").value) q.set("room", $("barRoom").value);
      location.href = "booking.html?" + q.toString();
    });
  }

  /* 4. ROOMS LIST ---------------------------------------------------------- */
  function roomCard(r) {
    var li = el("li", "room-card");
    var a = el("a", "photo"); a.href = "room.html?room=" + r.id;
    var img = el("img"); img.src = "assets/img/" + r.photos[0]; img.alt = r.name; img.loading = "lazy"; img.width = 1024; img.height = 683; a.appendChild(img);
    var h = el("h3"), ha = el("a", "", r.name); ha.href = a.href; h.appendChild(ha);
    var meta = el("p", "room-card__meta");
    [r.guests + " guests", r.size, r.view].forEach(function (t) { meta.appendChild(el("span", "", t)); });
    var foot = el("div", "room-card__foot"), price = el("p", "price");
    price.appendChild(el("b", "", money(r.price))); price.appendChild(el("span", "", " a night"));
    var btn = el("a", "btn btn--ghost btn--small", "View room"); btn.href = a.href; btn.setAttribute("aria-label", "View " + r.name);
    foot.appendChild(price); foot.appendChild(btn);
    li.appendChild(a); li.appendChild(h); li.appendChild(meta); li.appendChild(el("p", "", r.summary)); li.appendChild(foot);
    return li;
  }
  var list = $("roomList");
  if (list) {
    var limit = +list.getAttribute("data-limit") || 0;
    var draw = function () {
      var guests = $("filterGuests") ? +$("filterGuests").value : 0, sort = $("filterSort") ? $("filterSort").value : "";
      var rows = OSMARA.rooms.filter(function (r) { return r.guests >= guests; });
      if (sort === "low") rows.sort(function (a, b) { return a.price - b.price; });
      if (sort === "high") rows.sort(function (a, b) { return b.price - a.price; });
      if (limit) rows = rows.slice(0, limit);
      list.textContent = ""; rows.forEach(function (r) { list.appendChild(roomCard(r)); });
      if ($("roomEmpty")) $("roomEmpty").hidden = rows.length > 0;
    };
    draw();
    ["filterGuests", "filterSort"].forEach(function (id) { if ($(id)) $(id).addEventListener("change", draw); });
  }

  /* 5. ROOM PAGE ----------------------------------------------------------- */
  if ($("roomPage")) {
    var r = room(query("room")) || OSMARA.rooms[0];
    document.title = r.name + " | Osmara";
    $("roomName").textContent = r.name; $("roomSummary").textContent = r.summary; $("roomText").textContent = r.text;
    $("roomPrice").textContent = money(r.price);
    [["roomGuests", "Up to " + r.guests], ["roomSize", r.size], ["roomBed", r.bed], ["roomView", r.view]].forEach(function (p) { $(p[0]).textContent = p[1]; });
    r.amenities.forEach(function (a) { $("roomAmenities").appendChild(el("li", "", a)); });
    $("roomBookLink").href = "booking.html?room=" + r.id;
    var main = $("roomPhoto"), thumbs = $("roomThumbs");
    var show = function (file, btn) {
      main.src = "assets/img/" + file;
      thumbs.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
    };
    main.alt = r.name;
    r.photos.forEach(function (file, i) {
      var b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Show photo " + (i + 1) + " of " + r.photos.length);
      var t = el("img"); t.src = "assets/img/" + file; t.alt = ""; b.appendChild(t);
      b.addEventListener("click", function () { show(file, b); });
      thumbs.appendChild(b); if (i === 0) show(file, b);
    });
  }

  /* 6. BOOKING PAGE -------------------------------------------------------- */
  var form = $("bookForm");
  if (form) {
    var fIn = $("bIn"), fOut = $("bOut"), fRoom = $("bRoom"), fGuests = $("bGuests"), extrasBox = $("bExtras");
    if (parse(query("in"))) fIn.value = query("in");
    if (parse(query("out"))) fOut.value = query("out");
    wireDates(fIn, fOut);
    if (room(query("room"))) fRoom.value = query("room");
    if (+query("guests") >= 1 && +query("guests") <= 4) fGuests.value = String(+query("guests"));
    OSMARA.extras.forEach(function (x) {
      var lab = el("label", "check"), box = el("input"); box.type = "checkbox"; box.id = "extra-" + x.id; box.value = x.id;
      var span = el("span", "", x.name + " (" + money(x.price) + (x.per === "stay" ? " per stay" : " per guest, per night") + ")");
      span.appendChild(el("small", "", x.note)); lab.appendChild(box); lab.appendChild(span); extrasBox.appendChild(lab);
      box.addEventListener("change", sum);
    });
    function cost() {
      var r = room(fRoom.value) || OSMARA.rooms[0], n = Math.max(nights(fIn.value, fOut.value), 0), g = +fGuests.value;
      var stay = r.price * n, extras = 0;
      OSMARA.extras.forEach(function (x) { if ($("extra-" + x.id).checked) extras += x.per === "stay" ? x.price : x.price * g * n; });
      var tax = (stay + extras) * OSMARA.taxRate;
      return { room: r, nights: n, guests: g, stay: stay, extras: extras, tax: tax, total: stay + extras + tax };
    }
    function sum() {
      var c = cost();
      $("sPhoto").src = "assets/img/" + c.room.photos[0]; $("sPhoto").alt = c.room.name;
      $("sRoom").textContent = c.room.name;
      $("sDates").textContent = c.nights > 0 ? pretty(fIn.value) + " to " + pretty(fOut.value) : "Choose your dates";
      $("sNights").textContent = c.nights + (c.nights === 1 ? " night" : " nights") + ", " + c.guests + (c.guests === 1 ? " guest" : " guests");
      $("sStay").textContent = money(c.stay); $("sExtras").textContent = money(c.extras);
      $("sTax").textContent = money(c.tax); $("sTotal").textContent = money(c.total);
      $("sTooMany").hidden = c.guests <= c.room.guests;
    }
    [fIn, fOut, fRoom, fGuests].forEach(function (f) { f.addEventListener("change", sum); });
    sum();
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var c = cost(), name = $("bName"), email = $("bEmail"), phone = $("bPhone"), ok = [];
      ok.push(fieldError(fOut, c.nights < 1 ? "Check-out must be after check-in." : c.nights > OSMARA.maxNights ? "The longest stay you can book online is " + OSMARA.maxNights + " nights." : ""));
      ok.push(fieldError(fGuests, c.guests > c.room.guests ? c.room.name + " sleeps up to " + c.room.guests + ". Choose a larger room or fewer guests." : ""));
      ok.push(fieldError(name, name.value.trim().length < 2 ? "Enter the name of the main guest." : ""));
      ok.push(fieldError(email, validEmail(email.value.trim()) ? "" : "Enter an email address like name@example.com."));
      ok.push(fieldError(phone, phone.value.replace(/\D/g, "").length < 7 ? "Enter a phone number we can reach you on." : ""));
      if (ok.indexOf(false) > -1) { form.querySelector(".has-error input, .has-error select").focus(); return; }
      var ref = "OSM-" + Math.random().toString(36).slice(2, 7).toUpperCase();
      /* The booking is kept in this browser only. Send it to your own server here. */
      try { localStorage.setItem("osmara-booking", JSON.stringify({ ref: ref, room: c.room.id, "in": fIn.value, out: fOut.value, guests: c.guests, total: Math.round(c.total), name: name.value.trim() })); } catch (err) {}
      $("dRef").textContent = ref; $("dName").textContent = name.value.trim().split(" ")[0];
      $("dLine").textContent = c.room.name + ", " + pretty(fIn.value) + " to " + pretty(fOut.value) + ", " + money(c.total) + " in total.";
      $("bookStage").hidden = true; $("bookDone").hidden = false; $("bookDone").focus(); window.scrollTo(0, 0);
    });
  }

  /* 7. GALLERY AND LIGHTBOX ----------------------------------------------- */
  var gallery = $("gallery");
  if (gallery) {
    var shots = Array.prototype.slice.call(gallery.querySelectorAll("button")), box = $("lightbox"), at = 0;
    var visible = function () { return shots.filter(function (b) { return !b.hidden; }); };
    var open = function (i) {
      var set = visible(); at = (i + set.length) % set.length;
      var img = set[at].querySelector("img");
      $("lightboxImg").src = img.src; $("lightboxImg").alt = img.alt; $("lightboxText").textContent = img.alt + " (" + (at + 1) + " of " + set.length + ")";
      if (!box.open) box.showModal();
    };
    shots.forEach(function (b) { b.addEventListener("click", function () { open(visible().indexOf(b)); }); });
    $("lightboxPrev").addEventListener("click", function () { open(at - 1); });
    $("lightboxNext").addEventListener("click", function () { open(at + 1); });
    $("lightboxClose").addEventListener("click", function () { box.close(); });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
    box.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") open(at - 1); if (e.key === "ArrowRight") open(at + 1); });
    var chips = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        chips.forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
        var want = c.getAttribute("data-filter");
        shots.forEach(function (b) { b.hidden = want !== "all" && b.getAttribute("data-group") !== want; });
      });
    });
  }

  /* 8. CONTACT AND NEWSLETTER FORMS --------------------------------------- */
  var contact = $("contactForm");
  if (contact) {
    contact.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("cName"), m = $("cEmail"), t = $("cMessage"), ok = [];
      ok.push(fieldError(n, n.value.trim().length < 2 ? "Enter your name." : ""));
      ok.push(fieldError(m, validEmail(m.value.trim()) ? "" : "Enter an email address like name@example.com."));
      ok.push(fieldError(t, t.value.trim().length < 10 ? "Write a few words so we know how to help." : ""));
      if (ok.indexOf(false) > -1) { contact.querySelector(".has-error input, .has-error textarea").focus(); return; }
      /* Front end only: connect this form to your own server or form service. */
      contact.hidden = true; $("contactDone").hidden = false; $("contactDone").focus();
    });
  }
  var news = $("newsForm");
  if (news) {
    news.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = $("newsEmail"), say = $("newsSay");
      if (!validEmail(m.value.trim())) { say.textContent = "Enter an email address like name@example.com."; m.focus(); return; }
      say.textContent = "Thank you. You are on the list."; news.reset();
    });
  }
})();
