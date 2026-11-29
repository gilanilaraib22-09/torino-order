/* =========================================================
   TORINO — ordering app (vanilla JS, no build step)
   ========================================================= */
(() => {
  const S = window.STORE, MENU = window.MENU, CATS = window.CATEGORIES;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const rs = (n) => 'Rs ' + Math.round(n).toLocaleString('en-PK');
  const byId = Object.fromEntries(MENU.map((m) => [m.id, m]));
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    people: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M21 19a6 6 0 0 0-4-5.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    chev: '<svg class="grp__chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M4 9h16l-1 11H5z"/><path d="M8 9V7a4 4 0 0 1 8 0v2"/></svg>',
  };

  /* ---------------- state ---------------- */
  const LS = 'torino.v1';
  const saved = JSON.parse(localStorage.getItem(LS) || '{}');
  const st = Object.assign({ mode: null, area: '', address: '', cart: [], voucher: null, favs: [], lastOrder: null }, saved);
  st.cart = st.cart.filter((l) => byId[l.id]);
  const persist = () => localStorage.setItem(LS, JSON.stringify(st));

  /* ---------------- pricing ---------------- */
  const unitPrice = (item, sel = {}) => {
    let p = item.price;
    (item.groups || []).forEach((g) => (sel[g.id] || []).forEach((oid) => { const o = g.options.find((x) => x.id === oid); if (o) p += o.price; }));
    return p;
  };
  const optSummary = (item, sel = {}) => (item.groups || []).flatMap((g) => (sel[g.id] || []).map((oid) => g.options.find((o) => o.id === oid)?.name).filter(Boolean)).join(', ');
  const totals = () => {
    const sub = st.cart.reduce((a, l) => a + l.unit * l.qty, 0);
    const count = st.cart.reduce((a, l) => a + l.qty, 0);
    let disc = 0;
    const v = st.voucher && S.vouchers[st.voucher];
    if (v && (!v.min || sub >= v.min)) disc = v.type === 'pct' ? Math.round((sub * v.value) / 100) : v.value;
    const fee = st.mode === 'delivery' && sub > 0 && sub < S.freeDeliveryOver ? S.deliveryFee : 0;
    const total = Math.max(0, sub - disc + fee);
    const gst = Math.round(total - total / (1 + S.gst));
    return { sub, count, disc, fee, total, gst };
  };

  /* ---------------- open / closed ---------------- */
  const pkNow = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
  const isOpen = () => { const h = pkNow().getHours(); return h >= S.hours.open || h < S.hours.close; };
  const paintOpen = () => {
    const open = isOpen();
    $('#openDot').className = 'dot ' + (open ? 'is-open' : 'is-closed');
    $('#openText').textContent = open ? 'Open now' : 'Closed now — pre-order for 2 PM';
    const pill = $('#locOpenPill');
    pill.textContent = open ? 'Open now' : 'Opens at 2 PM';
    pill.className = 'pill ' + (open ? 'pill--open' : 'pill--closed');
  };
  paintOpen(); setInterval(paintOpen, 60000);

  /* ---------------- toast / fly ---------------- */
  let tt;
  const toast = (msg) => {
    const t = $('#toast'); t.innerHTML = ICON.check + esc(msg); t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200);
  };
  const flyToCart = (fromEl, img) => {
    if (!fromEl || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = innerWidth > 900 || $('#mCart').hidden ? $('#cartBtn') : $('#mCart');
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const f = document.createElement('img'); f.src = img; f.className = 'fly';
    f.style.left = a.left + a.width / 2 - 23 + 'px'; f.style.top = a.top + a.height / 2 - 23 + 'px';
    document.body.appendChild(f);
    requestAnimationFrame(() => {
      f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.3)`;
      f.style.opacity = '.4';
    });
    setTimeout(() => { f.remove(); $('#cartBtn').classList.remove('bump'); void $('#cartBtn').offsetWidth; $('#cartBtn').classList.add('bump'); }, 700);
  };

  /* ---------------- modals ---------------- */
  const openModal = (el) => { el.hidden = false; document.body.classList.add('lock'); };
  const closeModal = (el) => { el.hidden = true; if (!$$('.modal:not([hidden]), .drawer:not([hidden])').length) document.body.classList.remove('lock'); };
  $$('.modal, .drawer').forEach((m) => m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(m); }));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $$('.modal:not([hidden]), .drawer:not([hidden])').forEach(closeModal);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); showView('store'); $('#searchInput').focus(); }
  });

  /* ---------------- views ---------------- */
  const showView = (v) => {
    $('#storeView').hidden = v !== 'store';
    $('#checkoutView').hidden = v !== 'checkout';
    $('#doneView').hidden = v !== 'done';
    $('#hdr').hidden = v !== 'store';
    $$('.modal, .drawer').forEach((m) => (m.hidden = true));
    document.body.classList.remove('lock');
    scrollTo({ top: 0, behavior: 'instant' });
    syncMobileBar();
  };
  $('#homeLink').addEventListener('click', (e) => { e.preventDefault(); showView('store'); });

  /* ---------------- hero ---------------- */
  (() => {
    const track = $('#heroTrack'), dots = $('#heroDots');
    track.innerHTML = window.SLIDES.map((s, i) => `
      <div class="slide" role="group" aria-label="Slide ${i + 1}">
        <img src="${s.img}" alt="" ${i ? 'loading="lazy"' : ''}/>
        <div class="slide__in">
          <span class="slide__eyebrow">${s.eyebrow}</span>
          ${i ? '<h2>' : '<h1>'}${s.title}${i ? '</h2>' : '</h1>'}
          <button class="btn" data-item="${s.item || ''}" data-cat="${s.cat || ''}">${s.cta} ${ICON.arrow}</button>
        </div>
      </div>`).join('');
    dots.innerHTML = window.SLIDES.map((_, i) => `<button aria-label="Go to slide ${i + 1}"></button>`).join('');
    let i = 0, timer;
    const go = (n) => {
      i = (n + window.SLIDES.length) % window.SLIDES.length;
      track.style.transform = `translateX(${-i * 100}%)`;
      $$('button', dots).forEach((d, k) => d.classList.toggle('is-on', k === i));
      clearInterval(timer); timer = setInterval(() => go(i + 1), 6000);
    };
    $$('button', dots).forEach((d, k) => d.addEventListener('click', () => go(k)));
    $('#heroPrev').addEventListener('click', () => go(i - 1));
    $('#heroNext').addEventListener('click', () => go(i + 1));
    let sx = null;
    track.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
    track.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); sx = null; });
    track.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.item) openItem(b.dataset.item);
      else if (b.dataset.cat) jumpTo(b.dataset.cat);
    });
    go(0);
  })();

  /* ---------------- explore + catbar ---------------- */
  $('#explore').innerHTML = CATS.map((c) => `<button class="tile" data-cat="${c.id}"><img src="${c.img}" alt="" loading="lazy"/><span>${c.name}</span></button>`).join('');
  $('#explore').addEventListener('click', (e) => { const t = e.target.closest('[data-cat]'); if (t) jumpTo(t.dataset.cat); });
  $('#itemTotal').textContent = MENU.length + ' items';
  const catScroll = $('#catScroll');
  catScroll.innerHTML = CATS.map((c) => `<button data-cat="${c.id}">${c.name}</button>`).join('');
  catScroll.addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) jumpTo(b.dataset.cat); });
  $('#catL').addEventListener('click', () => catScroll.scrollBy({ left: -240 }));
  $('#catR').addEventListener('click', () => catScroll.scrollBy({ left: 240 }));
  const jumpTo = (cat) => {
    showView('store');
    if ($('#searchInput').value) { $('#searchInput').value = ''; renderMenu(); }
    const sec = $('#sec-' + cat); if (!sec) return;
    const off = $('#hdr').offsetHeight + $('#catbar').offsetHeight + 6;
    scrollTo({ top: sec.getBoundingClientRect().top + scrollY - off, behavior: 'smooth' });
  };
  const setActiveCat = (id) => {
    $$('button', catScroll).forEach((b) => {
      const on = b.dataset.cat === id; b.classList.toggle('is-on', on);
      if (on) catScroll.scrollTo({ left: b.offsetLeft - catScroll.offsetWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    });
  };
  const placeCatbar = () => { $('#catbar').style.top = $('#hdr').offsetHeight + 'px'; document.documentElement.style.scrollPaddingTop = $('#hdr').offsetHeight + 60 + 'px'; };
  addEventListener('resize', placeCatbar); placeCatbar();
  addEventListener('scroll', () => $('#hdr').classList.toggle('is-stuck', scrollY > 10), { passive: true });

  /* ---------------- menu render ---------------- */
  const card = (m) => {
    const inCart = st.cart.filter((l) => l.id === m.id).reduce((a, l) => a + l.qty, 0);
    const tagCls = m.tag && /^Save/.test(m.tag) ? 'tag--save' : 'tag--' + (m.tag || '');
    return `
    <article class="card" data-id="${m.id}" tabindex="0" aria-label="${esc(m.name)}">
      <div class="card__img">
        ${m.tag ? `<span class="tag ${tagCls}">${m.tag}</span>` : ''}
        <button class="fav ${st.favs.includes(m.id) ? 'is-on' : ''}" data-fav="${m.id}" aria-label="Save ${esc(m.name)}">${ICON.heart}</button>
        ${inCart ? `<span class="incart">${inCart} in cart</span>` : ''}
        <img src="${m.img}" alt="${esc(m.name)}" loading="lazy"/>
      </div>
      <div class="card__body">
        <h3 class="card__name">${esc(m.name)}</h3>
        <p class="card__desc">${esc(m.desc)}</p>
        <div class="card__foot">
          <div class="price">
            ${m.groups && m.groups.some((g) => g.options.some((o) => o.price)) ? '<small>from</small>' : ''}
            ${m.was ? `<s>${rs(m.was)}</s>` : ''}
            <b>${rs(m.price)}</b>
            ${m.serves ? `<span class="serves">${ICON.people} Serves ${m.serves}</span>` : ''}
          </div>
          <button class="add" data-add="${m.id}" aria-label="Add ${esc(m.name)}">${ICON.plus}</button>
        </div>
      </div>
    </article>`;
  };
  let io;
  const renderMenu = () => {
    const q = $('#searchInput').value.trim().toLowerCase();
    const list = q ? MENU.filter((m) => (m.name + ' ' + m.desc + ' ' + (m.tag || '') + ' ' + CATS.find((c) => c.id === m.cat).name).toLowerCase().includes(q)) : MENU;
    const sections = CATS.map((c) => ({ c, items: list.filter((m) => m.cat === c.id) })).filter((s) => s.items.length);
    $('#menuSections').innerHTML = sections.map(({ c, items }) => `
      <section class="msec" id="sec-${c.id}" data-cat="${c.id}">
        <div class="sec-head"><h2>${c.name}<span class="count">${items.length}</span></h2></div>
        <div class="grid">${items.map(card).join('')}</div>
      </section>`).join('');
    $('#noResults').hidden = !!sections.length;
    $('#qEcho').textContent = q;
    const note = $('#searchNote');
    note.hidden = !q || !sections.length;
    note.textContent = `${list.length} result${list.length === 1 ? '' : 's'} for “${q}”`;
    // scrollspy
    io && io.disconnect();
    io = new IntersectionObserver((ents) => {
      ents.forEach((e) => e.isIntersecting && setActiveCat(e.target.dataset.cat));
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.msec').forEach((s) => io.observe(s));
  };
  let st0;
  $('#searchInput').addEventListener('input', () => { clearTimeout(st0); st0 = setTimeout(() => { renderMenu(); if ($('#searchInput').value) { const top = $('#catbar').getBoundingClientRect().top + scrollY - $('#hdr').offsetHeight; if (scrollY < top) scrollTo({ top, behavior: 'smooth' }); } }, 120); });

  $('#menuSections').addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.stopPropagation();
      const id = fav.dataset.fav;
      st.favs = st.favs.includes(id) ? st.favs.filter((x) => x !== id) : [...st.favs, id];
      fav.classList.toggle('is-on'); persist();
      toast(st.favs.includes(id) ? 'Saved to favourites' : 'Removed from favourites');
      return;
    }
    const add = e.target.closest('[data-add]');
    if (add) { e.stopPropagation(); quickAdd(add.dataset.add, add); return; }
    const c = e.target.closest('.card'); if (c) openItem(c.dataset.id);
  });
  $('#menuSections').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.classList.contains('card')) openItem(e.target.dataset.id); });

  /* ---------------- location flow ---------------- */
  let pending = null;
  const requireLocation = (fn) => { if (st.mode) return fn(); pending = fn; openLoc(); };
  const areaSel = $('#areaSel');
  areaSel.innerHTML += S.areas.map((a) => `<option>${a}</option>`).join('');
  $('#feeHint').textContent = `Delivery fee ${rs(S.deliveryFee)} · free over ${rs(S.freeDeliveryOver)} · minimum order ${rs(S.minOrder)}`;
  let tmpMode = 'delivery';
  const setTmpMode = (m) => {
    tmpMode = m;
    $$('#modeSeg button').forEach((b) => b.classList.toggle('is-on', b.dataset.mode === m));
    $('#locDelivery').hidden = m !== 'delivery'; $('#locPickup').hidden = m !== 'pickup';
    $('#locStep2Title').textContent = m === 'delivery' ? 'Where should we deliver?' : 'Pick up from Torino';
    $('#locConfirm').textContent = m === 'delivery' ? 'Confirm location' : 'Confirm pickup';
    $('#locErr').textContent = '';
  };
  const openLoc = (step2) => {
    $('#locStep1').hidden = !!step2; $('#locStep2').hidden = !step2;
    areaSel.value = st.area; $('#addrInput').value = st.address;
    if (step2) setTmpMode(st.mode || 'delivery');
    openModal($('#locModal'));
  };
  $$('#locStep1 .choice').forEach((b) => b.addEventListener('click', () => { $('#locStep1').hidden = true; $('#locStep2').hidden = false; setTmpMode(b.dataset.mode); }));
  $$('#modeSeg button').forEach((b) => b.addEventListener('click', () => setTmpMode(b.dataset.mode)));
  $('#locBack').addEventListener('click', () => { $('#locStep1').hidden = false; $('#locStep2').hidden = true; });
  $('#locConfirm').addEventListener('click', () => {
    if (tmpMode === 'delivery') {
      areaSel.classList.toggle('err', !areaSel.value);
      if (!areaSel.value) { $('#locErr').textContent = 'Please select your area.'; return; }
      st.area = areaSel.value; st.address = $('#addrInput').value.trim();
    }
    st.mode = tmpMode; persist(); paintLoc(); renderCart(); closeModal($('#locModal'));
    toast(st.mode === 'delivery' ? `Delivering to ${st.area}` : 'Pickup from Torino — Shah Burj');
    if (pending) { const f = pending; pending = null; setTimeout(f, 150); }
    if (!$('#checkoutView').hidden) renderCheckout();
  });
  $('#locBtn').addEventListener('click', () => openLoc(!!st.mode));
  const paintLoc = () => {
    $('#locMode').textContent = !st.mode ? 'Delivery or pickup' : st.mode === 'delivery' ? `Delivery · ${S.deliveryEta}` : `Pickup · ${S.pickupEta}`;
    $('#locLabel').textContent = !st.mode ? 'Select location' : st.mode === 'delivery' ? st.area : 'Torino — Shah Burj';
    $('#uspEta').textContent = st.mode === 'pickup' ? S.pickupEta : S.deliveryEta;
  };
  paintLoc();

  /* ---------------- item modal ---------------- */
  let cur = null; // { item, sel, qty, editKey }
  const im = $('#itemModal');
  const groupDone = (g) => !g.required || (cur.sel[g.id] || []).length >= 1;
  const openItem = (id, editKey) => requireLocation(() => {
    const item = byId[id]; if (!item) return;
    const line = editKey && st.cart.find((l) => l.key === editKey);
    cur = { item, sel: line ? JSON.parse(JSON.stringify(line.sel)) : {}, qty: line ? line.qty : 1, editKey: line ? editKey : null };
    $('#imImg').src = item.img.replace('w=700', 'w=1000'); $('#imImg').alt = item.name;
    $('#imName').textContent = item.name;
    $('#imTag').textContent = item.tag || ''; $('#imTag').hidden = !item.tag;
    $('#imDesc').textContent = item.desc;
    $('#imPrice').textContent = rs(item.price);
    $('#imWas').textContent = item.was ? rs(item.was) : '';
    $('#imNote').value = line ? line.note || '' : '';
    const groups = item.groups || [];
    $('#imGroups').innerHTML = groups.map((g, gi) => `
      <div class="grp ${gi > 0 && !line && groups[gi - 1].required ? 'is-closed' : ''}" data-g="${g.id}">
        <button type="button" class="grp__head">
          <span class="grp__n">${gi + 1}</span>
          <span class="grp__t"><b>${esc(g.title)}</b><small class="${g.required ? 'req' : ''}">${g.required ? 'Required · choose 1' : (g.max > 1 ? `Optional · up to ${g.max}` : `Optional`)}</small></span>
          <span class="grp__sel"></span>${ICON.chev}
        </button>
        <div class="grp__opts">
          ${g.options.map((o) => `
            <label class="opt ${g.max > 1 ? 'opt--multi' : ''}">
              <input type="${g.max > 1 ? 'checkbox' : 'radio'}" name="g-${g.id}" value="${o.id}" ${(cur.sel[g.id] || []).includes(o.id) ? 'checked' : ''}/>
              <span class="opt__box"></span><span class="opt__name">${esc(o.name)}</span>
              <span class="opt__price">${o.price ? '+ ' + rs(o.price) : ''}</span>
            </label>`).join('')}
        </div>
      </div>`).join('');
    paintItem();
    openModal(im);
    $('.im__scroll', im).scrollTop = 0;
  });
  const paintItem = () => {
    const { item, sel, qty } = cur;
    const groups = item.groups || [];
    groups.forEach((g) => {
      const box = $(`.grp[data-g="${g.id}"]`, im);
      box.classList.toggle('is-done', (sel[g.id] || []).length > 0 && groupDone(g));
      $('.grp__sel', box).textContent = (sel[g.id] || []).map((id) => g.options.find((o) => o.id === id).name).join(', ');
      if (g.max > 1) $$('input', box).forEach((inp) => (inp.disabled = !inp.checked && (sel[g.id] || []).length >= g.max));
    });
    const req = groups.filter((g) => g.required);
    const left = req.filter((g) => !groupDone(g)).length;
    $('#imProg').style.width = req.length ? ((req.length - left) / req.length) * 100 + '%' : '100%';
    $('#imQty').textContent = qty;
    $('#imTotal').textContent = rs(unitPrice(item, sel) * qty);
    $('#imAddLabel').textContent = left ? `${left} required choice${left > 1 ? 's' : ''} left` : cur.editKey ? 'Update item' : 'Add to cart';
    $('#imAdd').classList.toggle('is-blocked', !!left);
  };
  $('#imGroups').addEventListener('change', (e) => {
    const inp = e.target; const box = inp.closest('.grp'); const gid = box.dataset.g;
    const g = cur.item.groups.find((x) => x.id === gid);
    cur.sel[gid] = $$('input:checked', box).map((i) => i.value);
    box.classList.remove('need');
    if (g.max === 1) { // auto-advance like Broadway
      box.classList.add('is-closed');
      const next = box.nextElementSibling;
      if (next && next.classList.contains('grp')) { next.classList.remove('is-closed'); setTimeout(() => next.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50); }
    }
    paintItem();
  });
  $('#imGroups').addEventListener('click', (e) => { const h = e.target.closest('.grp__head'); if (h) h.parentElement.classList.toggle('is-closed'); });
  $('#imMinus').addEventListener('click', () => { cur.qty = Math.max(1, cur.qty - 1); paintItem(); });
  $('#imPlus').addEventListener('click', () => { cur.qty = Math.min(20, cur.qty + 1); paintItem(); });
  $('#imAdd').addEventListener('click', () => {
    const missing = (cur.item.groups || []).filter((g) => !groupDone(g));
    if (missing.length) {
      const box = $(`.grp[data-g="${missing[0].id}"]`, im);
      box.classList.remove('is-closed', 'need'); void box.offsetWidth; box.classList.add('need');
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const note = $('#imNote').value.trim();
    if (cur.editKey) {
      const l = st.cart.find((x) => x.key === cur.editKey);
      Object.assign(l, { sel: cur.sel, qty: cur.qty, note, unit: unitPrice(cur.item, cur.sel) });
      toast('Cart updated');
    } else {
      addLine(cur.item, cur.sel, cur.qty, note);
      flyToCart($('#imAdd'), cur.item.img);
      toast(`${cur.item.name} added`);
    }
    closeModal(im); afterCartChange();
  });
  const addLine = (item, sel, qty, note = '') => {
    const sig = item.id + JSON.stringify(sel) + note;
    const ex = st.cart.find((l) => l.sig === sig);
    if (ex) ex.qty += qty;
    else st.cart.push({ key: Math.random().toString(36).slice(2, 9), sig, id: item.id, sel, qty, note, unit: unitPrice(item, sel) });
  };
  const quickAdd = (id, el) => requireLocation(() => {
    const item = byId[id];
    if (item.groups && item.groups.length) return openItem(id);
    addLine(item, {}, 1); flyToCart(el, item.img); toast(`${item.name} added`); afterCartChange();
  });

  /* ---------------- cart ---------------- */
  const afterCartChange = () => { persist(); renderCart(); renderMenu(); };
  const cartHTML = (inDrawer) => {
    const t = totals();
    const head = `
      <div class="cart__head">
        <span class="cart__ico">${ICON.bag}</span>
        <div><h3>Your cart</h3><small>${st.mode ? (st.mode === 'delivery' ? 'Delivery · ' + esc(st.area) : 'Pickup · Torino — Shah Burj') : 'Choose delivery or pickup'}</small></div>
        ${inDrawer ? `<button class="iconbtn" data-close aria-label="Close cart">${ICON.x}</button>` : ''}
      </div>`;
    if (!st.cart.length) return `<div class="cart">${head}
      <div class="cart__empty"><span class="bag">${ICON.bag}</span><b>Your cart is empty</b><p class="muted">Add a wood-fired pizza or a coffee to get started.</p></div></div>`;
    const ups = window.UPSELL.filter((id) => !st.cart.some((l) => l.id === id)).slice(0, 5).map((id) => byId[id]);
    const v = st.voucher && S.vouchers[st.voucher];
    const short = st.mode === 'delivery' && t.sub < S.minOrder;
    const toFree = st.mode === 'delivery' && t.sub < S.freeDeliveryOver ? S.freeDeliveryOver - t.sub : 0;
    return `<div class="cart">${head}
      <div class="cart__body">
        <p class="cart__label">${t.count} item${t.count > 1 ? 's' : ''}</p>
        ${st.cart.map((l) => { const m = byId[l.id]; return `
          <div class="line" data-key="${l.key}">
            <img src="${m.img}" alt=""/>
            <div>
              <p class="line__name">${esc(m.name)}</p>
              ${optSummary(m, l.sel) || l.note ? `<p class="line__opts">${esc(optSummary(m, l.sel))}${l.note ? ' · “' + esc(l.note) + '”' : ''}</p>` : ''}
              <div class="line__ctrl">
                <button class="mini" data-act="dec" aria-label="Decrease">${l.qty > 1 ? ICON.minus : ICON.trash}</button>
                <span class="line__q">${l.qty}</span>
                <button class="mini" data-act="inc" aria-label="Increase">${ICON.plus}</button>
                ${m.groups ? `<button class="mini mini--edit" data-act="edit" aria-label="Edit">${ICON.edit}</button>` : ''}
              </div>
            </div>
            <span class="line__price">${rs(l.unit * l.qty)}</span>
          </div>`; }).join('')}
        ${ups.length ? `<p class="cart__label">Complete your meal</p>
          <div class="upsell">${ups.map((m) => `<button class="up" data-up="${m.id}"><img src="${m.img}" alt=""/><i>+</i><b>${esc(m.name)}</b><span>${rs(m.price)}</span></button>`).join('')}</div>` : ''}
        <p class="cart__label">Voucher</p>
        ${v ? `<div class="voucher__ok"><span>${st.voucher} applied · ${v.label}${v.min && t.sub < v.min ? ` (min ${rs(v.min)})` : ''}</span><button data-act="rmv">Remove</button></div>`
            : `<form class="voucher" data-voucher><input placeholder="Have a voucher code?" aria-label="Voucher code"/><button>Apply</button></form><p class="vmsg"></p>`}
        <p class="cart__label">Bill details</p>
        <div class="bill">
          <div><span>Subtotal</span><span>${rs(t.sub)}</span></div>
          ${t.disc ? `<div class="disc"><span>Voucher discount</span><span>− ${rs(t.disc)}</span></div>` : ''}
          ${st.mode === 'delivery' ? `<div><span>Delivery fee</span><span>${t.fee ? rs(t.fee) : 'Free'}</span></div>` : ''}
          <div class="sm"><span>Incl. GST (${S.gst * 100}%)</span><span>${rs(t.gst)}</span></div>
        </div>
        ${toFree ? `<div class="meter">Add ${rs(toFree)} more for free delivery<i><span style="width:${(t.sub / S.freeDeliveryOver) * 100}%"></span></i></div>` : ''}
      </div>
      <div class="cart__foot">
        ${short ? `<p class="cart__min">Minimum order for delivery is ${rs(S.minOrder)}</p>` : ''}
        <button class="checkout" data-act="checkout" ${short ? 'disabled' : ''}>
          <span><small>Total</small><b>${rs(t.total)}</b></span>
          <span class="go">Checkout ${ICON.arrow}</span>
        </button>
      </div></div>`;
  };
  const renderCart = () => {
    $('#cartPanel').innerHTML = cartHTML(false);
    if (!$('#cartDrawer').hidden) $('#drawerBox').innerHTML = cartHTML(true);
    const t = totals();
    $('#cartCount').textContent = t.count;
    $('#mCartCount').textContent = t.count; $('#mCartTotal').textContent = rs(t.total);
    syncMobileBar();
  };
  const syncMobileBar = () => { $('#mCart').hidden = !(innerWidth <= 1180 && st.cart.length && !$('#storeView').hidden); };
  addEventListener('resize', syncMobileBar);
  const cartClick = (e) => {
    const up = e.target.closest('[data-up]'); if (up) { quickAdd(up.dataset.up, up); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'checkout') return goCheckout();
    if (act === 'rmv') { st.voucher = null; afterCartChange(); return; }
    const key = a.closest('.line')?.dataset.key; const l = st.cart.find((x) => x.key === key); if (!l) return;
    if (act === 'inc') l.qty = Math.min(20, l.qty + 1);
    if (act === 'dec') { l.qty -= 1; if (!l.qty) st.cart = st.cart.filter((x) => x !== l); }
    if (act === 'edit') { closeModal($('#cartDrawer')); return openItem(l.id, l.key); }
    afterCartChange();
  };
  const cartSubmit = (e) => {
    const f = e.target.closest('[data-voucher]'); if (!f) return;
    e.preventDefault();
    const code = $('input', f).value.trim().toUpperCase();
    const v = S.vouchers[code];
    if (!v) { f.nextElementSibling.textContent = 'That code isn’t valid. Try TORINO10.'; return; }
    st.voucher = code; afterCartChange(); toast(`${code} applied`);
  };
  [$('#cartPanel'), $('#drawerBox')].forEach((el) => { el.addEventListener('click', cartClick); el.addEventListener('submit', cartSubmit); });
  const openCart = () => {
    if (innerWidth > 1180) { $('#cartPanel').animate([{ transform: 'scale(.98)' }, { transform: 'none' }], { duration: 300 }); return; }
    $('#drawerBox').innerHTML = cartHTML(true); openModal($('#cartDrawer'));
  };
  $('#cartBtn').addEventListener('click', () => { if ($('#storeView').hidden) showView('store'); openCart(); });
  $('#mCart').addEventListener('click', openCart);

  /* ---------------- checkout ---------------- */
  const goCheckout = () => requireLocation(() => { closeModal($('#cartDrawer')); showView('checkout'); renderCheckout(); prefill(); });
  $('#coBack').addEventListener('click', () => showView('store'));
  // schedule-later options
  (() => {
    const sel = $('#laterTime'); const opts = [];
    for (let m = 14 * 60 + 30; m <= 24 * 60 + 30; m += 30) {
      const h = Math.floor(m / 60) % 24, mi = m % 60; const h12 = ((h + 11) % 12) + 1;
      opts.push(`${h12}:${String(mi).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`);
    }
    sel.innerHTML = opts.map((o) => `<option>${o}</option>`).join('');
  })();
  let when = 'asap';
  $$('#whenSeg button').forEach((b) => b.addEventListener('click', () => {
    when = b.dataset.v; $$('#whenSeg button').forEach((x) => x.classList.toggle('is-on', x === b)); $('#laterFld').hidden = when !== 'later';
  }));
  $('#payOpts').addEventListener('change', () => $$('.payopt').forEach((p) => p.classList.toggle('is-on', $('input', p).checked)));
  const renderCheckout = () => {
    const t = totals();
    $('#coSub').textContent = `${t.count} item${t.count === 1 ? '' : 's'} · ${st.mode === 'delivery' ? 'Delivery' : 'Pickup'}`;
    $('#cashLabel').textContent = st.mode === 'delivery' ? 'Cash on delivery' : 'Cash at pickup';
    $('#coWhere').innerHTML = st.mode === 'delivery' ? `
      <h3><span>2</span>Delivery address</h3>
      <div class="where"><span class="choice__ico">${ICON.pin}</span><div><small>Delivering to</small><b>${esc(st.area)}</b></div><button type="button" data-loc>Change</button></div>
      <label class="fld">House / flat / street<input name="address" value="${esc(st.address)}" placeholder="e.g. House 12, Street 4, Phase 7" required /></label>
      <label class="fld">Nearest landmark <em>(optional)</em><input name="landmark" placeholder="e.g. near Spring North" /></label>`
      : `
      <h3><span>2</span>Pickup outlet</h3>
      <div class="where"><span class="choice__ico">${ICON.store}</span><div><small>Picking up from</small><b>Torino — Shah Burj</b></div><button type="button" data-loc>Change</button></div>
      <p class="hint">Lower Ground Floor, Shah Burj, DHA Phase 1 Sector F · ready in ${S.pickupEta}</p>`;
    $('#coSummary').innerHTML = `
      <h3>Order summary <span>${t.count} item${t.count === 1 ? '' : 's'}</span></h3>
      ${st.cart.map((l) => { const m = byId[l.id]; return `<div class="sline"><img src="${m.img}" alt=""/><div><b>${l.qty}× ${esc(m.name)}</b><small>${esc(optSummary(m, l.sel))}</small></div><b>${rs(l.unit * l.qty)}</b></div>`; }).join('')}
      <div class="bill" style="margin-top:12px">
        <div><span>Items total</span><span>${rs(t.sub)}</span></div>
        ${t.disc ? `<div class="disc"><span>Voucher (${st.voucher})</span><span>− ${rs(t.disc)}</span></div>` : ''}
        ${st.mode === 'delivery' ? `<div><span>Delivery fee</span><span>${t.fee ? rs(t.fee) : 'Free'}</span></div>` : ''}
        <div class="sm"><span>Incl. GST (${S.gst * 100}%)</span><span>${rs(t.gst)}</span></div>
      </div>
      <div class="payable"><span>Total payable</span><b>${rs(t.total)}</b></div>
      <button class="btn btn--primary btn--block" id="placeBtn">Place order ${ICON.arrow}</button>
      <p class="safe">${isOpen() ? 'We confirm every order by call or WhatsApp.' : 'We are closed right now — your order will be prepared when we open at 2 PM.'}</p>`;
    if (!st.cart.length) showView('store');
  };
  $('#coWhere').addEventListener('click', (e) => { if (e.target.closest('[data-loc]')) openLoc(true); });
  $('#coSummary').addEventListener('click', (e) => { if (e.target.closest('#placeBtn')) placeOrder(); });

  const placeOrder = () => {
    const f = $('#coForm'); const err = $('#coErr');
    const name = f.elements.name, phone = f.elements.phone, addr = f.elements.address;
    [name, phone, addr].forEach((x) => x && x.classList.remove('err'));
    const bad = [];
    if (!name.value.trim()) bad.push(name);
    const ph = phone.value.replace(/[\s-]/g, '');
    if (!/^(03\d{9}|\+923\d{9}|923\d{9})$/.test(ph)) bad.push(phone);
    if (addr && !addr.value.trim()) bad.push(addr);
    if (bad.length) {
      bad.forEach((x) => x.classList.add('err'));
      err.textContent = bad.includes(phone) && phone.value ? 'Please enter a valid mobile number, e.g. 0300 1234567.' : 'Please fill in the highlighted fields.';
      bad[0].focus(); bad[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    err.textContent = '';
    if (addr) { st.address = addr.value.trim(); }
    const t = totals();
    const pay = f.elements.pay.value;
    const payLabel = { cash: st.mode === 'delivery' ? 'Cash on delivery' : 'Cash at pickup', card: 'Card on delivery', wallet: 'JazzCash / Easypaisa' }[pay];
    const no = 'TOR-' + String(Date.now()).slice(-6);
    const lines = st.cart.map((l) => { const m = byId[l.id]; const o = optSummary(m, l.sel); return `• ${l.qty}× ${m.name}${o ? ' (' + o + ')' : ''}${l.note ? ' — ' + l.note : ''} — ${rs(l.unit * l.qty)}`; });
    const msg = [
      `*New Torino order ${no}*`,
      `${st.mode === 'delivery' ? 'Delivery' : 'Pickup'}${when === 'later' ? ' · scheduled ' + $('#laterTime').value : ' · ASAP'}`,
      '', ...lines, '',
      `Subtotal: ${rs(t.sub)}`, t.disc ? `Voucher ${st.voucher}: −${rs(t.disc)}` : '', st.mode === 'delivery' ? `Delivery: ${t.fee ? rs(t.fee) : 'Free'}` : '',
      `*Total: ${rs(t.total)}*`, `Payment: ${payLabel}`, '',
      `Name: ${name.value.trim()}`, `Phone: ${phone.value.trim()}`,
      st.mode === 'delivery' ? `Address: ${st.address}, ${st.area}${f.elements.landmark?.value ? ' (near ' + f.elements.landmark.value + ')' : ''}` : 'Pickup: Torino — Shah Burj',
      f.elements.note.value.trim() ? `Note: ${f.elements.note.value.trim()}` : '',
    ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
    st.lastOrder = { no, name: name.value.trim().split(' ')[0], mode: st.mode, total: t.total, at: Date.now(), msg, area: st.area, address: st.address };
    st.cart = []; st.voucher = null; persist(); renderCart(); renderMenu();
    showDone();
  };
  /* ---------------- live tracking (demo) ---------------- */
  // Demo timeline in seconds: confirmed → oven → on the way → delivered
  const TL = { confirm: 20, oven: 45, ride: 75, done: 225 };
  let map, routeLine, doneLine, riderMk, tick;
  const divIcon = (cls, html, size) => L.divIcon({ className: 'mk ' + cls, html, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
  const buildRoute = (from, to) => {
    // street-like path: two bends with slight offsets
    const midLng = from[1] + (to[1] - from[1]) * 0.55;
    const pts = [from, [from[0] + (to[0] - from[0]) * 0.08, from[1] + 0.0012], [from[0] + (to[0] - from[0]) * 0.1, midLng], [to[0] - (to[0] - from[0]) * 0.12, midLng + 0.0008], [to[0] - (to[0] - from[0]) * 0.04, to[1] - 0.0015], to];
    return pts;
  };
  const along = (pts, f) => {
    const seg = []; let total = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
    let target = total * Math.min(Math.max(f, 0), 1);
    for (let i = 0; i < seg.length; i++) {
      if (target <= seg[i]) { const k = seg[i] ? target / seg[i] : 0; return { p: [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k], idx: i }; }
      target -= seg[i];
    }
    return { p: pts[pts.length - 1], idx: pts.length - 2 };
  };
  const showDone = () => {
    const o = st.lastOrder; if (!o) return;
    showView('done');
    const delivery = o.mode === 'delivery';
    $('#doneName').textContent = o.name;
    $('#doneNo').textContent = o.no;
    $('#doneMode').textContent = delivery ? 'Delivery · ' + o.area : 'Pickup · Torino — Shah Burj';
    $('#doneTotal').textContent = rs(o.total);
    $('#doneAddr').textContent = delivery ? [o.address, o.area].filter(Boolean).join(', ') : S.outlet.address;
    $('.tcard__label').textContent = delivery ? 'Delivering to' : 'Pick up from';
    $('#trackLast').innerHTML = delivery ? '<b>On the way</b><span>Hamza is riding to you</span>' : '<b>Ready for pickup</b><span>Collect from the counter</span>';
    $('#trackDone').innerHTML = delivery ? '<b>Delivered</b><span>Enjoy your meal!</span>' : '<b>Collected</b><span>Enjoy your meal!</span>';
    $('#riderCard').hidden = !delivery;
    $('#t0').textContent = new Date(o.at).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' });
    $('#doneWa').href = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(o.msg);
    $('#trackBtn').hidden = false;

    // map
    const shop = S.outletCoords;
    const home = delivery ? (S.areaCoords[o.area] || [shop[0] + 0.012, shop[1] + 0.01]) : shop;
    const pts = delivery ? buildRoute(shop, home) : [shop, shop];
    if (!window.L) { $('#map').innerHTML = '<p class="map__fallback">Map could not load. Your order is still on its way.</p>'; }
    else {
      if (!map) {
        map = L.map('map', { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(map);
        L.control.zoom({ position: 'bottomright' }).addTo(map);
      }
      map.eachLayer((l) => { if (!(l instanceof L.TileLayer)) map.removeLayer(l); });
      L.marker(shop, { icon: divIcon('mk--store', '<img src="assets/torino-logo.webp" alt=""/>', 52) }).addTo(map).bindTooltip('Torino — Shah Burj', { direction: 'top', offset: [0, -22] });
      if (delivery) {
        routeLine = L.polyline(pts, { color: '#5E0B10', weight: 5, opacity: 0.18, lineCap: 'round', lineJoin: 'round' }).addTo(map);
        doneLine = L.polyline([pts[0]], { color: '#5E0B10', weight: 5, opacity: 0.95, lineCap: 'round', lineJoin: 'round' }).addTo(map);
        L.marker(home, { icon: divIcon('mk--home', '<svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>', 40) }).addTo(map).bindTooltip('You', { direction: 'top', offset: [0, -20] });
        riderMk = L.marker(shop, { icon: divIcon('mk--rider', '<svg viewBox="0 0 24 24"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17h6l3-7h3M12 17 9 10H7"/></svg>', 46), zIndexOffset: 1000 }).addTo(map);
        map.fitBounds(L.latLngBounds(pts).pad(0.35));
      } else {
        map.setView(shop, 16);
      }
      setTimeout(() => map.invalidateSize(), 60);
      $('#mapFit').onclick = () => delivery ? map.fitBounds(L.latLngBounds(pts).pad(0.35)) : map.setView(shop, 16);
    }

    const steps = $$('#track li');
    const update = () => {
      const sec = (Date.now() - o.at) / 1000;
      const end = delivery ? TL.done : TL.ride;
      let stage = sec < TL.confirm ? 1 : sec < TL.oven ? 2 : sec < TL.ride ? 3 : sec < end ? 4 : 5;
      if (!delivery && stage === 5) stage = 4;
      const nowIdx = stage <= 1 ? 1 : stage <= 3 ? 2 : stage === 4 ? (delivery ? 3 : 4) : 5;
      steps.forEach((li, i) => { li.classList.toggle('is-on', i < nowIdx); li.classList.toggle('is-now', i === nowIdx); });
      $('#tbarFill').style.width = Math.min(100, (sec / end) * 100) + '%';
      const statusTxt = delivery
        ? ['', 'We’re confirming your order.', 'Your pizza is in the wood fire.', 'Your pizza is in the wood fire.', 'Hamza is on the way with your order.', 'Delivered — enjoy your meal!'][stage]
        : ['', 'We’re confirming your order.', 'Your pizza is in the wood fire.', 'Almost ready…', 'Ready! Collect it from the counter.', 'Collected — enjoy!'][stage];
      $('#doneStatus').textContent = statusTxt;
      const realMins = delivery ? 40 : 18;
      const left = Math.max(0, Math.ceil(realMins * (1 - sec / end)));
      if (stage >= (delivery ? 5 : 4)) { $('#etaLabel').textContent = delivery ? 'Delivered' : 'Ready'; $('#etaVal').textContent = '✓'; $('#etaSub').textContent = delivery ? 'Enjoy your meal' : 'At the counter'; }
      else { $('#etaLabel').textContent = delivery ? 'Arriving in' : 'Ready in'; $('#etaVal').textContent = left + ' min'; $('#etaSub').textContent = 'ETA ' + new Date(Date.now() + left * 60000).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' }); }
      if (delivery && window.L && riderMk) {
        const f = sec < TL.ride ? 0 : (sec - TL.ride) / (TL.done - TL.ride);
        const { p, idx } = along(pts, f);
        riderMk.setLatLng(p);
        doneLine.setLatLngs([...pts.slice(0, idx + 1), p]);
        riderMk.getElement()?.classList.toggle('is-idle', f <= 0);
      }
      if (stage === 5 || (!delivery && stage >= 4)) clearInterval(tick);
    };
    clearInterval(tick); update(); tick = setInterval(update, 1000);
  };
  $('#doneBack').addEventListener('click', () => { clearInterval(tick); showView('store'); });
  $('#doneMenu').addEventListener('click', () => { clearInterval(tick); showView('store'); });
  $('#trackBtn').addEventListener('click', showDone);
  if (st.lastOrder && Date.now() - st.lastOrder.at < 3 * 3600e3) $('#trackBtn').hidden = false;

  /* ---------------- account (demo) ---------------- */
  const AU = 'torino.user';
  let user = JSON.parse(localStorage.getItem(AU) || 'null');
  let authTab = 'in';
  const paintUser = () => {
    $('#acctLabel').textContent = user ? 'Hi, ' + user.name.split(' ')[0] : 'Sign in';
    $('#acctBtn').classList.toggle('is-in', !!user);
    if (user) { $('#acctName').textContent = user.name; $('#acctPhone').textContent = user.phone; }
  };
  const setAuthTab = (t) => {
    authTab = t;
    $$('#authSeg button').forEach((b) => b.classList.toggle('is-on', b.dataset.tab === t));
    $$('#authForm [data-only]').forEach((el) => (el.hidden = el.dataset.only !== t));
    $('#authTitle').textContent = t === 'in' ? 'Welcome back' : 'Create your account';
    $('#authSub').textContent = t === 'in' ? 'Sign in to order faster.' : 'Join Torino in 30 seconds.';
    $('#authSubmit').textContent = t === 'in' ? 'Sign in' : 'Create account';
    $('#authForm').elements.apass.autocomplete = t === 'in' ? 'current-password' : 'new-password';
    $('#authErr').textContent = '';
    $$('#authForm .err').forEach((x) => x.classList.remove('err'));
  };
  const openAuth = (t = 'in') => { setAuthTab(t); $('#acctMenu').hidden = true; openModal($('#authModal')); setTimeout(() => $('#authForm').elements[t === 'in' ? 'aphone' : 'aname'].focus(), 200); };
  $$('#authSeg button').forEach((b) => b.addEventListener('click', () => setAuthTab(b.dataset.tab)));
  $('#eyeBtn').addEventListener('click', () => { const p = $('#authForm').elements.apass; p.type = p.type === 'password' ? 'text' : 'password'; });
  $('#forgotBtn').addEventListener('click', () => toast('Demo: a reset link would be sent on WhatsApp'));
  $('#otpBtn').addEventListener('click', () => toast('Demo: WhatsApp OTP sign-in comes with the backend'));
  $('#authForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target; const err = $('#authErr'); const bad = [];
    $$('.err', f).forEach((x) => x.classList.remove('err'));
    const phone = f.elements.aphone.value.replace(/[\s-]/g, '');
    if (authTab === 'up' && !f.elements.aname.value.trim()) bad.push(f.elements.aname);
    if (!/^(03\d{9}|\+923\d{9}|923\d{9})$/.test(phone)) bad.push(f.elements.aphone);
    if (f.elements.apass.value.length < 6) bad.push(f.elements.apass);
    if (bad.length) { bad.forEach((x) => x.classList.add('err')); err.textContent = bad.includes(f.elements.aphone) ? 'Enter a valid mobile number, e.g. 0300 1234567.' : bad.includes(f.elements.apass) ? 'Password must be at least 6 characters.' : 'Please add your name.'; return; }
    if (authTab === 'up' && !f.elements.aterms.checked) { err.textContent = 'Please accept the terms to continue.'; return; }
    // demo only: no password is stored
    const known = JSON.parse(localStorage.getItem(AU + 's') || '{}');
    if (authTab === 'up') known[phone] = { name: f.elements.aname.value.trim(), phone: f.elements.aphone.value.trim(), email: f.elements.aemail.value.trim() };
    user = known[phone] || { name: 'Torino guest', phone: f.elements.aphone.value.trim() };
    localStorage.setItem(AU + 's', JSON.stringify(known));
    localStorage.setItem(AU, JSON.stringify(user));
    f.elements.apass.value = '';
    paintUser(); closeModal($('#authModal'));
    toast(authTab === 'up' ? 'Welcome to Torino, ' + user.name.split(' ')[0] + '!' : 'Signed in');
  });
  $('#acctBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (!user) return openAuth('in');
    $('#acctMenu').hidden = !$('#acctMenu').hidden;
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#acct')) $('#acctMenu').hidden = true; });
  $('#acctMenu').addEventListener('click', (e) => {
    const b = e.target.closest('[data-acct]'); if (!b) return;
    $('#acctMenu').hidden = true;
    const a = b.dataset.acct;
    if (a === 'out') { user = null; localStorage.removeItem(AU); paintUser(); toast('Signed out'); }
    if (a === 'orders') { st.lastOrder ? showDone() : toast('No orders yet — your first pizza awaits'); }
    if (a === 'favs') { if (!st.favs.length) return toast('Tap the heart on any item to save it'); $('#searchInput').value = ''; renderMenu(); const first = $('.card[data-id="' + st.favs[0] + '"]'); first && first.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (a === 'address') openLoc(true);
  });
  function prefill() {
    if (!user) return;
    const f = $('#coForm');
    if (!f.elements.name.value) f.elements.name.value = user.name;
    if (!f.elements.phone.value) f.elements.phone.value = user.phone;
    if (!f.elements.email.value && user.email) f.elements.email.value = user.email;
  }
  // footer + misc links
  document.addEventListener('click', (e) => {
    const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); jumpTo(j.dataset.jump); return; }
    const au = e.target.closest('[data-auth]'); if (au) { e.preventDefault(); openAuth(au.dataset.auth); return; }
    const tr = e.target.closest('[data-track]'); if (tr) { e.preventDefault(); st.lastOrder ? showDone() : toast('No active order yet'); }
  });
  paintUser();

  /* ---------------- boot ---------------- */
  renderMenu(); renderCart();
  if (!st.mode) setTimeout(() => openLoc(), 700);
})();
