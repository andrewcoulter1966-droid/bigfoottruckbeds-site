/* Bigfoot Truck Beds: visit count, quote form, year-end offer switch. Same endpoint, fields and bot guards as the live site's page.js.
   No keys here. A copy of this site on any other address never sends a request or a count (see LIVE). */
(function () {
  'use strict';
  var doc = document, nav = navigator, loc = location, LIVE = /^(www\.|preview\.)?bigfoottruckbeds\.com$/.test(loc.hostname), REAL = /^(www\.)?bigfoottruckbeds\.com$/.test(loc.hostname);
  var BEACON = 'https://portal.bigfoottruckbeds.com/t', ENDPOINT = 'https://portal.bigfoottruckbeds.com/quote', SHOP = '(813) 295-1151';
  var bot = !!nav.webdriver || /bot|crawl|spider|headless|lighthouse|pagespeed/i.test(nav.userAgent || '');
  /* the offer lines leave by themselves after 11:59 PM Eastern on Dec 31, 2026 */
  if (Date.now() >= Date.UTC(2027, 0, 1, 5, 0, 0)) Array.prototype.forEach.call(doc.querySelectorAll('[data-offer]'), function (e) { e.hidden = true; });
  function param(k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(loc.search); try { return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 60) : ''; } catch (e) { return ''; } }
  var ref = ''; try { if (doc.referrer) { ref = new URL(doc.referrer).hostname; if (ref === loc.hostname) ref = ''; } } catch (e) {}
  /* carry the ad's tag from page to page, in this tab only, so a quote sent from the builder still says where it came from */
  var tags = {}; ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { tags[k] = param(k); });
  try { if (tags.utm_source) sessionStorage.setItem('tb_tags', JSON.stringify(tags)); else tags = JSON.parse(sessionStorage.getItem('tb_tags') || 'null') || tags; } catch (e) {}
  function count(ev) {
    if (bot || !LIVE) return;
    var body = JSON.stringify({ e: ev, r: ref, s: tags.utm_source || '', m: tags.utm_medium || '', c: tags.utm_campaign || '', w: window.innerWidth || 0 });
    try { if (nav.sendBeacon && nav.sendBeacon(BEACON, body)) return; } catch (e) {}
    try { fetch(BEACON, { method: 'POST', body: body, keepalive: true, credentials: 'omit', mode: 'no-cors' }); } catch (e) {}
  }
  var cfg = window.BF_TRACK || {}, optout = !!nav.globalPrivacyControl || nav.doNotTrack === '1' || window.doNotTrack === '1';
  var fbId = /^\d{10,20}$/.test(cfg.metaPixelId || '') ? cfg.metaPixelId : '', gaId = /^G-[A-Z0-9]{6,14}$/.test(cfg.ga4Id || '') ? cfg.ga4Id : '';
  function load(src) { var s = doc.createElement('script'); s.async = true; s.src = src; doc.head.appendChild(s); }
  if (REAL && !bot && !optout && fbId) {
    var fbq = window.fbq = function () { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
    window._fbq = fbq; fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = []; load('https://connect.facebook.net/en_US/fbevents.js'); fbq('init', fbId); fbq('track', 'PageView');
  }
  if (REAL && !bot && !optout && gaId) { window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag('js', new Date()); window.gtag('config', gaId); load('https://www.googletagmanager.com/gtag/js?id=' + gaId); }
  function track(ev) {
    count(ev);
    if (ev === 'form_send') { if (window.fbq) window.fbq('track', 'Lead'); if (window.gtag) window.gtag('event', 'generate_lead'); }
    if (ev === 'call') { if (window.fbq) window.fbq('track', 'Contact'); if (window.gtag) window.gtag('event', 'contact', { method: 'phone' }); }
  }
  count('view');
  /* once this page is done loading, fetch the bed builder quietly so it opens fast when they tap their truck */
  addEventListener('load', function () { setTimeout(function () { var w = doc.getElementById('warm'), l; if (w && !(nav.connection && nav.connection.saveData)) { l = doc.createElement('link'); l.rel = 'prefetch'; l.href = w.getAttribute('data-href'); doc.head.appendChild(l); } }, 1200); });
  doc.addEventListener('click', function (e) { var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"]') : null; if (a) track('call'); });

  var form = doc.getElementById('qf'); if (!form) return;
  var started = false, t0 = Date.now(), errBox = doc.getElementById('qf-err'), send = doc.getElementById('qf-send'), done = doc.getElementById('qf-done'), label = send.textContent;
  form.addEventListener('focusin', function () { if (!started) { started = true; track('form_start'); } });
  function field(n) { return form.querySelector('[data-f="' + n + '"]'); }
  function mark(n, bad) { var f = field(n), i = form.elements[n]; if (f) f.classList.toggle('bad', !!bad); if (i) i.setAttribute('aria-invalid', bad ? 'true' : 'false'); }
  function val(n) { return form.elements[n] ? (form.elements[n].value || '').trim() : ''; }
  function err(m) { errBox.textContent = m; errBox.hidden = !m; }
  ['name', 'phone', 'email'].forEach(function (n) { if (form.elements[n]) form.elements[n].addEventListener('input', function () { mark(n, false); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); err('');
    var name = val('name'), phone = val('phone'), email = val('email'), digits = phone.replace(/\D/g, '').length, built = form.dataset.build || '';
    var bad = { name: !name, phone: digits < 10 || digits > 15, email: !!email && !/^[^@\s<>",;]+@[^@\s<>",;]+\.[A-Za-z]{2,}$/.test(email) }, first = null;
    Object.keys(bad).forEach(function (k) { mark(k, bad[k]); if (bad[k] && !first) first = k; });
    if (first) { var dd = form.elements[first].closest('details'); if (dd) dd.open = true; form.elements[first].focus(); return; }
    var uses = Array.prototype.map.call(form.querySelectorAll('.uses input:checked'), function (i) { return i.value; });
    var year = val('year').replace(/[^0-9]/g, '').slice(0, 4), truck = built ? ((year ? year + ' ' : '') + form.dataset.truck) : val('truck');
    var notes = [built, uses.length ? 'For: ' + uses.join(', ') + '.' : '', val('notes'), built ? 'See the build: ' + form.dataset.link : ''].filter(Boolean).join('\n').slice(0, 1490);
    var from = loc.href.split('#')[0].split('?')[0], q = Object.keys(tags).filter(function (k) { return tags[k]; }).map(function (k) { return k + '=' + encodeURIComponent(tags[k]); }).join('&');
    var body = { name: name, phone: phone, email: email, truck: truck.slice(0, 118), bed: built ? form.dataset.bedtype : (form.elements.bed ? form.elements.bed.value : 'Not sure yet'), place: val('place'), notes: notes, page: (from + (q ? '?' + q : '')).slice(0, 298), bf_extra: form.elements.bf_extra.value, t: Date.now() - t0 };
    function ok(extra) {
      doc.getElementById('qf-done-h').textContent = 'Got it, ' + name.split(/\s+/)[0]; doc.getElementById('qf-done-p').textContent = 'Someone from the shop will call you at ' + phone + '.' + (extra || '');
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center' }); if (!body.bf_extra) track('form_send');
    }
    window.BF_lastQuote = body;
    if (!LIVE) { ok(' This is a review copy of the site. Nothing was sent.'); return; }
    send.disabled = true; send.textContent = 'Sending';
    var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined, credentials: 'omit' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) { clearTimeout(timer); if (!res.ok) throw { server: String(res.j.error || '') }; ok(res.j.preview ? ' (Test copy of the site: this went to Drew only, marked PREVIEW.)' : ''); })
      .catch(function (x) { clearTimeout(timer); var m = x && x.server; err((m && m.length < 140 ? m + ' ' : "That didn't go through. ") + 'You can also call the shop at ' + SHOP + '.'); send.disabled = false; send.textContent = label; });
  });
})();
