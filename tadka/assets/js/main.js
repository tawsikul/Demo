/* ==========================================================================
   Tadka – main.js  (no libraries needed)
   1. Mobile menu
   2. Cart (saved in the browser with localStorage)
   3. Add-to-cart buttons
   4. Menu filter and search
   5. Quantity steppers (dish page)
   6. Cart page
   7. Checkout and contact forms
   ========================================================================== */
(function () {
  "use strict";

  var CURRENCY = "$";          // change to "৳", "€", "£" etc.
  var DELIVERY_FEE = 2.5;      // flat delivery fee
  var PROMO_CODES = { TADKA20: 0.2 }; // code: discount (0.2 = 20%)
  var STORE_KEY = "tadka-cart";

  function money(n) { return CURRENCY + n.toFixed(2); }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* 1. Mobile menu ------------------------------------------------------- */
  var toggle = $(".nav-toggle");
  var nav = $(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* 2. Cart -------------------------------------------------------------- */
  function readCart() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart(cart) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) { /* storage blocked */ }
    updateCount(cart);
  }
  function updateCount(cart) {
    var total = cart.reduce(function (s, i) { return s + i.qty; }, 0);
    $all(".cart-count").forEach(function (el) { el.textContent = total; });
  }
  function addItem(item, qty) {
    var cart = readCart();
    var found = cart.filter(function (i) { return i.id === item.id; })[0];
    if (found) { found.qty += qty; } else { item.qty = qty; cart.push(item); }
    saveCart(cart);
  }
  updateCount(readCart());

  var toastEl;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add("is-visible");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2200);
  }

  /* 3. Add-to-cart buttons ----------------------------------------------- */
  $all("[data-add]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var qtyEl = btn.getAttribute("data-qty-from") ? $(btn.getAttribute("data-qty-from")) : null;
      var qty = qtyEl ? parseInt(qtyEl.value, 10) || 1 : 1;
      var price = parseFloat(btn.getAttribute("data-price"));
      var name = btn.getAttribute("data-name");
      var id = btn.getAttribute("data-add");
      var extra = $("input[name='portion']:checked");
      if (extra && btn.hasAttribute("data-qty-from")) {
        price += parseFloat(extra.getAttribute("data-extra") || 0);
        name += " (" + extra.value + ")";
        id += "-" + extra.value.toLowerCase();
      }
      addItem({ id: id, name: name, price: price, img: btn.getAttribute("data-img") }, qty);
      toast(name + " added to your order");
    });
  });

  /* 4. Menu filter and search -------------------------------------------- */
  var filterBtns = $all("[data-filter]");
  var searchInput = $("#menu-search");
  var cards = $all("[data-category]");
  var emptyMsg = $(".empty-state");
  var activeFilter = "all";

  function applyFilter() {
    var term = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var shown = 0;
    cards.forEach(function (card) {
      var inCat = activeFilter === "all" || card.getAttribute("data-category").indexOf(activeFilter) > -1;
      var inText = !term || card.textContent.toLowerCase().indexOf(term) > -1;
      card.hidden = !(inCat && inText);
      if (!card.hidden) shown++;
    });
    if (emptyMsg) emptyMsg.hidden = shown > 0;
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", "true");
      activeFilter = btn.getAttribute("data-filter");
      applyFilter();
    });
  });
  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
    var q = new URLSearchParams(window.location.search).get("q");
    if (q) { searchInput.value = q; }
    applyFilter();
  }

  /* 5. Quantity steppers ------------------------------------------------- */
  $all(".qty").forEach(function (box) {
    var out = $("output", box);
    var input = $("input", box);
    function set(v) { v = Math.max(1, Math.min(20, v)); input.value = v; out.textContent = v; }
    $("[data-step='-1']", box).addEventListener("click", function () { set(parseInt(input.value, 10) - 1); });
    $("[data-step='1']", box).addEventListener("click", function () { set(parseInt(input.value, 10) + 1); });
  });

  /* 6. Cart page --------------------------------------------------------- */
  var list = $("#cart-items");
  var discount = 0;
  function renderCart() {
    if (!list) return;
    var cart = readCart();
    list.innerHTML = "";
    $("#cart-empty").hidden = cart.length > 0;
    $("#cart-filled").hidden = cart.length === 0;
    cart.forEach(function (item, index) {
      var li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML =
        '<img src="' + item.img + '" alt="" width="88" height="88">' +
        "<div><h3></h3><span class=\"line-price\"></span></div>" +
        '<div class="end"><div class="qty" aria-label="Quantity">' +
        '<button type="button" data-i="' + index + '" data-d="-1" aria-label="One less">−</button>' +
        "<output>" + item.qty + "</output>" +
        '<button type="button" data-i="' + index + '" data-d="1" aria-label="One more">+</button></div>' +
        '<button type="button" class="remove" data-remove="' + index + '">Remove</button></div>';
      $("h3", li).textContent = item.name;
      $(".line-price", li).textContent = money(item.price) + " each";
      list.appendChild(li);
    });
    var sub = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var off = sub * discount;
    var delivery = cart.length ? DELIVERY_FEE : 0;
    $("#sum-sub").textContent = money(sub);
    $("#sum-off").textContent = "−" + money(off);
    $("#sum-delivery").textContent = money(delivery);
    $("#sum-total").textContent = money(sub - off + delivery);
  }
  if (list) {
    list.addEventListener("click", function (e) {
      var t = e.target;
      var cart = readCart();
      if (t.hasAttribute("data-d")) {
        var i = parseInt(t.getAttribute("data-i"), 10);
        cart[i].qty = Math.max(1, cart[i].qty + parseInt(t.getAttribute("data-d"), 10));
      } else if (t.hasAttribute("data-remove")) {
        cart.splice(parseInt(t.getAttribute("data-remove"), 10), 1);
      } else { return; }
      saveCart(cart);
      renderCart();
    });
    var promoForm = $("#promo-form");
    promoForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var code = $("#promo").value.trim().toUpperCase();
      var msg = $("#promo-msg");
      if (PROMO_CODES[code]) {
        discount = PROMO_CODES[code];
        msg.textContent = code + " applied: " + Math.round(discount * 100) + "% off your food.";
      } else {
        discount = 0;
        msg.textContent = "That code doesn't exist. Check the spelling and try again.";
      }
      renderCart();
    });
    renderCart();
  }

  /* 7. Forms ------------------------------------------------------------- */
  function validate(form) {
    var ok = true;
    $all("[required]", form).forEach(function (input) {
      var err = $("#" + input.id + "-error");
      var msg = "";
      if (!input.value.trim()) { msg = "Enter your " + input.getAttribute("data-label") + "."; }
      else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) { msg = "Enter an email like name@example.com."; }
      else if (input.type === "tel" && input.value.replace(/\D/g, "").length < 7) { msg = "Enter a phone number with at least 7 digits."; }
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      if (msg && ok) { input.focus(); ok = false; }
    });
    return ok;
  }

  var checkout = $("#checkout-form");
  if (checkout) {
    var cart = readCart();
    var sub = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    $("#co-items").textContent = cart.reduce(function (s, i) { return s + i.qty; }, 0);
    $("#co-total").textContent = money(sub + (cart.length ? DELIVERY_FEE : 0));
    checkout.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(checkout)) return;
      saveCart([]);
      $("#checkout-area").hidden = true;
      var done = $("#order-placed");
      done.hidden = false;
      done.focus();
    });
  }

  var contact = $("#contact-form");
  if (contact) {
    contact.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(contact)) return;
      contact.reset();
      var n = $("#contact-sent");
      n.hidden = false;
      n.focus();
    });
  }
})();
