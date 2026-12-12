/* THERMORA core: helpers, storage, theme, language, cart, wishlist, header/footer, toasts */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const App = window.App = { $, $$, LS, esc, pages: {}, page: document.body.dataset.page };
  App.lang = LS.get("th_lang", "uz");
  if (!window.I18N[App.lang]) App.lang = "uz";
  App.theme = LS.get("th_theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  /* ---------- i18n & formatting ---------- */
  App.t = k => (I18N[App.lang] && I18N[App.lang][k]) || I18N.uz[k] || k;
  App.money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + ({ uz: "so'm", ru: "сум", en: "UZS" })[App.lang];
  App.products = window.PRODUCTS || [];
  App.find = id => App.products.find(p => p.id === Number(id));
  App.pname = p => p.name[App.lang] || p.name.uz;
  App.catLabel = c => App.t("c_" + c);
  App.discount = p => p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  App.stars = r => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));

  const ICON = {
    heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-4.6-9.3-9.2C1.2 8.6 3 5 6.5 5c2 0 3.6 1.1 5.5 3 1.9-1.9 3.5-3 5.5-3C21 5 22.800 8.600 21.300 11.800 19 16.400 12 21 12 21z"/></svg>',
    cart: '<svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.600h7.500a2 2 0 0 0 2-1.500L20.500 8H6.200"/><circle cx="9.500" cy="19.500" r="1.300"/><circle cx="17" cy="19.500" r="1.300"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
  };
  App.ICON = ICON;
  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#0B1F3A"/><path d="M32 12c7 9 12 15 12 22a12 12 0 0 1-24 0c0-7 5-13 12-22z" fill="none" stroke="#E0B060" stroke-width="3.500" stroke-linejoin="round"/><path d="M26 44c3-3 9-3 12 0" stroke="#DCEBFA" stroke-width="3.500" stroke-linecap="round" fill="none"/></svg>';
  App.LOGO = LOGO;

  /* ---------- theme ---------- */
  App.applyTheme = () => {
    document.documentElement.dataset.theme = App.theme;
    const m = $('meta[name="theme-color"]'); if (m) m.content = App.theme === "dark" ? "#0A1220" : "#0B1F3A";
  };
  App.applyTheme();

  /* ---------- cart & wishlist ---------- */
  App.cart = LS.get("th_cart", []).filter(i => App.find(i.id));
  App.wish = LS.get("th_wish", []).filter(id => App.find(id));
  const saveCart = () => { LS.set("th_cart", App.cart); updateBadges(); };
  App.cartCount = () => App.cart.reduce((s, i) => s + i.qty, 0);
  App.cartTotal = () => App.cart.reduce((s, i) => s + App.find(i.id).price * i.qty, 0);
  App.addToCart = (id, qty = 1) => {
    const it = App.cart.find(i => i.id === id);
    it ? it.qty = Math.min(99, it.qty + qty) : App.cart.push({ id, qty });
    saveCart(); App.toast(App.t("added_cart"));
  };
  App.setQty = (id, q) => {
    const it = App.cart.find(i => i.id === id); if (!it) return;
    it.qty = Math.max(1, Math.min(99, q)); saveCart();
  };
  App.removeFromCart = id => { App.cart = App.cart.filter(i => i.id !== id); saveCart(); };
  App.clearCart = () => { App.cart = []; saveCart(); };
  App.toggleWish = id => {
    const on = App.wish.includes(id);
    App.wish = on ? App.wish.filter(x => x !== id) : [...App.wish, id];
    LS.set("th_wish", App.wish); updateBadges();
    App.toast(App.t(on ? "removed_fav" : "added_fav"));
    $$(`.fav[data-id="${id}"]`).forEach(b => { b.classList.toggle("on", !on); b.setAttribute("aria-pressed", String(!on)); });
    return !on;
  };
  function updateBadges() {
    const c = $("#cartBadge"), w = $("#wishBadge");
    if (c) { c.textContent = App.cartCount() || ""; }
    if (w) { w.textContent = App.wish.length || ""; }
  }

  /* ---------- toast & modal ---------- */
  App.toast = (msg, type) => {
    const box = $("#toasts"); if (!box) return;
    const el = document.createElement("div"); el.className = "toast" + (type === "error" ? " error" : ""); el.textContent = msg; el.setAttribute("role", "status");
    box.appendChild(el); setTimeout(() => el.remove(), 3200);
  };
  App.confirm = (text, onYes) => {
    const m = $("#modal"); m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true"><p>${esc(text)}</p><div class="row"><button class="btn btn-ghost btn-sm" data-act="modal-close">${App.t("cancel")}</button><button class="btn btn-dark btn-sm" id="modalYes">${App.t("ok")}</button></div></div>`;
    m.classList.add("open"); $("#modalYes").onclick = () => { m.classList.remove("open"); onYes(); }; $("#modalYes").focus();
  };

  /* ---------- header / footer ---------- */
  const NAV = [
    ["home", "index.html"], ["catalog", "products.html"], ["kettles", "products.html?cat=kettle"], ["thermos", "products.html?cat=thermos"],
    ["tumblers", "products.html?cat=tumbler"], ["bottles", "products.html?cat=sport"], ["sale", "products.html?sale=1"], ["about", "about.html"], ["contact", "contact.html"]
  ];
  const curKey = () => {
    const f = location.pathname.split("/").pop() || "index.html", q = location.search;
    const hit = NAV.find(([, h]) => h === f + q) || NAV.find(([, h]) => h === f && !q);
    return hit ? hit[0] : "";
  };
  function renderHeader() {
    const key = curKey();
    $("#siteHeader").innerHTML = `
    <div class="container nav">
      <a class="logo" href="index.html" aria-label="THERMORA">${LOGO}<span>THERMORA</span></a>
      <nav class="nav-links" id="navLinks" aria-label="Main">${NAV.map(([k, h]) => `<a href="${h}" class="${k === key ? "active" : ""} ${k === "sale" ? "sale" : ""}">${App.t(k)}</a>`).join("")}</nav>
      <div class="nav-tools">
        <button class="icon-btn" data-act="search-toggle" aria-label="${App.t("search")}">${ICON.search}</button>
        <a class="icon-btn" href="wishlist.html" aria-label="${App.t("wishlist")}">${ICON.heart}<span class="badge" id="wishBadge"></span></a>
        <a class="icon-btn" href="cart.html" aria-label="${App.t("cart")}">${ICON.cart}<span class="badge" id="cartBadge"></span></a>
        <button class="icon-btn lang-btn" data-act="lang" aria-label="${App.t("lang")}">${App.lang.toUpperCase()}</button>
        <button class="icon-btn" data-act="theme" aria-label="${App.t("theme")}">${App.theme === "dark" ? ICON.sun : ICON.moon}</button>
        <button class="icon-btn burger" data-act="burger" aria-label="${App.t("menu")}" aria-expanded="false">${ICON.menu}</button>
      </div>
    </div>
    <div class="search-bar" id="searchBar"><div class="container"><form id="searchForm" role="search"><input class="input" id="searchInput" type="search" placeholder="${App.t("search_ph")}" aria-label="${App.t("search")}"><button class="btn btn-primary" type="submit">${App.t("search")}</button></form></div></div>`;
    updateBadges();
  }
  function renderFooter() {
    const S = window.SITE || {}, soc = [["Telegram", S.telegram], ["Instagram", S.instagram], ["Facebook", S.facebook]].filter(x => x[1]);
    const contacts = [S.phone && `<a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${esc(S.phone)}</a>`, S.email && `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`, S.address && `<span>${esc(S.address)}</span>`].filter(Boolean);
    $("#siteFooter").innerHTML = `
    <div class="container">
      <div class="foot-grid">
        <div><a class="logo" href="index.html">${LOGO}<span>THERMORA</span></a><p>${App.t("f_about")}</p><p style="margin-top:8px;color:#fff">${App.t("slogan")}</p></div>
        <div><h4>${App.t("f_pages")}</h4><a href="index.html">${App.t("home")}</a><a href="products.html">${App.t("catalog")}</a><a href="about.html">${App.t("about")}</a><a href="contact.html">${App.t("contact")}</a><a href="faq.html">${App.t("faq")}</a></div>
        <div><h4>${App.t("f_links")}</h4><a href="info.html?p=delivery">${App.t("p_delivery")}</a><a href="info.html?p=payment">${App.t("p_payment")}</a><a href="info.html?p=returns">${App.t("p_returns")}</a><a href="info.html?p=privacy">${App.t("p_privacy")}</a><a href="info.html?p=terms">${App.t("p_terms")}</a></div>
        <div><h4>${App.t("f_contacts")}</h4>${contacts.length ? contacts.join("") : `<p style="font-size:.9rem">${App.t("no_contacts")}</p>`}
          ${soc.length ? `<h4 style="margin-top:14px">${App.t("f_social")}</h4><div class="socials">${soc.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("")}</div>` : ""}</div>
      </div>
      <div class="foot-bottom"><span>© ${new Date().getFullYear()} THERMORA. ${App.t("rights")}</span><span>${App.t("foot_sample")}</span></div>
    </div>`;
  }
  function renderChrome() {
    document.documentElement.lang = App.lang;
    renderHeader(); renderFooter();
    $$("[data-i18n]").forEach(el => el.textContent = App.t(el.dataset.i18n));
  }

  /* ---------- rendering the page ---------- */
  App.renderPage = () => {
    const fn = App.pages[App.page]; if (!fn) return;
    $("#main").innerHTML = fn(); $("#main").classList.add("page-fade");
    const f = App.pagesAfter && App.pagesAfter[App.page]; if (f) f();
    observeReveal();
  };
  function observeReveal() {
    const els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) return els.forEach(e => e.classList.add("in"));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
    els.forEach(e => io.observe(e));
  }
  App.card = p => {
    const d = App.discount(p), on = App.wish.includes(p.id), name = esc(App.pname(p));
    return `<article class="card">
      <a class="card-img" href="product.html?id=${p.id}" aria-label="${name}">
        <span class="tags">${d ? `<span class="tag sale">-${d}%</span>` : ""}${p.isNew ? `<span class="tag new">${App.t("tag_new")}</span>` : ""}</span>
        <img src="assets/images/${p.imgs[0]}" alt="${name}" loading="lazy" decoding="async"></a>
      <button class="fav ${on ? "on" : ""}" data-act="fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${App.t("wishlist")}">${ICON.heart}</button>
      <div class="card-body">
        <span class="card-cat">${App.catLabel(p.cats[0])}</span>
        <a class="card-title" href="product.html?id=${p.id}">${name}</a>
        <span class="stars" aria-label="${p.rating}/5">${App.stars(p.rating)}<small>${p.rating.toFixed(1)}</small></span>
        <div class="price"><b>${App.money(p.price)}</b>${p.old ? `<s>${App.money(p.old)}</s>` : ""}</div>
        <div class="card-actions"><button class="btn btn-primary btn-sm" data-act="add" data-id="${p.id}">${App.t("add_cart")}</button><a class="btn btn-ghost btn-sm" href="product.html?id=${p.id}">${App.t("details")}</a></div>
      </div></article>`;
  };

  /* ---------- global events ---------- */
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-act]"); if (!el) return;
    const act = el.dataset.act, id = Number(el.dataset.id);
    if (act === "theme") { App.theme = App.theme === "dark" ? "light" : "dark"; LS.set("th_theme", App.theme); App.applyTheme(); renderHeader(); }
    else if (act === "lang") { const o = ["uz", "ru", "en"]; App.lang = o[(o.indexOf(App.lang) + 1) % 3]; LS.set("th_lang", App.lang); renderChrome(); App.renderPage(); }
    else if (act === "burger") { const n = $("#navLinks"), o = n.classList.toggle("open"); el.setAttribute("aria-expanded", String(o)); }
    else if (act === "search-toggle") { const b = $("#searchBar"); b.classList.toggle("open"); if (b.classList.contains("open")) $("#searchInput").focus(); }
    else if (act === "add") App.addToCart(id);
    else if (act === "fav") { App.toggleWish(id); if (App.page === "wishlist") App.renderPage(); }
    else if (act === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (act === "modal-close") $("#modal").classList.remove("open");
    else if (App.onAct) App.onAct(act, el, id);
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "searchForm") { e.preventDefault(); const q = $("#searchInput").value.trim(); location.href = "products.html" + (q ? "?q=" + encodeURIComponent(q) : ""); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { $("#modal").classList.remove("open"); const n = $("#navLinks"); n && n.classList.remove("open"); } });

  /* ---------- start ---------- */
  App.start = () => {
    document.body.insertAdjacentHTML("beforeend", '<div class="toasts" id="toasts" aria-live="polite"></div><div class="modal" id="modal"></div><button class="to-top" id="toTop" data-act="top" aria-label="Top">↑</button>');
    $("#modal").addEventListener("click", e => { if (e.target.id === "modal") e.target.classList.remove("open"); });
    renderChrome(); App.renderPage();
    const onScroll = () => { $("#siteHeader").classList.toggle("scrolled", scrollY > 8); $("#toTop").classList.toggle("show", scrollY > 600); };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  };
})();
