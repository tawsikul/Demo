/* ==========================================================================
   Clarivo - AI & SaaS Startup HTML Template, version 1.0.0
   Plain JavaScript. No libraries.

   1 Helpers            5 Ask demo (home page)     9 Dashboard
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

  /* ---------- 5. Ask demo (home page) ----------
     Sample questions and answers. All numbers are made up for the demo.
     Add a question by copying one block. "keys" are the words that pick it
     when a visitor types their own question.                                */
  const WEEKS = ["6 Apr", "13 Apr", "20 Apr", "27 Apr", "4 May", "11 May", "18 May", "25 May", "1 Jun", "8 Jun", "15 Jun", "22 Jun", "29 Jun"];
  const ANSWERS = [
    {
      id: "revenue",
      keys: ["revenue", "sales", "quarter", "money", "income", "earn"],
      title: "Revenue is $184,200 this quarter, up 12% on last quarter.",
      note: "Most of the rise came in the last four weeks.",
      chart: { type: "line", money: true, rowHead: "Week starting", label: "Weekly revenue, this quarter against last quarter", labels: WEEKS, series: [
        { name: "This quarter", color: "var(--c1)", values: [12100, 12800, 12400, 13300, 13000, 13900, 14200, 13800, 14600, 15200, 15800, 16300, 16800] },
        { name: "Last quarter", quiet: true, values: [12300, 12500, 12200, 12700, 12600, 12400, 12900, 12800, 12600, 12900, 12700, 13000, 12900] }] },
      proof: [["Tables", "orders, refunds"], ["Filter", "paid orders, 1 Apr to 30 Jun"], ["Rows read", "48,210"]]
    },
    {
      id: "plans",
      keys: ["plan", "price", "pricing", "tier", "most money"],
      title: "The Team plan brings in $96,400, just over half of all revenue.",
      note: "Starter has the most customers, but they pay less each.",
      chart: { type: "rows", money: true, rowHead: "Plan", label: "Revenue by plan this quarter", labels: ["Team", "Starter", "Business"], series: [
        { name: "Revenue", color: "var(--c1)", values: [96400, 51600, 36200] }] },
      proof: [["Tables", "orders, plans"], ["Filter", "paid orders, this quarter"], ["Rows read", "48,210"]]
    },
    {
      id: "signups",
      keys: ["signup", "sign up", "come from", "channel", "source", "new customers", "traffic"],
      title: "Search brings the most new signups: 412 of 1,078 this month.",
      note: "Referrals come second with 268. Paid ads bring the fewest.",
      chart: { type: "bars", rowHead: "Channel", label: "New signups by channel this month", labels: ["Search", "Referrals", "Social", "Email", "Ads"], series: [
        { name: "Signups", color: "var(--c1)", values: [412, 268, 190, 121, 87] }] },
      proof: [["Tables", "accounts, visits"], ["Filter", "created in June"], ["Rows read", "1,078"]]
    },
    {
      id: "churn",
      keys: ["churn", "left", "leave", "cancel", "lost"],
      title: "31 customers left in June, the lowest in six months.",
      note: "That is down from 44 in January.",
      chart: { type: "bars", rowHead: "Month", label: "Customers who left, by month", labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], series: [
        { name: "Customers who left", color: "var(--c2)", values: [44, 41, 39, 36, 35, 31] }] },
      proof: [["Tables", "subscriptions"], ["Filter", "ended, 1 Jan to 30 Jun"], ["Rows read", "226"]]
    }
  ];

  const ask = $("[data-ask]");
  if (ask) {
    const out = $("[data-ask-answer]", ask);
    const picks = $$("[data-ask-pick]", ask);
    const form = $("form", ask);
    const input = $("input", form);
    let timer = null;

    const render = (a) => {
      out.textContent = "";
      const h = document.createElement("h3");
      h.textContent = a.title;
      const p = document.createElement("p");
      p.textContent = a.note;
      out.appendChild(h);
      out.appendChild(p);
      if (a.chart) {
        const box = document.createElement("div");
        out.appendChild(box);
        chart(box, a.chart);
        const dl = document.createElement("dl");
        dl.className = "proof";
        a.proof.forEach((pair) => {
          const row = document.createElement("div");
          const dt = document.createElement("dt");
          dt.textContent = pair[0];
          const dd = document.createElement("dd");
          dd.textContent = pair[1];
          row.appendChild(dt);
          row.appendChild(dd);
          dl.appendChild(row);
        });
        out.appendChild(dl);
      }
      out.classList.remove("is-busy");
    };
    const answer = (a, typed) => {
      picks.forEach((b) => b.setAttribute("aria-pressed", String(!!a.id && b.dataset.askPick === a.id)));
      if (!typed && a.id) input.value = $("[data-ask-pick='" + a.id + "']", ask).textContent.trim();
      clearTimeout(timer);
      if (calm) { render(a); return; }
      out.classList.add("is-busy");
      timer = setTimeout(() => render(a), 320);
    };

    picks.forEach((btn) => btn.addEventListener("click", () => {
      answer(ANSWERS.filter((a) => a.id === btn.dataset.askPick)[0]);
    }));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.toLowerCase();
      const hit = ANSWERS.filter((a) => a.keys.some((k) => text.indexOf(k) > -1))[0];
      answer(hit || { title: "This demo knows four questions.", note: "Pick one from the list, or ask about revenue, plans, signups or customers who left." }, true);
    });
    render(ANSWERS[0]);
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

  /* Monthly and yearly prices */
  $$("[data-bill]").forEach((box) => {
    const btns = $$("[data-bill-set]", box);
    btns.forEach((btn) => btn.addEventListener("click", () => {
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      const key = btn.dataset.billSet === "year" ? "y" : "m";
      $$("[data-m]", box).forEach((el) => { el.textContent = el.dataset[key]; });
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

  /* ---------- 9. Dashboard ---------- */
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
    const FIXED = {
      7:  { customers: [86, 9], users: [3412, 2], left: [7, -2] },
      30: { customers: [371, 14], users: [3412, 6], left: [31, -4] },
      90: { customers: [1078, 11], users: [3412, 15], left: [102, 6] }
    };
    function makeData(days) {
      let seed = days * 7919;
      const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const run = (base, growth) => {
        const out = [];
        for (let i = 0; i < days; i += 1) out.push(Math.round(base * (1 + (growth * i) / days) * (0.95 + rand() * 0.1)));
        return out;
      };
      const labels = [];
      const end = new Date(2026, 5, 30);
      for (let i = days - 1; i >= 0; i -= 1) {
        const d = new Date(end);
        d.setDate(end.getDate() - i);
        labels.push(d.getDate() + " " + MONTHS[d.getMonth()]);
      }
      return { labels: labels, now: run(2100, 0.22), before: run(1880, 0.05), channels: [412, 268, 190, 121, 87].map((v) => Math.round((v * days) / 30)) };
    }

    const sum = (list) => list.reduce((a, b) => a + b, 0);
    function tile(name, value, change, goodWhenUp, unit) {
      const box = $("[data-tile='" + name + "']", dash);
      $("b", box).textContent = value;
      const delta = $(".delta", box);
      const up = change >= 0;
      delta.className = "delta " + (up === goodWhenUp ? "is-good" : "is-bad");
      delta.textContent = "";
      delta.appendChild(icon(up ? ARROW_UP : ARROW_DOWN));
      delta.appendChild(document.createTextNode(Math.abs(change) + unit + (up ? " more" : " fewer") + " than before"));
    }
    function setRange(days) {
      const d = makeData(days);
      const fixed = FIXED[days];
      const revenue = sum(d.now), before = sum(d.before);
      tile("revenue", "$" + whole(revenue), Math.round(((revenue - before) / before) * 100), true, "%");
      tile("customers", whole(fixed.customers[0]), fixed.customers[1], true, "%");
      tile("users", whole(fixed.users[0]), fixed.users[1], true, "%");
      tile("left", whole(fixed.left[0]), fixed.left[1], false, "");
      chart($("[data-dash-chart='revenue']", dash), { type: "line", money: true, rowHead: "Day", label: "Revenue each day for the last " + days + " days, against the period before", labels: d.labels, series: [
        { name: "This period", color: "var(--c1)", values: d.now }, { name: "Period before", quiet: true, values: d.before }] });
      chart($("[data-dash-chart='channels']", dash), { type: "bars", rowHead: "Channel", label: "New signups by channel", labels: ["Search", "Referrals", "Social", "Email", "Ads"], series: [
        { name: "Signups", color: "var(--c1)", values: d.channels }] });
    }
    const ranges = $$("[data-range]", dash);
    ranges.forEach((btn) => btn.addEventListener("click", () => {
      ranges.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      setRange(Number(btn.dataset.range));
    }));
    setRange(30);

    /* Table: search and sort */
    const table = $("[data-table]", dash);
    if (table) {
      const body = table.tBodies[0];
      const rows = Array.from(body.rows);
      const empty = $("[data-empty]", dash);
      const search = $("[data-search]", dash);
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        let shown = 0;
        rows.forEach((r) => {
          const ok = r.textContent.toLowerCase().indexOf(q) > -1;
          r.hidden = !ok;
          if (ok) shown += 1;
        });
        empty.hidden = shown > 0;
      });
      const sorters = $$("thead button", table);
      sorters.forEach((btn) => btn.addEventListener("click", () => {
        const col = Number(btn.dataset.sort);
        const dir = btn.dataset.dir === "asc" ? "desc" : "asc";
        sorters.forEach((b) => { delete b.dataset.dir; b.parentNode.removeAttribute("aria-sort"); });
        btn.dataset.dir = dir;
        btn.parentNode.setAttribute("aria-sort", dir === "asc" ? "ascending" : "descending");
        const key = (r) => { const c = r.cells[col]; return c.dataset.v ? Number(c.dataset.v) : c.textContent.trim().toLowerCase(); };
        rows.sort((a, b) => { const x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * (dir === "asc" ? 1 : -1); });
        rows.forEach((r) => body.appendChild(r));
      }));
    }
  }
})();
