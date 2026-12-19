/* ==========================================================================
   Clarivo - AI Support Agent & SaaS HTML Template, version 1.0.0
   Plain JavaScript. No libraries.

   1 Helpers            5 Chat demo, calculator    9 Inbox dashboard
   2 Theme and colour   6 Small controls
   3 Header             7 Forms
   4 Charts             8 Countdown
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 1. Helpers ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const root = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } }
  };
  const NS = "http://www.w3.org/2000/svg";
  function svg(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function icon(d) {
    const s = svg("svg", { class: "ico", viewBox: "0 0 24 24", "aria-hidden": "true" });
    svg("path", { d: d }, s);
    return s;
  }
  const ARROW_UP = "M12 19V5M6 11l6-6 6 6";
  const ARROW_DOWN = "M12 5v14M6 13l6 6 6-6";
  const whole = (v) => Math.round(v).toLocaleString("en-US");

  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- 2. Theme and colour ---------- */
  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      store.set("clarivo-theme", next);
    });
  });

  const swatches = $$("[data-accent-set]");
  function markAccent() {
    const now = root.dataset.accent || "sun";
    swatches.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.accentSet === now)));
  }
  swatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.accentSet;
      if (name === "sun") delete root.dataset.accent; else root.dataset.accent = name;
      store.set("clarivo-accent", name);
      markAccent();
    });
  });
  markAccent();

  /* ---------- 3. Header ---------- */
  const head = $(".site-head");
  if (head) {
    const onScroll = () => head.classList.toggle("is-stuck", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const menu = $(".menu-btn", head);
    if (menu) {
      menu.addEventListener("click", () => {
        const open = head.classList.toggle("is-open");
        menu.setAttribute("aria-expanded", String(open));
      });
    }
  }

  /* ---------- 4. Charts ----------
     chart(host, config) draws a line chart, a bar chart or a ranked list.
     config = {
       type: "line" | "bars" | "rows",
       label: "What the chart shows, for screen readers",
       labels: ["Jan", "Feb"],
       series: [{ name: "Revenue", color: "var(--c1)", values: [1, 2], quiet: false }],
       money: true            // show values as $1,200
     }
     You can also put the same config, as JSON, in a data-chart attribute.      */
  let tipEl = null;
  function showTip(x, y, title, rows) {
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.className = "tip";
      tipEl.setAttribute("role", "status");
      document.body.appendChild(tipEl);
    }
    tipEl.textContent = "";
    const b = document.createElement("b");
    b.textContent = title;
    tipEl.appendChild(b);
    rows.forEach((row) => {
      const line = document.createElement("span");
      if (row.color) {
        const dot = document.createElement("i");
        dot.style.background = row.color;
        line.appendChild(dot);
      }
      line.appendChild(document.createTextNode(row.text));
      tipEl.appendChild(line);
    });
    tipEl.hidden = false;
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x + 14)) + "px";
    tipEl.style.top = Math.max(8, y - h - 12) + "px";
  }
  function hideTip() { if (tipEl) tipEl.hidden = true; }
  window.addEventListener("scroll", hideTip, { passive: true });

  function niceStep(raw) {
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / pow;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
  }
  function scaleTicks(max) {
    const step = niceStep(max / 4);
    const out = [];
    for (let v = 0; v < max + step; v += step) out.push(v);
    return out;
  }

  function chart(host, cfg) {
    host.classList.add("chart");
    delete host.dataset.drawn;
    const short = (v) => cfg.money
      ? "$" + (v >= 1000 ? String(Math.round(v / 100) / 10).replace(/\.0$/, "") + "k" : v)
      : (v >= 10000 ? String(Math.round(v / 100) / 10) + "k" : whole(v));
    const full = (v) => (cfg.money ? "$" : "") + whole(v) + (cfg.suffix || "");
    const n = cfg.labels.length;
    const paint = (se) => (se.quiet ? "var(--ink-3)" : se.color || "var(--c1)");

    function table() {
      const box = document.createElement("details");
      const sum = document.createElement("summary");
      sum.textContent = "View as table";
      box.appendChild(sum);
      const t = document.createElement("table");
      const top = t.insertRow();
      [cfg.rowHead || ""].concat(cfg.series.map((s) => s.name)).forEach((txt) => {
        const th = document.createElement("th");
        th.scope = "col";
        th.textContent = txt;
        top.appendChild(th);
      });
      cfg.labels.forEach((lab, i) => {
        const row = t.insertRow();
        const th = document.createElement("th");
        th.scope = "row";
        th.textContent = lab;
        row.appendChild(th);
        cfg.series.forEach((s) => { row.insertCell().textContent = full(s.values[i]); });
      });
      box.appendChild(t);
      return box;
    }

    function draw() {
      const wasOpen = !!(host.querySelector("details") && host.querySelector("details").open);
      host.textContent = "";
      if (cfg.series.length > 1) {
        const legend = document.createElement("div");
        legend.className = "legend";
        cfg.series.forEach((se) => {
          const item = document.createElement("span");
          const key = document.createElement("i");
          key.style.background = paint(se);
          item.appendChild(key);
          item.appendChild(document.createTextNode(se.name));
          legend.appendChild(item);
        });
        host.appendChild(legend);
      }
      const W = Math.max(240, host.clientWidth);
      const H = cfg.type === "rows" ? n * 48 : (cfg.height || (W < 480 ? 220 : 280));
      const s = svg("svg", { viewBox: "0 0 " + W + " " + H, height: H, role: "img", tabindex: "0",
        "aria-label": cfg.label + ". Use the left and right arrow keys to read each value." }, host);
      s.style.touchAction = "pan-y";
      if (cfg.type === "rows") rows(s, W); else plot(s, W, H);
      const t = table();
      t.open = wasOpen;
      host.appendChild(t);
      host.dataset.drawn = "1";
    }

    /* Ranked list: a label, a thin bar and the value for each row */
    function rows(s, W) {
      const se = cfg.series[0];
      const max = Math.max.apply(null, se.values);
      const total = se.values.reduce((a, b) => a + b, 0);
      const bars = [];
      let cur = -1;
      se.values.forEach((v, i) => {
        const y = i * 48;
        const name = svg("text", { x: 0, y: y + 14 }, s);
        name.textContent = cfg.labels[i];
        const val = svg("text", { class: "val", x: W, y: y + 14, "text-anchor": "end" }, s);
        val.textContent = full(v);
        const w = Math.max(6, (v / max) * W);
        const bar = svg("path", { class: "bar", d: "M0 " + (y + 24) + "h" + (w - 4) + "q4 0 4 4v2q0 4 -4 4h" + (-(w - 4)) + "z" }, s);
        bar.style.fill = paint(se);
        bars.push(bar);
        const hit = svg("rect", { x: 0, y: y, width: W, height: 44, fill: "transparent" }, s);
        hit.addEventListener("pointermove", (e) => show(i, e.clientX, e.clientY));
        hit.addEventListener("pointerdown", (e) => show(i, e.clientX, e.clientY));
        hit.addEventListener("pointerleave", clear);
      });
      function show(i, px, py) {
        cur = i;
        bars.forEach((b, k) => b.classList.toggle("is-dim", k !== i));
        const box = s.getBoundingClientRect();
        showTip(px == null ? box.left + 40 : px, py == null ? box.top + i * 48 + 20 : py, cfg.labels[i],
          [{ color: paint(se), text: full(se.values[i]) + ", " + Math.round((se.values[i] / total) * 100) + "% of the total" }]);
      }
      function clear() { cur = -1; hideTip(); bars.forEach((b) => b.classList.remove("is-dim")); }
      keys(s, () => cur, show, clear);
    }

    /* Line chart or bar chart on one shared scale that starts at zero */
    function plot(s, W, H) {
      const isLine = cfg.type === "line";
      const max = Math.max.apply(null, cfg.series.reduce((all, se) => all.concat(se.values), []));
      const ticks = scaleTicks(max);
      const top = ticks[ticks.length - 1];
      const m = { l: Math.max.apply(null, ticks.map((v) => short(v).length)) * 7 + 14, r: isLine ? 14 : 4, t: isLine ? 12 : 24, b: 26 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const y = (v) => m.t + ih - (v / top) * ih;
      const x = (i) => (isLine ? m.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw) : m.l + (i + 0.5) * (iw / n));

      ticks.forEach((v) => {
        svg("line", { class: v === 0 ? "axis" : "gridline", x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }, s);
        svg("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, s).textContent = short(v);
      });
      const widest = Math.max.apply(null, cfg.labels.map((l) => l.length)) * 6.2 + (isLine ? 18 : 4);
      const every = Math.ceil(n / Math.max(2, Math.floor(iw / widest)));
      cfg.labels.forEach((lab, i) => {
        if (i % every) return;
        svg("text", { x: x(i), y: H - 6, "text-anchor": isLine && i === 0 ? "start" : "middle" }, s).textContent = lab;
      });

      const bars = [];
      let cross = null, dots = [];
      if (isLine) {
        cfg.series.slice().reverse().forEach((se) => {
          const d = se.values.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join("");
          const path = svg("path", { d: d, fill: "none", "stroke-width": se.quiet ? 1.5 : 2, "stroke-linejoin": "round", "stroke-linecap": "round", pathLength: 1 }, s);
          path.style.stroke = paint(se);
          if (!se.quiet && !host.dataset.drawn) path.setAttribute("class", "draw");
        });
        cross = svg("line", { class: "cross", y1: m.t, y2: m.t + ih, visibility: "hidden" }, s);
        dots = cfg.series.map((se) => {
          const c = svg("circle", { class: "ring", r: 5, visibility: "hidden" }, s);
          c.style.fill = paint(se);
          return c;
        });
      } else {
        const se = cfg.series[0];
        const bw = Math.min(24, (iw / n) * 0.5);
        se.values.forEach((v, i) => {
          const h = Math.max(1, y(0) - y(v)), r = Math.min(4, bw / 2, h);
          const x0 = x(i) - bw / 2, y0 = y(v);
          const bar = svg("path", { class: "bar", d: "M" + x0 + " " + (y0 + h) + "V" + (y0 + r) + "q0 " + (-r) + " " + r + " " + (-r) + "h" + (bw - 2 * r) + "q" + r + " 0 " + r + " " + r + "V" + (y0 + h) + "z" }, s);
          bar.style.fill = paint(se);
          bars.push(bar);
        });
        const best = se.values.indexOf(max);
        svg("text", { class: "val", x: x(best), y: y(max) - 7, "text-anchor": "middle" }, s).textContent = full(max);
      }

      let cur = -1;
      function show(i, px, py) {
        cur = i;
        if (isLine) {
          cross.setAttribute("x1", x(i));
          cross.setAttribute("x2", x(i));
          cross.setAttribute("visibility", "visible");
          dots.forEach((c, k) => {
            c.setAttribute("cx", x(i));
            c.setAttribute("cy", y(cfg.series[k].values[i]));
            c.setAttribute("visibility", "visible");
          });
        } else {
          bars.forEach((b, k) => b.classList.toggle("is-dim", k !== i));
        }
        const box = s.getBoundingClientRect();
        const high = Math.max.apply(null, cfg.series.map((se) => se.values[i]));
        showTip(px == null ? box.left + x(i) * (box.width / W) : px, py == null ? box.top + y(high) * (box.height / H) : py, cfg.labels[i],
          cfg.series.map((se) => ({ color: paint(se), text: (cfg.series.length > 1 ? se.name + ": " : "") + full(se.values[i]) })));
      }
      function clear() {
        cur = -1;
        hideTip();
        if (isLine) {
          cross.setAttribute("visibility", "hidden");
          dots.forEach((c) => c.setAttribute("visibility", "hidden"));
        } else {
          bars.forEach((b) => b.classList.remove("is-dim"));
        }
      }
      const hit = svg("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent" }, s);
      function point(e) {
        const box = s.getBoundingClientRect();
        const px = (e.clientX - box.left) * (W / box.width);
        const i = isLine ? Math.round(((px - m.l) / iw) * (n - 1)) : Math.floor(((px - m.l) / iw) * n);
        show(Math.max(0, Math.min(n - 1, i)), e.clientX, e.clientY);
      }
      hit.addEventListener("pointermove", point);
      hit.addEventListener("pointerdown", point);
      hit.addEventListener("pointerleave", clear);
      keys(s, () => cur, show, clear);
    }

    function keys(s, getCur, show, clear) {
      s.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          show(Math.max(0, Math.min(n - 1, getCur() + (e.key === "ArrowRight" ? 1 : -1))));
        }
        if (e.key === "Escape") clear();
      });
      s.addEventListener("blur", clear);
    }

    draw();
    if (host._watch) host._watch.disconnect();
    if ("ResizeObserver" in window) {
      let last = host.clientWidth;
      host._watch = new ResizeObserver(() => {
        if (Math.abs(host.clientWidth - last) > 4) { last = host.clientWidth; draw(); }
      });
      host._watch.observe(host);
    }
  }

  $$("[data-chart]").forEach((host) => {
    try { chart(host, JSON.parse(host.dataset.chart)); } catch (e) { /* bad JSON: leave the box empty */ }
  });

  /* ---------- 5. Chat demo, tone, price calculator, help search ----------
     The chat answers four sample questions. Everything in it is made up for
     the demo. Add a question by copying one block in CHATS, then add a
     button with the same data-chat-pick to index.html.                      */
  const ICON_CHECK = "M5 12.5l4.5 4.5L19 7.5";
  const ICON_PERSON = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.4 3.8-5.5 7.5-5.5s6.7 2.1 7.5 5.5";
  const ICON_CLOCK = "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2";
  const ICON_DOC = "M6 3h8l4 4v14H6zM14 3v4h4";
  const STATE_ICONS = { good: ICON_CHECK, me: ICON_PERSON, wait: ICON_CLOCK, warn: ICON_CLOCK };

  function stateEl(kind, text) {
    const s = document.createElement("span");
    s.className = "state state-" + kind;
    s.appendChild(icon(STATE_ICONS[kind] || ICON_CHECK));
    s.appendChild(document.createTextNode(text));
    return s;
  }
  function bubble(log, cls, paras, cites, label) {
    const m = document.createElement("div");
    m.className = "msg " + cls + (calm ? "" : " is-new");
    if (label) {
      const l = document.createElement("small");
      l.className = "msg-label";
      l.textContent = label;
      m.appendChild(l);
    }
    [].concat(paras).forEach((t) => {
      const p = document.createElement("p");
      p.textContent = t;
      m.appendChild(p);
    });
    if (cites && cites.length) {
      const c = document.createElement("div");
      c.className = "cite";
      cites.forEach((t) => {
        const s = document.createElement("span");
        s.appendChild(icon(ICON_DOC));
        s.appendChild(document.createTextNode(t));
        c.appendChild(s);
      });
      m.appendChild(c);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function note(log, kind, text) {
    const n = document.createElement("div");
    n.className = "msg-note" + (calm ? "" : " is-new");
    n.appendChild(stateEl(kind, text));
    log.appendChild(n);
    log.scrollTop = log.scrollHeight;
  }

  const CHATS = [
    { id: "order", keys: ["order", "where is", "track", "deliver", "arrive", "package"],
      q: "Where is my order #4182?",
      a: ["Your order #4182 left our warehouse on Tuesday and is with the courier now.", "It should arrive by Friday. The tracking link is in your confirmation email."],
      cite: ["Order lookup", "Shipping policy"], end: ["good", "Resolved by Clarivo"] },
    { id: "plan", keys: ["plan", "yearly", "annual", "upgrade", "switch", "downgrade"],
      q: "Can I switch to the yearly plan?",
      a: ["Yes. On the yearly plan you pay for 10 months and get 12.", "I can switch it for you now, or you can do it in Settings, then Billing."],
      cite: ["Billing: change plan"], end: ["good", "Resolved by Clarivo"] },
    { id: "charge", keys: ["charged", "twice", "refund", "double", "money back", "payment"],
      q: "I was charged twice this month.",
      a: ["Sorry about that. I can see two payments of $49 on 3 June, so you are owed a refund.", "Refunds are handled by our billing team. I have passed this to Sam with the details, so you will not need to explain it again."],
      cite: ["Payment lookup", "Refund rules"], end: ["me", "Handed to Sam, Billing"] },
    { id: "ship", keys: ["ship", "canada", "abroad", "international", "country", "shipping"],
      q: "Do you ship to Canada?",
      a: ["We do. Orders to Canada take 5 to 8 working days, and shipping is free over $60.", "Import fees are included in the price at checkout, so there is nothing extra to pay on delivery."],
      cite: ["Shipping policy"], end: ["good", "Resolved by Clarivo"] }
  ];

  const chat = $("[data-chat]");
  if (chat) {
    const log = $("[data-chat-log]", chat);
    const head = $("[data-chat-state]", chat);
    const picks = $$("[data-chat-pick]");
    const form = $("form", chat);
    const input = $("input", form);
    let timers = [];
    const later = (fn, ms) => { if (calm) fn(); else timers.push(setTimeout(fn, ms)); };
    const setHead = (kind, text) => { head.textContent = ""; head.appendChild(stateEl(kind, text)); head.className = "state state-" + kind; };

    const play = (c, typed) => {
      timers.forEach(clearTimeout);
      timers = [];
      log.textContent = "";
      picks.forEach((b) => b.setAttribute("aria-pressed", String(!!c.id && b.dataset.chatPick === c.id)));
      bubble(log, "msg-me", typed || c.q);
      setHead("wait", "Answering");
      const dots = document.createElement("div");
      dots.className = "msg msg-ai typing";
      dots.setAttribute("aria-label", "Clarivo is typing");
      dots.innerHTML = "<i></i><i></i><i></i>";
      later(() => { log.appendChild(dots); log.scrollTop = log.scrollHeight; }, 250);
      later(() => {
        dots.remove();
        bubble(log, "msg-ai", c.a, c.cite);
      }, 1100);
      later(() => { note(log, c.end[0], c.end[1]); setHead(c.end[0], c.end[1]); }, 1500);
    };

    picks.forEach((btn) => btn.addEventListener("click", () => {
      play(CHATS.filter((c) => c.id === btn.dataset.chatPick)[0]);
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) { input.focus(); return; }
      const low = text.toLowerCase();
      const hit = CHATS.filter((c) => c.keys.some((k) => low.indexOf(k) > -1))[0];
      play(hit || { a: ["I am a demo, so I only know four questions.", "Try one of the questions under this window, or ask about an order, a plan, a refund or shipping."], cite: [], end: ["wait", "Demo answer"] }, text);
      input.value = "";
    });
    play(CHATS[0]);
  }

  /* Tone picker: buttons with data-tone-text swap the sample reply */
  $$("[data-tone]").forEach((box) => {
    const out = $("[data-tone-out]", box);
    const btns = $$("[data-tone-text]", box);
    btns.forEach((btn) => btn.addEventListener("click", () => {
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      out.textContent = btn.dataset.toneText;
    }));
  });

  /* Price calculator: each .plan has data-base, data-incl and data-rate */
  $$("[data-calc]").forEach((box) => {
    const range = $("input[type='range']", box);
    const shown = $("[data-calc-val]", box);
    const fit = $("[data-calc-fit]", box);
    const plans = $$(".plan[data-base]", box);
    const money = (v) => "$" + whole(v);
    const update = () => {
      const v = Number(range.value);
      shown.textContent = whole(v);
      range.setAttribute("aria-valuetext", whole(v) + " conversations a month");
      let best = null;
      plans.forEach((p) => {
        const cost = Number(p.dataset.base) + Math.max(0, v - Number(p.dataset.incl)) * Number(p.dataset.rate);
        p._cost = cost;
        $(".est", p).textContent = "About " + money(cost) + " a month at this volume";
        if (!best || cost < best._cost) best = p;
      });
      plans.forEach((p) => {
        const on = p === best;
        p.classList.toggle("is-fit", on);
        const tag = $(".tag", p);
        if (tag) tag.hidden = !on;
      });
      fit.textContent = "";
      const b = document.createElement("b");
      b.textContent = $("h3", best).firstChild.textContent.trim();
      fit.appendChild(b);
      fit.appendChild(document.createTextNode(" is the best fit: about " + money(best._cost) + " a month."));
    };
    range.addEventListener("input", update);
    update();
  });

  /* Help centre search */
  const help = $("[data-help]");
  if (help) {
    const items = $$(".help-group li");
    const groups = $$(".help-group");
    const empty = $("[data-help-empty]");
    const count = $("[data-help-count]");
    help.addEventListener("input", () => {
      const q = help.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const ok = !q || li.textContent.toLowerCase().indexOf(q) > -1;
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      groups.forEach((g) => { g.hidden = !$$("li", g).some((li) => !li.hidden); });
      empty.hidden = shown > 0;
      count.textContent = q ? shown + (shown === 1 ? " article matches" : " articles match") : items.length + " articles";
    });
  }

  /* ---------- 6. Small controls ---------- */
  /* Tabs */
  $$("[role='tablist']").forEach((list) => {
    const tabs = $$("[role='tab']", list);
    const pick = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => pick(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        pick(next);
        next.focus();
      });
    });
  });

  /* On and off switches */
  $$("[role='switch']").forEach((sw) => {
    sw.addEventListener("click", () => sw.setAttribute("aria-checked", String(sw.getAttribute("aria-checked") !== "true")));
  });

  /* Filter chips: <div data-filter="#list"> with buttons that have data-tag */
  $$("[data-filter]").forEach((group) => {
    const list = $(group.dataset.filter);
    const btns = $$("button", group);
    const count = group.dataset.count ? $(group.dataset.count) : null;
    btns.forEach((btn) => btn.addEventListener("click", () => {
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      let shown = 0;
      $$("[data-tags]", list).forEach((item) => {
        const ok = btn.dataset.tag === "all" || item.dataset.tags.split(" ").indexOf(btn.dataset.tag) > -1;
        item.hidden = !ok;
        if (ok) shown += 1;
      });
      if (count) count.textContent = "Showing " + shown + (shown === 1 ? " entry" : " entries");
    }));
  });

  /* Show or hide a password */
  $$("[data-show-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const field = $("input", btn.parentNode);
      const show = field.type === "password";
      field.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
    });
  });

  /* ---------- 7. Forms ----------
     Every <form data-form="id-of-success-box"> is checked in the browser.
     Nothing is sent yet: see "Send it to your own server here" below.        */
  $$("form[data-form]").forEach((form) => {
    form.noValidate = true;
    const fields = $$("input, select, textarea", form).filter((f) => f.name);
    const check = (f) => {
      const box = f.closest(".field, .field-inline");
      const err = box ? $(".err", box) : null;
      const value = f.type === "checkbox" ? f.checked : f.value.trim();
      let msg = "";
      if (f.required && !value) msg = f.dataset.missing || "Please fill this in.";
      else if (f.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) msg = "That email address doesn't look right.";
      else if (f.minLength > 0 && value && value.length < f.minLength) msg = "Use at least " + f.minLength + " characters.";
      if (box) box.classList.toggle("is-bad", !!msg);
      if (err) err.textContent = msg;
      f.setAttribute("aria-invalid", String(!!msg));
      return !msg;
    };
    fields.forEach((f) => f.addEventListener("blur", () => {
      if (f.value || f.getAttribute("aria-invalid") === "true") check(f);
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = fields.filter((f) => !check(f));
      if (bad.length) { bad[0].focus(); return; }

      /* Send it to your own server here, for example:
         fetch("https://your-site.com/api/contact", { method: "POST", body: new FormData(form) });
         The documentation (section 7) explains the choices.                   */

      const done = document.getElementById(form.dataset.form);
      if (!done) return;
      form.hidden = true;
      done.hidden = false;
      done.tabIndex = -1;
      done.focus();
    });
  });

  /* ---------- 8. Countdown ----------
     data-countdown="2027-03-01T09:00:00" counts down to that moment.
     data-countdown="+30" (demo mode) counts 30 days from the first visit.    */
  $$("[data-countdown]").forEach((box) => {
    const raw = box.dataset.countdown;
    let end;
    if (raw.charAt(0) === "+") {
      let saved = Number(store.get("clarivo-launch"));
      if (!saved || saved < Date.now()) {
        saved = Date.now() + parseInt(raw, 10) * 864e5;
        store.set("clarivo-launch", String(saved));
      }
      end = saved;
    } else {
      end = new Date(raw).getTime();
    }
    const put = (key, value) => { const el = $("[data-" + key + "]", box); if (el) el.textContent = String(value).padStart(2, "0"); };
    const tick = () => {
      const left = Math.max(0, end - Date.now());
      put("d", Math.floor(left / 864e5));
      put("h", Math.floor(left / 36e5) % 24);
      put("m", Math.floor(left / 6e4) % 60);
      put("s", Math.floor(left / 1e3) % 60);
      if (!left) {
        clearInterval(loop);
        box.hidden = true;
        const live = box.dataset.live ? $(box.dataset.live) : null;
        if (live) live.hidden = false;
      }
    };
    const loop = setInterval(tick, 1000);
    tick();
  });

  /* ---------- 9. Inbox dashboard ---------- */
  const dash = $("[data-dash]");
  if (dash) {
    /* Side menu on small screens */
    const openBtn = $(".menu-btn", dash);
    const scrim = $(".scrim", dash);
    const setMenu = (open) => {
      dash.classList.toggle("is-open", open);
      openBtn.setAttribute("aria-expanded", String(open));
    };
    openBtn.addEventListener("click", () => setMenu(!dash.classList.contains("is-open")));
    scrim.addEventListener("click", () => setMenu(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

    /* Demo numbers. Replace makeData() with a call to your own API. */
    const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const FIXED = { 7: { reply: "4 sec", replyWas: 5 }, 30: { reply: "5 sec", replyWas: 7 }, 90: { reply: "6 sec", replyWas: 11 } };
    function makeData(days) {
      let seed = days * 7919;
      const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const labels = [], ai = [], team = [];
      const end = new Date(2026, 5, 30);
      for (let i = days - 1; i >= 0; i -= 1) {
        const d = new Date(end);
        d.setDate(end.getDate() - i);
        labels.push(d.getDate() + " " + MONTHS[d.getMonth()]);
        const k = (days - i) / days;
        ai.push(Math.round(310 * (1 + 0.18 * k) * (0.93 + rand() * 0.14)));
        team.push(Math.round(120 * (1 - 0.25 * k) * (0.9 + rand() * 0.2)));
      }
      return { labels: labels, ai: ai, team: team };
    }
    const sum = (list) => list.reduce((a, b) => a + b, 0);
    function tile(name, value, text, good) {
      const box = $("[data-tile='" + name + "']", dash);
      $("b", box).textContent = value;
      const delta = $(".delta", box);
      delta.className = "delta " + (good ? "is-good" : "is-bad");
      delta.textContent = "";
      delta.appendChild(icon(text.up ? ARROW_UP : ARROW_DOWN));
      delta.appendChild(document.createTextNode(text.words));
    }
    function setRange(days) {
      const d = makeData(days);
      const total = sum(d.ai) + sum(d.team);
      const share = Math.round((sum(d.ai) / total) * 100);
      tile("total", whole(total), { up: true, words: "Up 9% on the period before" }, true);
      tile("ai", share + "%", { up: true, words: "Up 6 points on the period before" }, true);
      tile("team", whole(sum(d.team)), { up: false, words: "Down 14% on the period before" }, true);
      tile("reply", FIXED[days].reply, { up: false, words: FIXED[days].replyWas + " sec in the period before" }, true);
      chart($("[data-dash-chart]", dash), { type: "line", rowHead: "Day", label: "Conversations each day for the last " + days + " days: resolved by Clarivo against handed to your team", labels: d.labels, series: [
        { name: "Resolved by Clarivo", color: "var(--c1)", values: d.ai }, { name: "Handed to your team", color: "var(--c2)", values: d.team }] });
    }
    const ranges = $$("[data-range]", dash);
    ranges.forEach((btn) => btn.addEventListener("click", () => {
      ranges.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      setRange(Number(btn.dataset.range));
    }));
    setRange(30);

    /* Conversations. Replace this list with your own data. */
    const CONVS = [
      { name: "Lena Fischer", time: "2 min", status: "team", topic: "Billing", msgs: [["c", "I was charged twice this month."], ["ai", "Sorry about that. I can see two payments of $49 on 3 June. I have passed this to the billing team with the details."]] },
      { name: "Omar Haddad", time: "6 min", status: "ai", topic: "Orders", msgs: [["c", "Where is my order #4182?"], ["ai", "It left our warehouse on Tuesday and should arrive by Friday."], ["c", "Great, thanks!"]] },
      { name: "Grace Liu", time: "14 min", status: "team", topic: "Account", msgs: [["c", "Please delete my account and all my data."], ["ai", "I can help start that. For your safety a person on our team confirms account deletions. They will reply within a few hours."]] },
      { name: "Mateo Rossi", time: "21 min", status: "ai", topic: "Shipping", msgs: [["c", "Do you ship to Canada?"], ["ai", "We do. Orders to Canada take 5 to 8 working days, and shipping is free over $60."]] },
      { name: "Aisha Bello", time: "38 min", status: "wait", topic: "Product", msgs: [["c", "Does the large size come in green?"], ["ai", "Yes, the large size comes in green. Would you like a link to it?"]] },
      { name: "Noah Kim", time: "1 h", status: "ai", topic: "Billing", msgs: [["c", "Can I switch to the yearly plan?"], ["ai", "Done. You are now on the yearly plan and the new price starts on your next bill."]] },
      { name: "Sofia Novak", time: "2 h", status: "team", topic: "Bug", msgs: [["c", "The app logs me out every few minutes."], ["ai", "Thanks for telling us. I could not fix this from here, so I have sent it to the support team with your device details."]] },
      { name: "Daniel Okoye", time: "3 h", status: "ai", topic: "Orders", msgs: [["c", "How do I return a jacket?"], ["ai", "You have 30 days. I have emailed you a free return label."]] }
    ];
    const STATUS = {
      ai: ["good", "Resolved by Clarivo"],
      team: ["warn", "Needs your team"],
      wait: ["wait", "Waiting for the customer"],
      me: ["me", "Assigned to you"]
    };
    const initials = (n) => n.split(" ").map((w) => w[0]).join("");
    const list = $("[data-inbox-list]", dash);
    const thread = $("[data-thread]", dash);
    const tLog = $("[data-chat-log]", thread);
    const tName = $("[data-thread-name]", thread);
    const tMeta = $("[data-thread-meta]", thread);
    const take = $("[data-take]", thread);
    const reply = $("form", thread);
    const empty = $("[data-inbox-empty]", dash);
    let current = 0, filter = "all";

    function drawList() {
      list.textContent = "";
      let shown = 0;
      CONVS.forEach((c, i) => {
        const ok = filter === "all" || (filter === "team" ? c.status === "team" || c.status === "me" : c.status === filter);
        if (!ok) return;
        shown += 1;
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.type = "button";
        b.className = "conv";
        b.setAttribute("aria-current", String(i === current));
        const av = document.createElement("span");
        av.className = "avatar";
        av.setAttribute("aria-hidden", "true");
        av.textContent = initials(c.name);
        const nm = document.createElement("b");
        nm.textContent = c.name;
        const tm = document.createElement("time");
        tm.textContent = c.time;
        const pv = document.createElement("p");
        pv.textContent = c.msgs[c.msgs.length - 1][1];
        b.appendChild(av); b.appendChild(nm); b.appendChild(tm); b.appendChild(pv);
        b.appendChild(stateEl(STATUS[c.status][0], STATUS[c.status][1]));
        b.addEventListener("click", () => { current = i; drawList(); drawThread(); });
        li.appendChild(b);
        list.appendChild(li);
      });
      empty.hidden = shown > 0;
    }
    function drawThread() {
      const c = CONVS[current];
      tName.textContent = c.name;
      tMeta.textContent = "";
      tMeta.appendChild(document.createTextNode(c.topic + " · "));
      tMeta.appendChild(stateEl(STATUS[c.status][0], STATUS[c.status][1]));
      tLog.textContent = "";
      c.msgs.forEach((m) => {
        const who = m[0] === "c" ? null : m[0] === "ai" ? "Clarivo" : "You";
        const el = bubble(tLog, m[0] === "c" ? "msg-ai" : "msg-me", m[1], null, who);
        el.classList.remove("is-new");
      });
      const mine = c.status === "me";
      take.disabled = mine;
      take.textContent = mine ? "Assigned to you" : "Take over";
    }
    take.addEventListener("click", () => {
      CONVS[current].status = "me";
      drawList();
      drawThread();
      $("input", reply).focus();
    });
    reply.addEventListener("submit", (e) => {
      e.preventDefault();
      const field = $("input", reply);
      const text = field.value.trim();
      if (!text) { field.focus(); return; }
      const c = CONVS[current];
      c.msgs.push(["me", text]);
      if (c.status !== "me") c.status = "me";
      field.value = "";
      drawList();
      drawThread();
    });
    const chips = $$("[data-inbox-filter]", dash);
    chips.forEach((btn) => btn.addEventListener("click", () => {
      chips.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      filter = btn.dataset.inboxFilter;
      drawList();
    }));
    drawList();
    drawThread();
  }
})();
