/* THERMORA pages: home, catalog, product, cart, wishlist, checkout, success, static pages */
(function () {
  const { $, $$, esc, t, money, pname, LS } = App;
  const P = App.pages, AFTER = App.pagesAfter = {};
  const params = () => new URLSearchParams(location.search);
  const CATS = ["kettle", "glass", "metal", "thermos", "tumbler", "sport", "kids", "premium"];
  const head = (title, sub) => `<div class="container page-title"><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div>`;
  const emptyBox = (icon, title, text, link, label) => `<div class="empty"><div class="big">${icon}</div><h2>${title}</h2><p>${text}</p>${link ? `<a class="btn btn-primary" href="${link}">${label}</a>` : ""}</div>`;
  const grid = list => `<div class="grid">${list.map(App.card).join("")}</div>`;
  const section = (title, sub, inner, more) => `<section class="section reveal"><div class="container"><div class="section-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${more || ""}</div>${inner}</div></section>`;
  const byPop = [...App.products].sort((a, b) => b.pop - a.pop);

  /* ---------- HOME ---------- */
  P.home = () => {
    const hero = App.find(5), sale = App.products.filter(p => p.old).slice(0, 4);
    const rev = [["Dilnoza A.", 5, "r1", 4], ["Jasur K.", 5, "r2", 8], ["Madina S.", 4, "r3", 22]];
    return `
    <section class="hero"><div class="container"><div class="hero-box">
      <div><span class="hero-tag">${t("slogan")}</span><h1>${t("hero_title")}</h1><p class="lead">${t("hero_lead")}</p>
        <div class="hero-cta"><a class="btn btn-primary" href="products.html">${t("shop_now")}</a><a class="btn btn-ghost" href="products.html?cat=kettle">${t("view_catalog")}</a></div>
        <p class="hero-slogan">Feel the warmth. Enjoy every moment.</p></div>
      <div class="hero-art"><div class="hero-card"><span class="steam" aria-hidden="true"><i></i><i></i><i></i></span>
        <a href="product.html?id=${hero.id}"><img src="assets/images/${hero.imgs[0]}" alt="${esc(pname(hero))}" width="380" height="475"></a></div>
        <span class="hero-chip">${t("hero_chip")}</span></div>
    </div></div></section>
    ${section(t("s_popular"), t("s_popular_d"), grid(byPop.slice(0, 4)), `<a class="btn btn-ghost btn-sm" href="products.html?pop=1">${t("view")}</a>`)}
    ${section(t("s_new"), t("s_new_d"), grid(App.products.filter(p => p.isNew).slice(0, 4)), `<a class="btn btn-ghost btn-sm" href="products.html?new=1">${t("view")}</a>`)}
    ${section(t("s_cats"), t("s_cats_d"), `<div class="cat-grid">${CATS.map(c => { const p = App.products.find(x => x.cats.includes(c)); return `<a class="cat" href="products.html?cat=${c}"><img src="assets/images/${p.imgs[0]}" alt="" loading="lazy"><div><h3>${t("c_" + c)}</h3><p>${t("cd_" + c)}</p></div></a>`; }).join("")}</div>`)}
    ${section(t("s_best"), t("s_best_d"), grid([...App.products].filter(p => p.rating >= 4.7).sort((a, b) => b.pop - a.pop).slice(0, 4)))}
    <section class="section reveal"><div class="container"><div class="promo"><div><h2>${t("promo_title")}</h2><p>${t("promo_text")}</p></div><a class="btn btn-primary" href="products.html?sale=1">${t("promo_btn")}</a></div></div></section>
    ${section(t("s_special"), "", grid(sale))}
    ${section(t("s_why"), "", `<div class="features">${[["✦", 1], ["◈", 2], ["◐", 3], ["▣", 4]].map(([i, n]) => `<div class="feature"><div class="ico">${i}</div><h3>${t("why" + n)}</h3><p>${t("why" + n + "d")}</p></div>`).join("")}</div>`)}
    ${section(t("s_reviews"), "", `<div class="reviews">${rev.map(([n, s, k, pid]) => `<div class="review"><span class="stars">${App.stars(s)}</span><blockquote>${t(k)}</blockquote><footer><b>${n}</b> — ${esc(pname(App.find(pid)))}</footer></div>`).join("")}</div><p class="sample-note">${t("reviews_sample")}</p>`)}
    <section class="section reveal"><div class="container panel"><h2>${t("s_news")}</h2><p class="muted" style="margin:6px 0 16px">${t("s_news_d")}</p>
      <form class="newsletter" id="newsForm" novalidate><input class="input" type="email" name="email" placeholder="${t("email_ph")}" aria-label="${t("email_ph")}" required><button class="btn btn-primary" type="submit">${t("subscribe")}</button></form><div class="err" id="newsErr"></div></div></section>`;
  };
  AFTER.home = () => {
    $("#newsForm").onsubmit = async e => {
      e.preventDefault(); const em = e.target.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { $("#newsErr").textContent = t("bad_email"); return; }
      $("#newsErr").textContent = "";
      const r = await send({ type: "subscribe", email: em });
      if (r.ok) { App.toast(t("subscribed")); e.target.reset(); } else App.toast(r.msg, "error");
    };
  };

  /* ---------- CATALOG ---------- */
  const F = { q: "", cat: "all", min: "", max: "", sort: "rec", isNew: false, sale: false, rating: 0 };
  const hay = p => (Object.values(p.name).join(" ") + " " + p.cats.map(App.catLabel).join(" ") + " " + t("k_" + p.kind)).toLowerCase();
  function filtered() {
    let l = App.products.filter(p => {
      if (F.q && !hay(p).includes(F.q.toLowerCase())) return false;
      if (F.cat !== "all" && !p.cats.includes(F.cat)) return false;
      if (F.min !== "" && p.price < Number(F.min)) return false;
      if (F.max !== "" && p.price > Number(F.max)) return false;
      if (F.isNew && !p.isNew) return false;
      if (F.sale && !p.old) return false;
      if (F.rating && p.rating < F.rating) return false;
      return true;
    });
    const s = { asc: (a, b) => a.price - b.price, desc: (a, b) => b.price - a.price, new: (a, b) => (b.isNew - a.isNew) || (b.id - a.id), pop: (a, b) => b.pop - a.pop, rating: (a, b) => b.rating - a.rating }[F.sort];
    return s ? l.sort(s) : l;
  }
  function paintList() {
    const l = filtered();
    $("#count").textContent = `${l.length} ${t("found")}`;
    $("#plist").innerHTML = l.length ? grid(l) : emptyBox("🔍", t("no_res"), t("no_res_t"), "", "") + "";
    $("#plist .empty") && ($("#plist .empty").insertAdjacentHTML("beforeend", `<button class="btn btn-ghost" data-act="clear">${t("clear")}</button>`));
  }
  P.products = () => {
    const sel = (id, opts, val) => `<select class="select" id="${id}" data-f="${id.replace("f_", "")}">${opts.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    const title = F.cat !== "all" ? t("c_" + F.cat) : F.sale ? t("sale") : F.isNew ? t("s_new") : F.sort === "pop" ? t("s_popular") : t("catalog");
    return `${head(title)}<div class="container"><div class="toolbar"><span id="count" class="muted"></span><button class="btn btn-ghost btn-sm filter-toggle" data-act="filters">${t("filters")}</button></div>
    <div class="catalog"><aside class="filters" id="filters" aria-label="${t("filters")}">
      <div class="field"><label for="f_q">${t("search")}</label><input class="input" id="f_q" data-f="q" type="search" value="${esc(F.q)}" placeholder="${t("search_ph")}"></div>
      <div class="field"><label for="f_cat">${t("f_cat")}</label>${sel("f_cat", [["all", t("c_all")], ...CATS.map(c => [c, t("c_" + c)])], F.cat)}</div>
      <div class="field"><label>${t("f_from")} / ${t("f_to")}</label><div class="range-row"><input class="input" id="f_min" data-f="min" type="number" min="0" step="1000" value="${F.min}" placeholder="0"><input class="input" id="f_max" data-f="max" type="number" min="0" step="1000" value="${F.max}" placeholder="∞"></div></div>
      <div class="field"><label for="f_sort">${t("f_sort")}</label>${sel("f_sort", [["rec", t("sort_rec")], ["asc", t("sort_asc")], ["desc", t("sort_desc")], ["new", t("sort_new")], ["pop", t("sort_pop")], ["rating", t("sort_rating")]], F.sort)}</div>
      <div class="field"><label for="f_rating">${t("f_rating")}</label>${sel("f_rating", [[0, t("f_any")], [4, "4.0+"], [4.5, "4.5+"], [4.8, "4.8+"]], F.rating)}</div>
      <label class="chk"><input type="checkbox" data-f="isNew" ${F.isNew ? "checked" : ""}> ${t("f_new")}</label>
      <label class="chk"><input type="checkbox" data-f="sale" ${F.sale ? "checked" : ""}> ${t("f_sale")}</label>
      <button class="btn btn-ghost btn-sm" data-act="clear">${t("clear")}</button></aside>
    <div id="plist"></div></div></div>`;
  };
  AFTER.products = () => paintList();
  const readParams = () => { const p = params(); Object.assign(F, { q: p.get("q") || "", cat: CATS.includes(p.get("cat")) ? p.get("cat") : "all", sale: p.get("sale") === "1", isNew: p.get("new") === "1", sort: p.get("pop") === "1" ? "pop" : "rec" }); };
  document.addEventListener("input", e => {
    const k = e.target.dataset && e.target.dataset.f; if (!k || App.page !== "products") return;
    F[k] = e.target.type === "checkbox" ? e.target.checked : (k === "rating" ? Number(e.target.value) : e.target.value);
    paintList();
  });

  /* ---------- PRODUCT DETAIL ---------- */
  let pdpQty = 1, pdpImg = 0;
  P.product = () => {
    const p = App.find(params().get("id"));
    if (!p) return `<div class="container">${emptyBox("🫖", t("not_found"), "", "products.html", t("to_catalog"))}</div>`;
    document.title = pname(p) + " — THERMORA";
    const d = App.discount(p), on = App.wish.includes(p.id), sim = App.products.filter(x => x.id !== p.id && x.cats[0] === p.cats[0]).slice(0, 4);
    const fill = sim.length < 4 ? sim.concat(byPop.filter(x => x.id !== p.id && !sim.includes(x)).slice(0, 4 - sim.length)) : sim;
    return `<div class="container"><div class="crumbs"><a href="index.html">${t("home")}</a> / <a href="products.html?cat=${p.cats[0]}">${App.catLabel(p.cats[0])}</a> / ${esc(pname(p))}</div>
    <div class="detail"><div><div class="gallery-main"><img id="mainImg" src="assets/images/${p.imgs[pdpImg] || p.imgs[0]}" alt="${esc(pname(p))}"></div>
      ${p.imgs.length > 1 ? `<div class="thumbs">${p.imgs.map((im, i) => `<button class="${i === pdpImg ? "on" : ""}" data-act="thumb" data-id="${i}" aria-label="${i + 1}"><img src="assets/images/${im}" alt=""></button>`).join("")}</div>` : ""}</div>
      <div class="info"><span class="muted">${p.cats.map(App.catLabel).join(", ")}</span><h1>${esc(pname(p))}</h1>
        <span class="stars">${App.stars(p.rating)}<small>${p.rating.toFixed(1)}</small></span>
        <div class="price" style="margin-top:12px"><b>${money(p.price)}</b>${p.old ? `<s>${money(p.old)}</s><span class="tag sale">-${d}%</span>` : ""}</div>
        <p style="margin-top:14px">${t("k_" + p.kind)}</p>
        <h3 style="margin-top:18px">${t("features")}</h3>
        <ul><li>${t("f_type")}: ${p.cats.map(App.catLabel).join(", ")}</li><li>${t("f_images")}: ${p.imgs.length}</li><li>${t("spec_note")}</li></ul>
        <div class="buy-row"><div class="qty"><button data-act="pq-" aria-label="−">−</button><span id="pq">${pdpQty}</span><button data-act="pq+" aria-label="+">+</button></div>
          <button class="btn btn-primary" data-act="pdp-add" data-id="${p.id}">${t("add_cart")}</button><button class="btn btn-dark" data-act="pdp-buy" data-id="${p.id}">${t("buy_now")}</button>
          <button class="fav ${on ? "on" : ""}" style="position:static;border:1px solid var(--line)" data-act="fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${t("wishlist")}">${App.ICON.heart}</button></div>
        <div class="note-box">${t("delivery_info")}</div></div></div></div>
    ${section(t("p_reviews"), "", `<div class="reviews">${[["Dilnoza A.", 5, "r1"], ["Jasur K.", 4, "r3"]].map(([n, s, k]) => `<div class="review"><span class="stars">${App.stars(s)}</span><blockquote>${t(k)}</blockquote><footer><b>${n}</b></footer></div>`).join("")}</div><p class="sample-note">${t("reviews_sample")}</p>`)}
    ${section(t("similar"), "", grid(fill))}`;
  };
  AFTER.product = () => { };

  /* ---------- CART ---------- */
  P.cart = () => {
    document.title = t("cart_title") + " — THERMORA";
    if (!App.cart.length) return `${head(t("cart_title"))}<div class="container">${emptyBox("🛒", t("cart_empty"), t("cart_empty_t"), "products.html", t("to_catalog"))}</div>`;
    return `${head(t("cart_title"))}<div class="container cart-layout"><div>${App.cart.map(i => { const p = App.find(i.id); return `
      <div class="cart-item"><a href="product.html?id=${p.id}"><img src="assets/images/${p.imgs[0]}" alt="${esc(pname(p))}"></a>
        <div><a href="product.html?id=${p.id}"><b>${esc(pname(p))}</b></a><div class="muted">${money(p.price)}</div></div>
        <div class="ci-end" style="text-align:right"><div class="qty"><button data-act="cq-" data-id="${p.id}" aria-label="−">−</button><span>${i.qty}</span><button data-act="cq+" data-id="${p.id}" aria-label="+">+</button></div>
          <div style="margin:6px 0"><b>${money(p.price * i.qty)}</b></div><button class="rm" data-act="rm" data-id="${p.id}">${t("remove")}</button></div></div>`; }).join("")}
      <button class="btn btn-ghost btn-sm" data-act="clear-cart">${t("clear_cart")}</button></div>
      <aside class="summary"><div class="sum-row"><span>${t("items")}</span><span>${App.cartCount()}</span></div><div class="sum-row total"><span>${t("total")}</span><span>${money(App.cartTotal())}</span></div>
        <p class="muted" style="font-size:.85rem;margin:10px 0 16px">${t("delivery_calc")}</p><a class="btn btn-primary btn-block" href="checkout.html">${t("checkout")}</a></aside></div>`;
  };

  /* ---------- WISHLIST ---------- */
  P.wishlist = () => {
    document.title = t("wish_title") + " — THERMORA";
    const l = App.wish.map(App.find).filter(Boolean);
    return `${head(t("wish_title"))}<div class="container" style="padding-bottom:30px">${l.length ? grid(l) : emptyBox("♡", t("wish_empty"), t("wish_empty_t"), "products.html", t("to_catalog"))}</div>`;
  };

  /* ---------- CHECKOUT ---------- */
  const REGIONS = [["Toshkent shahri", "г. Ташкент", "Tashkent city"], ["Toshkent viloyati", "Ташкентская область", "Tashkent region"], ["Andijon", "Андижан", "Andijan"], ["Buxoro", "Бухара", "Bukhara"], ["Farg'ona", "Фергана", "Fergana"], ["Jizzax", "Джизак", "Jizzakh"], ["Xorazm", "Хорезм", "Khorezm"], ["Namangan", "Наманган", "Namangan"], ["Navoiy", "Навои", "Navoi"], ["Qashqadaryo", "Кашкадарья", "Kashkadarya"], ["Qoraqalpog'iston", "Каракалпакстан", "Karakalpakstan"], ["Samarqand", "Самарканд", "Samarkand"], ["Sirdaryo", "Сырдарья", "Syrdarya"], ["Surxondaryo", "Сурхандарья", "Surkhandarya"]];
  P.checkout = () => {
    document.title = t("co_title") + " — THERMORA";
    if (!App.cart.length) return `${head(t("co_title"))}<div class="container">${emptyBox("🛒", t("cart_empty"), t("cart_empty_t"), "products.html", t("to_catalog"))}</div>`;
    const idx = { uz: 0, ru: 1, en: 2 }[App.lang];
    const fld = (n, label, extra = "", full = false) => `<div class="${full ? "full " : ""}field"><label for="c_${n}">${label}</label>${extra || `<input class="input" id="c_${n}" name="${n}" autocomplete="${n === "phone" ? "tel" : "off"}" ${n === "phone" ? 'type="tel" inputmode="tel" placeholder="+998 90 123 45 67"' : ""}>`}<div class="err" data-err="${n}"></div></div>`;
    return `${head(t("co_title"))}<div class="container cart-layout"><form class="panel" id="coForm" novalidate><div class="form-grid">
      ${fld("firstName", t("first_name"))}${fld("lastName", t("last_name"))}${fld("phone", t("phone"), "", true)}
      ${fld("region", t("region"), `<select class="select" id="c_region" name="region"><option value="">—</option>${REGIONS.map(r => `<option value="${r[0]}">${r[idx]}</option>`).join("")}</select>`)}${fld("city", t("city"))}
      ${fld("address", t("address"), "", true)}${fld("comment", t("comment"), '<textarea class="input" id="c_comment" name="comment" rows="3" maxlength="500"></textarea>', true)}</div>
      <button class="btn btn-primary btn-block" id="coBtn" type="submit" style="margin-top:18px">${t("place_order")}</button></form>
      <aside class="summary">${App.cart.map(i => { const p = App.find(i.id); return `<div class="sum-row"><span>${esc(pname(p))} × ${i.qty}</span><span>${money(p.price * i.qty)}</span></div>`; }).join("")}
        <div class="sum-row total"><span>${t("total")}</span><span>${money(App.cartTotal())}</span></div><p class="muted" style="font-size:.85rem">${t("delivery_calc")}</p></aside></div>`;
  };
  AFTER.checkout = () => {
    const f = $("#coForm"); if (!f) return;
    f.onsubmit = async e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(f).entries()); let ok = true;
      const bad = (n, m) => { ok = false; $(`[data-err="${n}"]`).textContent = m; $(`[name="${n}"]`).classList.add("bad"); };
      $$("[data-err]").forEach(x => x.textContent = ""); $$(".bad").forEach(x => x.classList.remove("bad"));
      ["firstName", "lastName", "region", "city", "address"].forEach(n => { if (!String(v[n] || "").trim()) bad(n, t("e_req")); });
      const ph = String(v.phone || "").replace(/[\s\-()]/g, "");
      if (!ph) bad("phone", t("e_req")); else if (!/^(\+?998)?\d{9}$/.test(ph)) bad("phone", t("e_phone"));
      if (!ok) { const first = $(".bad"); first && first.focus(); return; }
      const btn = $("#coBtn"); btn.disabled = true; btn.textContent = t("sending");
      const r = await send({ type: "order", customer: { ...v, phone: ph }, items: App.cart.map(i => ({ id: i.id, qty: i.qty })) });
      if (r.ok) { App.clearCart(); location.href = "success.html?n=" + encodeURIComponent(r.orderNo); }
      else { App.toast(r.msg, "error"); btn.disabled = false; btn.textContent = t("place_order"); }
    };
  };

  /* ---------- SUCCESS ---------- */
  P.success = () => {
    const n = (params().get("n") || "").replace(/[^A-Za-z0-9-]/g, "").slice(0, 30);
    if (!n) { location.replace("index.html"); return ""; }
    return `<div class="container success"><div class="check">✓</div><h1>${t("ok_title")}</h1><p class="muted">${t("ok_text")}</p><div class="order-no">${t("order_no")}: ${esc(n)}</div><br><a class="btn btn-primary" href="index.html">${t("back_home")}</a></div>`;
  };

  /* ---------- STATIC PAGES ---------- */
  P.about = () => `${head(t("a_title"))}<div class="container prose" style="padding-bottom:20px"><p>${t("a_p1")}</p><p>${t("a_p2")}</p><p>${t("a_p3")}</p><h2>${t("a_values")}</h2><ul><li>${t("a_v1")}</li><li>${t("a_v2")}</li><li>${t("a_v3")}</li></ul><a class="btn btn-primary" href="products.html" style="margin-top:14px">${t("view_catalog")}</a></div>`;
  P.contact = () => {
    const S = window.SITE || {}, c = [S.phone, S.email, S.address].filter(Boolean);
    return `${head(t("ct_title"), t("ct_t"))}<div class="container two-col" style="padding-bottom:20px"><div class="panel"><p>${c.length ? c.map(esc).join("<br>") : t("no_contacts")}</p></div>
    <form class="panel" id="msgForm" novalidate><div class="field"><label for="m_name">${t("msg_name")}</label><input class="input" id="m_name" name="name" maxlength="80"><div class="err" data-err="name"></div></div>
      <div class="field" style="margin-top:12px"><label for="m_phone">${t("phone")}</label><input class="input" id="m_phone" name="phone" type="tel" placeholder="+998 90 123 45 67"><div class="err" data-err="phone"></div></div>
      <div class="field" style="margin-top:12px"><label for="m_text">${t("msg_text")}</label><textarea class="input" id="m_text" name="text" rows="4" maxlength="800"></textarea><div class="err" data-err="text"></div></div>
      <button class="btn btn-primary btn-block" type="submit" style="margin-top:14px">${t("msg_send")}</button></form></div>`;
  };
  AFTER.contact = () => {
    const f = $("#msgForm");
    f.onsubmit = async e => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f).entries()); let ok = true;
      $$("[data-err]").forEach(x => x.textContent = "");
      const bad = (n, m) => { ok = false; $(`[data-err="${n}"]`).textContent = m; };
      if (!v.name.trim()) bad("name", t("e_req")); if (!v.text.trim()) bad("text", t("e_req"));
      const ph = v.phone.replace(/[\s\-()]/g, ""); if (!/^(\+?998)?\d{9}$/.test(ph)) bad("phone", t("e_phone"));
      if (!ok) return;
      const r = await send({ type: "message", name: v.name, phone: ph, text: v.text });
      if (r.ok) { App.toast(t("msg_ok")); f.reset(); } else App.toast(r.msg, "error");
    };
  };
  P.faq = () => `${head(t("faq"))}<div class="container prose" style="padding-bottom:20px">${[1, 2, 3, 4].map(n => `<details class="faq"><summary>${t("faq" + n + "q")}</summary><p>${t("faq" + n + "a")}</p></details>`).join("")}</div>`;
  P.info = () => {
    const k = ["delivery", "payment", "returns", "privacy", "terms"].includes(params().get("p")) ? params().get("p") : "delivery";
    document.title = t("p_" + k) + " — THERMORA";
    return `${head(t("p_" + k))}<div class="container prose" style="padding-bottom:20px"><p>${t("i_" + k)}</p></div>`;
  };
  P.e404 = () => `<div class="container e404"><h1>404</h1><h2>${t("e404")}</h2><p class="muted" style="margin:10px 0 20px">${t("e404t")}</p><a class="btn btn-primary" href="index.html">${t("back_home")}</a></div>`;

  /* ---------- page actions ---------- */
  App.onAct = (act, el, id) => {
    if (act === "filters") $("#filters").classList.toggle("open");
    else if (act === "clear") { Object.assign(F, { q: "", cat: "all", min: "", max: "", sort: "rec", isNew: false, sale: false, rating: 0 }); history.replaceState(null, "", "products.html"); App.renderPage(); }
    else if (act === "thumb") { pdpImg = id; App.renderPage(); }
    else if (act === "pq+") { pdpQty = Math.min(99, pdpQty + 1); $("#pq").textContent = pdpQty; }
    else if (act === "pq-") { pdpQty = Math.max(1, pdpQty - 1); $("#pq").textContent = pdpQty; }
    else if (act === "pdp-add") App.addToCart(id, pdpQty);
    else if (act === "pdp-buy") { App.addToCart(id, pdpQty); location.href = "checkout.html"; }
    else if (act === "cq+" || act === "cq-") { const it = App.cart.find(i => i.id === id); App.setQty(id, it.qty + (act === "cq+" ? 1 : -1)); App.renderPage(); }
    else if (act === "rm") { App.removeFromCart(id); App.renderPage(); }
    else if (act === "clear-cart") App.confirm(t("confirm_clear"), () => { App.clearCart(); App.toast(t("cleared")); App.renderPage(); });
  };

  /* ---------- server requests ---------- */
  async function send(payload) {
    try {
      const res = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, lang: App.lang }) });
      let d = {}; try { d = await res.json(); } catch { /* non-JSON response */ }
      if (res.ok && d.ok) return d;
      return { ok: false, msg: d.code === "not_configured" ? t("order_nocfg") : t("order_fail") };
    } catch { return { ok: false, msg: t("order_fail") }; }
  }

  if (App.page === "products") readParams();
  App.start();
})();
