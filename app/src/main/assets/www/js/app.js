/* ইসলামী পাঠাগার — মূল অ্যাপ */
(function () {
  'use strict';
  const C = window.CONTENT;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
  const mb = (b) => bn((b / 1048576).toFixed(b >= 104857600 ? 0 : 1)) + ' MB';

  /* ---------------- আইকন ---------------- */
  const P = {
    target: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M12 11.2a.8.8 0 1 0 0 1.6a.8.8 0 1 0 0-1.6',
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    download: 'M12 3v12m0 0-5-5m5 5 5-5M4 19h16',
    bookmark: 'M6 3h12v18l-6-4-6 4z',
    check: 'M5 12.5 10 17 19 7',
    checkc: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm-4 9.5 3 3 5-6',
    note: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5',
    back: 'M15 5l-7 7 7 7',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',
    cal: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4',
    info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 8v6m0-9.5v.5',
    list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
    books: 'M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 2.5 15.5-3.5 1z',
    book: 'M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zm0 0v14.5',
    read: 'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    x: 'M6 6l12 12M18 6 6 18',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
    text: 'M4 7V5h16v2M12 5v14M9 19h6',
    share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
    upload: 'M12 20V8m0 0-5 5m5-5 5 5M4 4h16',
    restore: 'M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4',
    refresh: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4',
    chev: 'M9 6l6 6-6 6',
    down: 'M6 9l6 6 6-6',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    seed: 'M12 21v-8m0 0c0-4 3-7 8-7 0 4-3 7-8 7zm0 0c0-3-2.5-6-7-6 0 3.5 2.5 6 7 6',
    users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6',
    flag: 'M5 21V4h12l-2 4 2 4H5',
    speak: 'M4 5h16v10H9l-5 4z',
    leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15m-1-1 8-8',
    hand: 'M7 11V5a1.5 1.5 0 0 1 3 0v5m0-6a1.5 1.5 0 0 1 3 0v6m0-5a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-12.5 4.3L4 13.5a1.5 1.5 0 0 1 2.3-2z',
    coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9.5c0-1.4 1.3-2 3-2s3 .7 3 2-1.3 1.8-3 2.3-3 1-3 2.4 1.3 2.3 3 2.3 3-.8 3-2M12 6v1.5m0 9V18',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    quran: 'M4 5c3-1 6-.5 8 1 2-1.5 5-2 8-1v14c-3-1-6-.5-8 1-2-1.5-5-2-8-1zM12 6v14',
    glossary: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8h6',
    zoomin: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4M8 11h6M11 8v6',
    zoomout: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4M8 11h6',
    hash: 'M9 4 7 20M17 4l-2 16M4 9h16M3 15h16',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
    cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z',
    arrowd: 'M12 5v14m0 0-4-4m4 4 4-4'
  };
  const ic = (n, sw) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || 1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n] || P.info}"/></svg>`;
  const OCT = '<svg viewBox="0 0 34 34"><path d="M11 2h12l9 9v12l-9 9H11l-9-9V11z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

  /* ---------------- ডেটা সংরক্ষণ ---------------- */
  const DEF = { ar: 1, chz: 1, hideBn: false, onboarded: false, role: null, level: 'edu', name: '', dark: false, fs: 1, read: {}, partRead: {}, bm: {}, notes: {}, last: {}, dl: {}, ayat: {}, ampara: {}, recent: [], readerNight: false, catVer: 0 };
  let S;
  try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem('ip_state') || '{}')); } catch (e) { S = Object.assign({}, DEF); }
  let saveT = 0;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('ip_state', JSON.stringify(S)); } catch (e) {} }, 120); };
  const saveNow = () => { try { localStorage.setItem('ip_state', JSON.stringify(S)); } catch (e) {} };

  /* ---------------- বইয়ের মডেল ---------------- */
  let CAT = null; let UPC = { books: [] };
  let B = {}; let SEC = {}; let ORDER = [];
  const secOf = (e) => {
    if (e.folder_section && C.sections.some((s) => s.key === e.folder_section)) return e.folder_section;
    const s = C.sections.find((x) => x.name === e.section);
    return s ? s.key : null;
  };
  const assetOf = (url) => { try { return decodeURIComponent(String(url).split('?')[0].split('/').pop()); } catch (e) { return null; } };
  const ORD = { '১': 1, '২': 2, '৩': 3, '৪': 4, '৫': 5, '৬': 6, '৭': 7, '৮': 8, '৯': 9 };
  const ordinals = (t) => {
    const out = new Set(); String(t || '').replace(/([০-৯]+|\d+)\s*(?:ম|য়|য়|র্থ|ষ্ঠ|তম|ম্)/g, (m, d) => { out.add(Number(String(d).replace(/[০-৯]/g, (x) => '০১২৩৪৫৬৭৮৯'.indexOf(x)))); });
    return out;
  };

  // কিছু এন্ট্রিতে লেখকের ঘরে পরের বইয়ের নামও চলে এসেছে — শুধু আসল লেখকের নাম রাখি
  // সাইটের কিছু তালিকায় কয়েকটা বই এক লাইনে ছিল, তাই সেগুলার লেখকের নাম ভুল এসেছে।
  // ভুল নাম দেখানোর চেয়ে ফাঁকা রাখা ভালো।
  function cleanAuthor(a) {
    a = String(a || '').trim()
      .replace(/,\s*(পর্যায়ক্রমে|শুরু থেকে|ধারাবাহিক).*$/, '')
      .replace(/\s+অথবা\s.*$/, '')
      .replace(/\s*[০-৯\d]+\s*(?:ম|য়|য়|র্থ|ষ্ঠ|তম)\s.*খ[ণন]্?ড.*$/, '')
      .replace(/\s*\(বাংলাদেশ ইসলামিক সেন্টার[^)]*\)/g, '');
    if (/।\s*\S/.test(a)) return ''; // কয়েকটা বই এক লাইনে ছিল — ভুল নাম দেখানোর চেয়ে ফাঁকা ভালো
    return a.replace(/[।,\s]+$/, '');
  }
  const cleanTitle = (t) => String(t || '').replace(/\s*\(বাংলাদেশ ইসলামিক সেন্টার[^)]*\)/g, '').replace(/-\s+\S.*$/, '').replace(/[।,:\s]+$/, '').trim();
  // সাইটের তালিকায় যেসব বইয়ের নাম/লেখক এলোমেলো ছিল, সেগুলার সঠিক নাম
  const FIX = {
    'bji-1778': ['তাফহীমুল কুরআন', 'সাইয়েদ আবুল আ’লা মওদূদী (রাহি.)'],
    'bji-1866': ['রিয়াদুস সালেহীন', 'ইমাম নববী (রাহি.)'],
    'bji-852': ['সিরাতে ইবনে হিশাম', 'ইবনে হিশাম (রাহি.)'],
    'bji-1700': ['আসহাবে রাসূলের জীবন কথা', 'ড. মুহাম্মাদ আবদুল মা’বুদ'],
    'bji-1836': ['রাহে আমল', 'মাওলানা জলীল আহসান নদভী (রাহি.)'],
    'bji-656': [null, 'ইমাম বুখারী (রাহি.)'],
    'bji-661': [null, 'ইমাম মুসলিম (রাহি.)'],
    'bji-3016': [null, 'ইমাম তিরমিযী (রাহি.)'],
    'bji-3020': [null, 'ইমাম আবু দাউদ (রাহি.)'],
    'bji-4737': [null, 'ইমাম নাসাঈ (রাহি.)'],
    'bji-4749': [null, 'ইমাম ইবনে মাজাহ (রাহি.)'],
    'bji-626': [null, 'হাফেজ ইবনে কাসীর (রাহি.)'],
    'bji-641': [null, 'সাইয়েদ কুতুব শহীদ (রাহি.)'],
    'bji-2430': [null, 'মুফতি মুহাম্মদ শফী (রাহি.)'],
    'bji-4517': [null, 'ইমাম খতীব তাবরিযী (রাহি.)'],
    'bji-6686': [null, 'ইমাম হাসান আল বান্না (রাহি.)']
  };
  function buildModel() {
    B = {}; SEC = {}; ORDER = [];
    C.sections.forEach((s) => { SEC[s.key] = []; });
    (CAT && CAT.books || []).forEach((e) => {
      const parts = (e.parts || []);
      if (/মুখস্থ/.test(e.title || '') && !parts.some((p) => p.url)) return; // নির্দেশনার লাইন, বই না
      const key = secOf(e); if (!key) return;
      const id = e.id || ('x-' + key + '-' + e.no);
      let b = B[id];
      const mk = () => parts.map((p, i) => ({ idx: i, asset: p.url ? assetOf(p.url) : null, url: p.url || null, size: Number(p.size) || 0, label: p.label || '' }));
      if (!b) {
        b = B[id] = { id, title: e.title || '', author: cleanAuthor(e.author), cover: e.cover || null, coverOk: e.cover_ok !== false && !!e.cover, parts: mk(), entries: [] };
        ORDER.push(id);
      } else if (!b.parts.some((p) => p.url) && parts.some((p) => p.url)) { b.parts = mk(); }
      if (!b.author) b.author = cleanAuthor(e.author);
      // "বইয়ের নাম- লেখক" এভাবে লেখা থাকলে সেটাই আসল লেখক (পাশের ঘরে আগের বইয়ের লেখক চলে আসে)
      const ta = String(e.title || '').match(/-\s+([^-]{3,60})$/);
      if (ta) { const au = cleanAuthor(ta[1]); if (au && !/খ[ণন]্?ড|পারা|সূরা/.test(au)) b.author = au; }
      b.entries.push({ sec: key, no: Number(e.no) || 0, group: e.group || '', title: e.title || '' });
      SEC[key].push({ id, no: Number(e.no) || 0, group: e.group || '' });
    });
    (UPC.books || []).forEach((u) => {
      if (B[u.id] || !SEC[u.sec]) return;
      B[u.id] = { id: u.id, title: u.title, author: u.author || '', cover: null, coverOk: false, parts: [], entries: [{ sec: u.sec, no: u.no, group: 'শীঘ্রই আসছে', title: u.title }] };
      ORDER.push(u.id);
      SEC[u.sec].push({ id: u.id, no: u.no, group: 'শীঘ্রই আসছে' });
    });
    Object.values(B).forEach((b) => {
      // সবচেয়ে ছোট ও পরিষ্কার নামটা দেখাই, সিলেবাসের পুরো লেখা বইয়ের পেজে আলাদা থাকে
      const ts = b.entries.map((en) => cleanTitle(en.title)).filter((t) => t.length > 2);
      if (ts.length) b.title = ts.reduce((x, y) => (y.length < x.length ? y : x));
      const fx = FIX[b.id]; if (fx) { if (fx[0]) b.title = fx[0]; if (fx[1]) b.author = fx[1]; }
      b.available = b.parts.some((p) => p.url);
      b.upcoming = !b.available;
      b.parts.forEach((p, i) => { if (!p.label) p.label = b.parts.length > 1 ? bn(i + 1) + ' নং খণ্ড' : ''; });
      // সিলেবাসে কোন খণ্ড পড়তে বলা হয়েছে
      if (b.parts.length > 1) {
        b.entries.forEach((en) => {
          if (!/খণ্ড|খন্ড/.test(en.title)) return;
          const want = ordinals(en.title); if (!want.size) return;
          b.parts.forEach((p) => { const have = ordinals(p.label); have.forEach((n) => { if (want.has(n)) (p.syl = p.syl || new Set()).add(en.sec); }); });
        });
      }
    });
    Object.keys(SEC).forEach((k) => SEC[k].sort((a, b2) => (a.group === 'শীঘ্রই আসছে') - (b2.group === 'শীঘ্রই আসছে') || a.no - b2.no));
  }

  async function loadData() {
    let bundled = null;
    try { bundled = await (await fetch('data/catalog.json')).json(); } catch (e) {}
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('ip_catalog') || 'null'); } catch (e) {}
    CAT = (saved && (!bundled || (saved.version || 0) > (bundled.version || 0))) ? saved : (bundled || saved || { books: [] });
    try { UPC = await (await fetch('data/upcoming.json')).json(); } catch (e) {}
    buildModel();
  }

  function validCatalog(c) {
    return c && Array.isArray(c.books) && c.books.length > 50 && c.books.every((b) => b && typeof b.title === 'string' && Array.isArray(b.parts));
  }
  async function refreshCatalog(manual) {
    try {
      const txt = await Bridge.fetchText(C.booksRepo + 'catalog.json');
      const c = JSON.parse(txt);
      if (!validCatalog(c)) throw new Error('bad');
      if ((c.version || 0) > ((CAT && CAT.version) || 0)) {
        const before = Object.values(B).filter((b) => b.available).length;
        localStorage.setItem('ip_catalog', JSON.stringify(c));
        CAT = c; buildModel(); checkStale(); rerender();
        const after = Object.values(B).filter((b) => b.available).length;
        toast(after > before ? `${bn(after - before)}টি নতুন বই যোগ হয়েছে` : 'বইয়ের তালিকা আপডেট হয়েছে');
      } else if (manual) toast('তালিকা আগে থেকেই আপডেট আছে');
    } catch (e) { if (manual) toast('নেট সংযোগ পাওয়া যায়নি'); }
  }

  /* ---------------- ডাউনলোডের হিসাব ---------------- */
  let FILES = {};       // asset -> ফোনে থাকা সাইজ
  const DL = {};        // asset -> {done,total}
  const syncFiles = () => { FILES = Bridge.listFiles(); };
  const partState = (p) => {
    if (!p.asset) return 'none';
    if (DL[p.asset]) return 'loading';
    const have = FILES[p.asset];
    if (have == null) return 'none';
    if (p.size && have !== p.size) return 'stale'; // GitHub-এ ফাইল বদলেছে, আবার নামাতে হবে
    return 'ready';
  };
  function checkStale() {
    // ফোনের ফাইল আর তালিকার সাইজ না মিললে সেটা আর খুলতে দেব না (ভুল বই এড়াতে)
    Object.values(B).forEach((b) => b.parts.forEach((p) => { if (partState(p) === 'stale') { Bridge.deleteFile(p.asset); delete FILES[p.asset]; } }));
  }
  const bookDlCount = (b) => b.parts.filter((p) => partState(p) === 'ready').length;

  const CANCELLING = {}; // থামানো হয়েছে, ফোন এখনো শেষ খবর পাঠায়নি
  const RESTART = {};    // থামানোর পরপরই আবার চাপলে
  function startDownload(b, p) {
    if (!p || !p.url || !p.asset) return;
    if (DL[p.asset]) return;
    const free = Bridge.freeSpace();
    if (p.size && free && free < p.size * 1.1 + 50e6) { toast('ফোনে যথেষ্ট জায়গা নেই'); return; }
    DL[p.asset] = { done: 0, total: p.size || 0 };
    S.dl[p.asset] = { book: b.id, part: p.idx }; save();
    if (CANCELLING[p.asset]) { RESTART[p.asset] = { b, p }; return; }
    Bridge.download(p.asset, p.url, p.size || 0);
  }
  function cancelDownload(p) {
    if (!p || !p.asset || !DL[p.asset]) return;
    delete DL[p.asset]; delete RESTART[p.asset];
    CANCELLING[p.asset] = 1;
    Bridge.cancel(p.asset);
    setTimeout(() => { delete CANCELLING[p.asset]; }, 15000);
  }
  Bridge.on('dl', (d) => {
    if (!d || !d.asset) return;
    const a = d.asset;
    if (d.state === 'progress') { if (CANCELLING[a] || !DL[a]) return; DL[a] = { done: d.done, total: d.total }; updateDl(a); return; }
    const wasCancel = CANCELLING[a]; delete CANCELLING[a];
    if (RESTART[a]) { const r = RESTART[a]; delete RESTART[a]; delete DL[a]; startDownload(r.b, r.p); rerender(); return; }
    delete DL[a];
    if (d.state === 'done') { FILES[a] = Number(d.total) || Bridge.fileSize(a); if (!wasCancel) { const m = S.dl[a]; const b = m && B[m.book]; toast((b ? b.title : 'বই') + ' — ডাউনলোড শেষ'); } }
    else if (d.state === 'error' && !wasCancel) toast('ডাউনলোড হয়নি: ' + (d.error || 'আবার চেষ্টা করুন'));
    rerender();
  });
  const RC = 2 * Math.PI * 15;
  const pctOf = (a) => { const d = DL[a]; return d && d.total ? Math.min(100, Math.floor(d.done * 100 / d.total)) : 0; };
  // গোল ঘোরা ডাউনলোড বৃত্ত, মাঝে ✕ — চাপলে সাথে সাথে থামে
  function dlRing(b, i) {
    const p = b.parts[i]; const pc = pctOf(p.asset);
    return `<svg class="ringsvg ${pc ? '' : 'spin'}" viewBox="0 0 36 36" aria-hidden="true"><circle class="trk" cx="18" cy="18" r="15"/><circle class="arc" data-dlarc="${esc(p.asset)}" cx="18" cy="18" r="15" stroke-dasharray="${RC.toFixed(2)}" stroke-dashoffset="${(RC * (1 - (pc ? pc / 100 : 0.25))).toFixed(2)}"/></svg><span class="x">${ic('x', 2.8)}</span>`;
  }
  const dlText = (a) => { const d = DL[a]; if (!d) return ''; const pc = pctOf(a); return d.total ? `${bn(pc)}% · ${mb(d.done)} / ${mb(d.total)}` : 'শুরু হচ্ছে…'; };
  let dlT = {};
  function updateDl(asset) {
    const pc = pctOf(asset);
    $$(`[data-dlarc="${CSS.escape(asset)}"]`).forEach((c) => { c.setAttribute('stroke-dashoffset', (RC * (1 - (pc ? pc / 100 : 0.25))).toFixed(2)); const sv = c.closest('svg'); if (sv) sv.classList.toggle('spin', !pc); });
    $$(`[data-dltxt="${CSS.escape(asset)}"]`).forEach((t) => { t.textContent = dlText(asset); });
    if (cur().name === 'downloads' && !$(`[data-dltxt="${CSS.escape(asset)}"]`) && !dlT.all) dlT.all = setTimeout(() => { dlT.all = 0; if (cur().name === 'downloads') rerender(); }, 400);
  }

  /* ---------------- নেভিগেশন ---------------- */
  const stack = [];
  let tab = 'home';
  const cur = () => stack[stack.length - 1] || { name: tab, params: {} };
  const ROOTS = ['home', 'downloads', 'bookmarks', 'readlist', 'notes'];
  function go(name, params) { saveScroll(); stack.push({ name, params: params || {} }); render(false); }
  // খোলা/বন্ধ হওয়ার মসৃণ অ্যানিমেশন; খোলা অবস্থায় উচ্চতা আটকে রাখি না (লেখা বড় করলেও কাটবে না)
  function slide(b, open) {
    if (open) {
      b.style.maxHeight = b.scrollHeight + 'px';
      const done = () => { b.removeEventListener('transitionend', done); if (b.style.maxHeight !== '0px') b.style.maxHeight = 'none'; };
      b.addEventListener('transitionend', done); setTimeout(done, 400);
    } else {
      b.style.maxHeight = b.scrollHeight + 'px'; void b.offsetHeight;
      requestAnimationFrame(() => { b.style.maxHeight = '0px'; });
    }
  }
  function toggleTf(v, open) {
    const b = $('.tf-b', v); const t = $('.tf-tog span', v); if (!b) return;
    v.classList.toggle('tf-open', open);
    slide(b, open);
    if (t) t.textContent = open ? 'ব্যাখ্যা লুকান' : 'ব্যাখ্যা দেখুন';
  }
  function back() {
    if (closeSheet()) return true;
    const ot = $$('.screen:not(.gone) .verse.tf-open'); if (ot.length) { ot.forEach((v) => toggleTf(v, false)); return true; }
    if (stack.length) { const s = stack.pop(); if (s.cleanup) s.cleanup(); render(true); return true; }
    if (tab !== 'home') { tab = 'home'; render(true); return true; }
    return false;
  }
  window.__back = () => (back() ? 'handled' : 'exit');
  function setTab(t) { if (stack.length) { stack.forEach((s) => s.cleanup && s.cleanup()); stack.length = 0; } if (t === tab && !stack.length) { const sc = $('.screen .scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); } tab = t; render('tab'); }
  const scrolls = {};
  const keyOf = (s) => s.name + ':' + JSON.stringify(s.params || {});
  function saveScroll() { const sc = $('.screen .scroll'); if (sc) scrolls[keyOf(cur())] = sc.scrollTop; }

  /* ---------------- টোস্ট ও শিট ---------------- */
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }
  Bridge.on('toast', (m) => toast(m && m.m ? m.m : m));
  function openSheet(html, mount) {
    $$('.sheet-bg').forEach((x) => x.remove());
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
    bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
    $('#app').appendChild(bg);
    if (mount) mount(bg);
  }
  function closeSheet(instant) {
    const s = $('.sheet-bg:not(.closing)'); if (!s) return false;
    if (instant) { s.remove(); return true; }
    s.classList.add('closing'); setTimeout(() => s.remove(), 220); return true;
  }

  /* ---------------- ছোট অংশ ---------------- */
  const PAL = [['#1E7A45', '#14532F'], ['#2F5D8C', '#1E3F61'], ['#8A4B2A', '#5E3119'], ['#5B3A82', '#3D2659'], ['#1F6F78', '#134A50'], ['#9A6A12', '#6B490A'], ['#7A2E3B', '#521E27']];
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  function genCover(b) {
    const [c1, c2] = PAL[hash(b.id) % PAL.length];
    return `<div class="gen" style="background:linear-gradient(160deg,${c1},${c2})"><b>${esc(b.title)}</b><small>${esc(b.author.replace(/\(.*?\)/g, ''))}</small></div>`;
  }
  function coverHtml(b, small) {
    const dl = !small && bookDlCount(b) > 0 ? `<span class="badge dl">${ic('check', 3)}</span>` : '';
    const badges = small ? '' : (b.upcoming ? '<span class="badge up">শীঘ্রই আসছে</span>' : (b.parts.length > 1 && !small ? `<span class="badge">${bn(b.parts.length)} খণ্ড</span>` : '')) + dl;
    if (!b.coverOk) return `<div class="cover">${genCover(b)}${badges}</div>`;
    return `<div class="cover"><img loading="lazy" decoding="async" alt="" src="covers/${esc(b.id)}.jpg" data-id="${esc(b.id)}" data-alt="${esc(b.cover || '')}" onerror="coverErr(this)">${genCover(b).replace('class="gen"', 'class="gen" hidden')}${badges}</div>`;
  }
  window.coverErr = function (img) {
    const alt = img.dataset.alt;
    if (alt && !img.dataset.tried) { img.dataset.tried = '1'; img.src = alt; return; }
    const g = img.nextElementSibling; if (g) g.hidden = false; const id = img.dataset.id; if (id && B[id]) B[id].coverOk = false; img.remove();
  };
  $('#app') && document.head.insertAdjacentHTML('beforeend', '<style>.gen[hidden]{display:none!important}</style>');

  function bookRow(b, opt) {
    opt = opt || {};
    const n = b.parts.length; const dln = bookDlCount(b);
    const meta = [];
    if (b.upcoming) meta.push('<span class="tag gold">শীঘ্রই আসছে</span>');
    else {
      if (n > 1) meta.push(`<span>${bn(n)} খণ্ড</span>`);
      const sz = b.parts.reduce((a, p) => a + (p.size || 0), 0); if (sz) meta.push(`<span>${mb(sz)}</span>`);
      if (dln) meta.push(`<span class="tag">${ic('check', 3).replace('<svg', '<svg style="width:11px;height:11px;vertical-align:-1px"')} ${dln === n ? 'ফোনে আছে' : bn(dln) + '/' + bn(n) + ' খণ্ড ফোনে'}</span>`);
    }
    const num = opt.no != null ? `<span class="num">${bn(opt.no)}</span>` : '';
    const tick = opt.tick && !b.upcoming ? `<span class="tick ${S.read[b.id] ? 'on' : ''}" data-act="tick" data-id="${esc(b.id)}" role="checkbox" aria-checked="${!!S.read[b.id]}" aria-label="পড়া শেষ">${ic('check', 3)}</span>` : '';
    return `<div class="row" data-act="book" data-id="${esc(b.id)}" role="button">${num}<div class="cv">${coverHtml(b, true)}</div><div class="info"><div class="tt">${esc(b.title)}</div><div class="au">${esc(b.author)}</div>${meta.length ? `<div class="meta">${meta.join('')}</div>` : ''}</div>${tick}</div>`;
  }
  const bookCard = (b) => `<button class="bookcard" data-act="book" data-id="${esc(b.id)}">${coverHtml(b)}<div class="tt">${esc(b.title)}</div><div class="au">${esc(b.author)}</div></button>`;
  const bar = (title, right) => `<div class="bar"><button class="icon-btn" data-act="back" aria-label="ফিরে যান">${ic('back', 2.2)}</button><h1>${esc(title)}</h1>${right || ''}</div>`;
  const empty = (icon, t, d) => `<div class="empty"><div class="ic">${ic(icon)}</div><b>${t}</b><p>${d}</p></div>`;
  const roleName = () => { const r = C.roles.find((x) => x.key === S.role); return r ? r.name : 'পাঠক'; };
  function roleSection() {
    if (S.role === 'rukon') return S.level === 'gen' ? '3-rukon-general' : '2-rukon-educated';
    return '1-kormi-syllabus';
  }
  function secProgress(key) {
    const list = (SEC[key] || []).filter((e) => B[e.id] && B[e.id].available);
    const ids = [...new Set(list.map((e) => e.id))];
    const done = ids.filter((id) => S.read[id]).length;
    return { done, total: ids.length };
  }
  function ring(pct, color) {
    const r = 25, c = 2 * Math.PI * r;
    return `<div class="ring"><svg viewBox="0 0 58 58"><circle cx="29" cy="29" r="${r}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="6"/><circle cx="29" cy="29" r="${r}" fill="none" stroke="${color || '#fff'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg><b>${bn(Math.round(pct * 100))}%</b></div>`;
  }
  // হিজরি তারিখ: ফোন থেকে শুধু সংখ্যা নিই, মাসের নাম নিজেরা বসাই (কিছু ফোন ভুল নাম দেখায়)
  const HM = ['মুহাররম', 'সফর', 'রবিউল আউয়াল', 'রবিউস সানি', 'জমাদিউল আউয়াল', 'জমাদিউস সানি', 'রজব', 'শাবান', 'রমজান', 'শাওয়াল', 'জিলকদ', 'জিলহজ'];
  function hijri(d) {
    try {
      const x = d;
      let parts = null;
      for (const loc of ['en-US-u-ca-islamic-umalqura', 'en-US-u-ca-islamic', 'en-u-ca-islamic']) {
        try {
          const f = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'numeric', year: 'numeric' });
          if (!/islamic/.test(f.resolvedOptions().calendar || '')) continue;
          parts = {}; f.formatToParts(x).forEach((p) => { parts[p.type] = p.value; });
          break;
        } catch (e) { parts = null; }
      }
      if (!parts) return '';
      const day = parseInt(String(parts.day).replace(/\D/g, ''), 10), mon = parseInt(String(parts.month).replace(/\D/g, ''), 10), yr = parseInt(String(parts.year).replace(/\D/g, ''), 10);
      if (!(day >= 1 && day <= 30 && mon >= 1 && mon <= 12 && yr > 1400 && yr < 1600)) return '';
      return `${bn(day)} ${HM[mon - 1]}, ${bn(yr)} হিজরি`;
    } catch (e) { return ''; }
  }
  const dates = () => {
    const d = new Date();
    let g = '', h = '', w = '';
    try { g = new Intl.DateTimeFormat('bn-BD', { day: 'numeric', month: 'long' }).format(d); } catch (e) { g = bn(d.getDate()); }
    try { w = new Intl.DateTimeFormat('bn-BD', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) {}
    h = hijri(d);
    return { g, h, w };
  };

  /* ---------------- পেজগুলা ---------------- */
  const SCREENS = {};

  SCREENS.onboard = () => {
    const step = cur().params.step || 1;
    if (step === 1) {
      return `<div class="ob"><img class="logo" src="img/logo.png" alt="">
        <div class="salam">আসসালামু আলাইকুম</div>
        <h1>ইসলামী পাঠাগারে স্বাগতম</h1>
        <p class="lead">কর্মী, রুকন আর বাৎসরিক সিলেবাসের সব বই এখন এক জায়গায়।</p>
        <div class="books-art"><div style="background:linear-gradient(160deg,#1E7A45,#14532F)"></div><div style="background:linear-gradient(160deg,#9A6A12,#6B490A);transform:translateY(-10px)"></div><div style="background:linear-gradient(160deg,#2F5D8C,#1E3F61)"></div></div>
        <div class="spacer"></div>
        <button class="btn primary block" data-act="ob-next">শুরু করুন</button></div>`;
    }
    return `<div class="ob"><h1 style="text-align:left;margin-top:16px">আপনি কে?</h1>
      <p class="lead" style="text-align:left;margin-bottom:6px">আপনার পরিচয় অনুযায়ী সিলেবাস আর বই আগে দেখানো হবে। পরে প্রোফাইল থেকে বদলাতে পারবেন।</p>
      <div class="roles">${C.roles.map((r) => `<button class="role ${S.role === r.key ? 'on' : ''}" data-act="pick-role" data-id="${r.key}"><div class="ic">${ic(r.icon)}</div><b>${r.name}</b><span>${r.desc}</span></button>`).join('')}</div>
      <div class="spacer"></div>
      <button class="btn primary block" data-act="ob-done" ${S.role ? '' : 'disabled'}>এগিয়ে যান</button></div>`;
  };

  SCREENS.home = () => {
    const d = dates();
    const key = (C.keyBooks.map((id) => B[id]).filter(Boolean));
    const slides = [
      { t: 'আয়াত মুখস্থ', d: 'বিষয়ভিত্তিক গুরুত্বপূর্ণ আয়াত', c: 'linear-gradient(135deg,#1E7A45,#0F4D33)', i: 'quran', a: 'ayat' },
      { t: 'আমপারার ২৫ সূরা', d: 'অর্থসহ শুদ্ধভাবে মুখস্থ', c: 'linear-gradient(135deg,#9A6A12,#6B490A)', i: 'book', a: 'ampara' },
      { t: 'শব্দকোষ', d: 'সংগঠনের পরিভাষা সহজ ভাষায়', c: 'linear-gradient(135deg,#2F5D8C,#1E3F61)', i: 'glossary', a: 'glossary' }
    ];
    const tiles = [
      { t: 'জামায়াতকে জানুন', i: 'info', bg: '#E3F3E8', fg: '#1E7A45', a: 'about' },
      { t: 'সিলেবাস', i: 'list', bg: '#E8F0FD', fg: '#2F6FD6', a: 'syllabus' },
      { t: 'বিষয়ভিত্তিক', i: 'tag', bg: '#FBF1DC', fg: '#B7791F', a: 'topics' },
      { t: 'উচ্চতর অধ্যয়ন', i: 'cap', bg: '#EFEAF7', fg: '#5B3A82', a: 'higher' },
      { t: 'আন্দোলনকে বুঝতে', i: 'star', bg: '#FCEBEB', fg: '#C24444', a: 'keybooks' },
      { t: 'সব বই', i: 'books', bg: '#E1F5EE', fg: '#0F6E56', a: 'allbooks' }
    ];
    const last = S.recent[0] && B[S.recent[0].id];
    const prog = secProgress(roleSection());
    return `<div class="home-top"><button class="avatar" data-act="profile" aria-label="প্রোফাইল">${ic('user')}</button>
        <button class="chip role" data-act="profile">${esc(roleName())}</button><span class="spacer"></span>
        <span class="chip">${ic('cal')}${esc(d.g)}</span></div>
      <div class="scroll">
        <div class="card hijri"><b>${esc(d.h || d.w)}</b><span>${esc(d.h ? d.w : '')}</span></div>
        <div class="slider" id="slider">${slides.map((s) => `<button class="slide" style="background:${s.c}" data-act="${s.a}"><div class="art">${ic(s.i, 1.7)}</div><div><div class="t">${s.t}</div><div class="d">${s.d}</div></div><svg class="pat" viewBox="0 0 100 100"><path d="M50 5 61 39 95 50 61 61 50 95 39 61 5 50 39 39z" fill="#fff"/></svg></button>`).join('')}</div>
        <div class="dots" id="dots">${slides.map((s, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
        ${last ? `<div class="sec-title"><h2>পড়া চালিয়ে যান</h2></div>${bookRow(last)}` : ''}
        <div class="sec-title"><h2>পাঠ্যসূচি</h2><button class="icon-btn" style="background:var(--green);color:#fff;width:38px;height:38px" data-act="allbooks" aria-label="বই খুঁজুন">${ic('search', 2.2)}</button></div>
        <div class="grid3">${tiles.map((t) => `<button class="tile" data-act="${t.a}"><span class="ic" style="background:${t.bg};color:${t.fg}">${ic(t.i)}</span>${t.t}</button>`).join('')}</div>
        ${prog.total ? `<button class="card" style="display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;text-align:left" data-act="syllabus"><div style="flex:1"><div style="font-weight:600">${esc(C.sections.find((s) => s.key === roleSection()).name)}</div><div class="bar-prog" style="margin-top:8px"><i style="width:${prog.done * 100 / prog.total}%"></i></div><div class="muted" style="font-size:.78em;margin-top:5px">${bn(prog.total)}টির মধ্যে ${bn(prog.done)}টি বই পড়া শেষ</div></div><span style="color:var(--ink3);width:20px">${ic('chev')}</span></button>` : ''}
        <div class="sec-title"><h2>ইসলামী আন্দোলনকে বুঝতে<span class="sub">প্রথমে এই ১০টি বই পড়ুন</span></h2><button class="link" data-act="keybooks">আরো দেখুন</button></div>
        <div class="grid2">${key.slice(0, 4).map(bookCard).join('')}</div>
        <button class="btn soft block mt" data-act="keybooks">বাকি ৬টি বই দেখুন</button>
      </div>`;
  };
  SCREENS.home.mount = (el) => {
    const sl = $('#slider', el), dots = $$('#dots i', el);
    if (sl) sl.addEventListener('scroll', () => { const i = Math.round(sl.scrollLeft / (sl.firstElementChild.offsetWidth + 10)); dots.forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
  };

  function secTabs() {
    const p = cur().params; const sk = p.sec || roleSection();
    const s = C.sections.find((x) => x.key === sk) || C.sections[0];
    return s;
  }
  SCREENS.syllabus = () => {
    const s = secTabs();
    const tabs = [['kormi', 'কর্মী', '1-kormi-syllabus'], ['rukon', 'রুকন', S.level === 'gen' ? '3-rukon-general' : '2-rukon-educated'], ['yearly', 'বাৎসরিক', S.level === 'gen' ? '5-yearly-general' : '4-yearly-educated']];
    const pr = secProgress(s.key);
    return bar('সিলেবাস') + `<div class="scroll">
      <div class="tabs">${tabs.map(([k, n, key]) => `<button class="${s.tab === k ? 'on' : ''}" data-act="sec" data-id="${key}">${n}</button>`).join('')}</div>
      ${s.level ? `<div class="seg"><button class="${s.level === 'edu' ? 'on' : ''}" data-act="level" data-id="edu">শিক্ষিত</button><button class="${s.level === 'gen' ? 'on' : ''}" data-act="level" data-id="gen">স্বল্প শিক্ষিত</button></div>` : ''}
      <div class="prog">${ring(pr.total ? pr.done / pr.total : 0)}<div><div class="t">${esc(s.name)}</div><div class="d">${bn(pr.total)}টি বইয়ের মধ্যে ${bn(pr.done)}টি পড়া শেষ। পড়া হলে পাশের গোল ঘরে টিক দিন।</div></div></div>
      ${secList(s.key)}</div>`;
  };
  function secList(key, filter) {
    let last = null; let out = '';
    (SEC[key] || []).forEach((e) => {
      const b = B[e.id]; if (!b) return;
      if (filter && !filter(b, e)) return;
      if (e.group !== last) { out += `<div class="group-h">${esc(e.group || 'অন্যান্য')}</div>`; last = e.group; }
      out += bookRow(b, { no: e.no || '', tick: true });
    });
    return out || empty('search', 'কিছু পাওয়া যায়নি', 'অন্য কিছু লিখে খুঁজে দেখুন।');
  }
  SCREENS.higher = () => {
    const q = cur().params.q || '';
    const groups = [...new Set((SEC['6-higher-study'] || []).map((e) => e.group))];
    const g = cur().params.g || '';
    const pr = secProgress('6-higher-study');
    return bar('উচ্চতর অধ্যয়ন') + `<div class="scroll">
      <div class="prog" style="background:#5B3A82">${ring(pr.total ? pr.done / pr.total : 0)}<div><div class="t">উচ্চতর অধ্যয়ন</div><div class="d">${bn(pr.total)}টি বইয়ের মধ্যে ${bn(pr.done)}টি পড়া শেষ</div></div></div>
      <div class="search">${ic('search')}<input id="hq" placeholder="বই বা লেখকের নাম লিখুন" value="${esc(q)}"></div>
      <div class="seg" style="flex-wrap:nowrap;overflow-x:auto;margin-right:-14px"><button class="${g ? '' : 'on'}" data-act="hg" data-id="">সব</button>${groups.map((x) => `<button class="${g === x ? 'on' : ''}" data-act="hg" data-id="${esc(x)}" style="white-space:nowrap">${esc(x)}</button>`).join('')}</div>
      <div id="hl">${secList('6-higher-study', (b, e) => (!g || e.group === g) && match(b, q))}</div></div>`;
  };
  SCREENS.higher.mount = (el) => { bindSearch(el, '#hq', (q) => { cur().params.q = q; $('#hl', el).innerHTML = secList('6-higher-study', (b, e) => (!cur().params.g || e.group === cur().params.g) && match(b, q)); }); };
  const norm = (s) => String(s || '').toLowerCase().replace(/[\s\-–—:,.()'’]/g, '').replace(/ী/g, 'ি').replace(/ূ/g, 'ু').replace(/য়/g, 'য়').replace(/[ঁ]/g, '').replace(/[যজ]/g, 'জ');
  const match = (b, q) => !q || norm(b.title + ' ' + b.author).includes(norm(q));
  function bindSearch(el, sel, fn) { const i = $(sel, el); if (!i) return; let t; i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => fn(i.value.trim()), 150); }); }

  const topicOf = (group) => C.topics.find((t) => t.match.test(group || '')) || C.topics[C.topics.length - 1];
  SCREENS.topics = () => {
    const count = {};
    Object.values(B).forEach((b) => { const ks = new Set(b.entries.map((e) => topicOf(e.group).key)); ks.forEach((k) => { count[k] = (count[k] || 0) + 1; }); });
    const colors = ['#1E7A45', '#2F6FD6', '#B7791F', '#5B3A82', '#C24444', '#0F6E56', '#8A4B2A', '#1F6F78', '#7A2E3B', '#2F5D8C', '#5F6B65'];
    return bar('বিষয়ভিত্তিক') + `<div class="scroll"><p class="muted" style="margin:2px 4px 12px;font-size:.88em">বিষয় বেছে নিন, সব সিলেবাস মিলিয়ে সেই বিষয়ের বই দেখাবে।</p>
      <div class="grid3" style="grid-template-columns:1fr 1fr">${C.topics.filter((t) => count[t.key]).map((t, i) => `<button class="tile" style="flex-direction:row;justify-content:flex-start;padding:14px;min-height:0;text-align:left" data-act="topic" data-id="${t.key}"><span class="ic" style="background:${colors[i % colors.length]}22;color:${colors[i % colors.length]};width:38px;height:38px">${ic('tag')}</span><span><b style="display:block;font-size:1.05em">${t.name}</b><span class="muted">${bn(count[t.key])}টি বই</span></span></button>`).join('')}</div></div>`;
  };
  SCREENS.topic = () => {
    const t = C.topics.find((x) => x.key === cur().params.id);
    const list = ORDER.map((id) => B[id]).filter((b) => b.entries.some((e) => topicOf(e.group).key === t.key));
    list.sort((a, b) => a.upcoming - b.upcoming);
    return bar(t.name) + `<div class="scroll"><p class="muted" style="margin:2px 4px 10px;font-size:.86em">${bn(list.length)}টি বই</p>${list.map((b) => bookRow(b, { tick: true })).join('')}</div>`;
  };

  SCREENS.keybooks = () => {
    const list = C.keyBooks.map((id) => B[id]).filter(Boolean);
    const done = list.filter((b) => S.read[b.id]).length;
    return bar('ইসলামী আন্দোলনকে বুঝতে') + `<div class="scroll">
      <div class="prog" style="background:#C24444">${ring(list.length ? done / list.length : 0)}<div><div class="t">প্রথমে এই ১০টি বই পড়ুন</div><div class="d">ইসলামী আন্দোলন ও জামায়াতকে বুঝতে চাইলে এই বইগুলা দিয়ে শুরু করুন।</div></div></div>
      ${list.map((b, i) => bookRow(b, { no: i + 1, tick: true })).join('')}</div>`;
  };

  SCREENS.allbooks = () => {
    const q = cur().params.q || ''; const f = cur().params.f || 'all';
    return bar('সব বই') + `<div class="scroll">
      <div class="search">${ic('search')}<input id="aq" placeholder="বই বা লেখকের নাম লিখুন" value="${esc(q)}" ${cur().params.focus ? 'autofocus' : ''}></div>
      <div class="seg"><button class="${f === 'all' ? 'on' : ''}" data-act="af" data-id="all">সব</button><button class="${f === 'dl' ? 'on' : ''}" data-act="af" data-id="dl">ফোনে আছে</button></div>
      <div id="al">${allList(q, f)}</div></div>`;
  };
  function allList(q, f) {
    const list = ORDER.map((id) => B[id]).filter((b) => !b.upcoming && match(b, q) && (f === 'all' || bookDlCount(b) > 0));
    if (!list.length) return empty('search', 'কিছু পাওয়া যায়নি', 'বানান একটু বদলে আবার খুঁজে দেখুন।');
    const shown = list.slice(0, 400);
    return `<p class="muted" style="margin:0 4px 8px;font-size:.84em">${bn(list.length)}টি বই</p>` + shown.map((b) => bookRow(b, { tick: true })).join('');
  }
  SCREENS.allbooks.mount = (el) => { bindSearch(el, '#aq', (q) => { cur().params.q = q; $('#al', el).innerHTML = allList(q, cur().params.f || 'all'); }); };

  /* ---------- বইয়ের পেজ ---------- */
  function sylNotes(b) {
    const seen = new Set(); const rows = [];
    b.entries.forEach((en) => {
      const t = String(en.title || '').replace(/\s*\(বাংলাদেশ ইসলামিক সেন্টার[^)]*\)/g, '').trim();
      if (!t || t.length <= b.title.length + 4 || seen.has(t)) return; seen.add(t);
      const sc = C.sections.find((x) => x.key === en.sec);
      rows.push(`<div class="syl-row"><span class="tag ${en.sec.startsWith('6') ? 'gray' : ''}">${esc(sc ? sc.short : '')}</span><p>${esc(t)}</p></div>`);
    });
    return rows.length ? `<div class="syl-box"><div class="k">${ic('list')}সিলেবাসে যা পড়তে বলা হয়েছে</div>${rows.join('')}</div>` : '';
  }
  SCREENS.book = () => {
    const b = B[cur().params.id];
    if (!b) return bar('বই') + empty('info', 'বইটা পাওয়া যায়নি', '');
    const secs = b.entries.map((e) => { const s = C.sections.find((x) => x.key === e.sec); return `<span class="tag ${e.sec.startsWith('6') ? 'gray' : ''}">${esc(s ? s.short : '')}${e.no ? ' · ' + bn(e.no) : ''}</span>`; }).join('');
    const bm = S.bm[b.id];
    let body = '';
    if (b.upcoming) {
      body = `<div class="upcoming-box">${ic('clock')}<div><b>বইটা শীঘ্রই আসছে</b><br>এই বইয়ের PDF এখনো পাওয়া যায়নি। পাওয়া গেলেই পরের আপডেটে যোগ হবে, ইনশাআল্লাহ।</div></div>`;
    } else if (b.parts.length === 1) {
      const p = b.parts[0]; const st = partState(p);
      body = `<div class="actions">${st === 'ready' ? `<button class="btn primary" data-act="read" data-id="${esc(b.id)}" data-p="0">${ic('read')}${S.last[p.asset] > 1 ? 'পড়া চালিয়ে যান' : 'পড়ুন'}</button>`
        : st === 'loading' ? `<button class="btn dlcard" data-act="cancel" data-id="${esc(b.id)}" data-p="0" aria-label="ডাউনলোড থামান"><span class="dlr">${dlRing(b, 0)}</span><span class="dlt"><b>ডাউনলোড হচ্ছে</b><small data-dltxt="${esc(p.asset)}">${dlText(p.asset)}</small></span></button>`
        : `<button class="btn primary" data-act="get" data-id="${esc(b.id)}" data-p="0">${ic('download')}ডাউনলোড করুন${p.size ? ' · ' + mb(p.size) : ''}</button>`}
        <button class="btn ghost" style="flex:0 0 52px" data-act="bm" data-id="${esc(b.id)}" aria-label="বুকমার্ক">${ic('bookmark')}</button></div>
        ${st === 'ready' ? `<button class="link" data-act="del" data-id="${esc(b.id)}" data-p="0" style="color:var(--red);font-size:.82em;margin-bottom:10px">${'ফোন থেকে মুছে ফেলুন'}</button>` : ''}`;
    } else {
      const left = b.parts.filter((p) => partState(p) !== 'ready');
      const leftSz = left.reduce((a, p) => a + (p.size || 0), 0);
      body = `<div class="actions">${left.length ? `<button class="btn primary" data-act="getall" data-id="${esc(b.id)}">${ic('download')}সব খণ্ড ডাউনলোড${leftSz ? ' · ' + mb(leftSz) : ''}</button>` : `<button class="btn soft" disabled>${ic('check')}সব খণ্ড ফোনে আছে</button>`}
        <button class="btn ghost" style="flex:0 0 52px" data-act="bm" data-id="${esc(b.id)}" aria-label="বুকমার্ক">${ic('bookmark')}</button></div>
        <div class="group-h">খণ্ডসমূহ</div>
        ${b.parts.map((p, i) => {
          const st = partState(p); const done = S.partRead[p.asset];
          const syl = p.syl ? `<span class="tag" style="margin-left:6px">সিলেবাসে আছে</span>` : '';
          const btn = st === 'ready' ? `<button class="mini read" data-act="read" data-id="${esc(b.id)}" data-p="${i}">${ic('read')}পড়ুন</button>`
            : st === 'loading' ? `<button class="dlr" data-act="cancel" data-id="${esc(b.id)}" data-p="${i}" aria-label="ডাউনলোড থামান">${dlRing(b, i)}</button>`
            : `<button class="mini get" data-act="get" data-id="${esc(b.id)}" data-p="${i}">${ic('download')}${p.size ? mb(p.size) : 'নামান'}</button>`;
          return `<div class="vol"><span class="tick ${done ? 'on' : ''}" data-act="ptick" data-id="${esc(b.id)}" data-p="${i}" role="checkbox" aria-checked="${!!done}" aria-label="খণ্ড পড়া শেষ">${ic('check', 3)}</span>
            <div class="info"><div class="tt">${esc(p.label)}${syl}</div><div class="meta">${st === 'loading' ? `<span data-dltxt="${esc(p.asset)}">${dlText(p.asset)}</span>` : st === 'ready' ? 'ফোনে আছে' + (S.last[p.asset] > 1 ? ` · পাতা ${bn(S.last[p.asset])} পর্যন্ত পড়া` : '') : 'ডাউনলোড করা হয়নি'}${st === 'ready' ? ` · <button class="link" style="color:var(--red);font-size:1em" data-act="del" data-id="${esc(b.id)}" data-p="${i}">মুছুন</button>` : ''}</div></div>${btn}</div>`;
        }).join('')}`;
    }
    const notes = S.notes[b.id] || [];
    const readDone = !!S.read[b.id];
    return bar('', `<button class="icon-btn" data-act="bm" data-id="${esc(b.id)}" aria-label="বুকমার্ক" style="color:${bm ? 'var(--green)' : 'inherit'}">${bm ? ic('bookmark', 2.4).replace('fill="none"', 'fill="currentColor"') : ic('bookmark')}</button>`) + `<div class="scroll">
      <div class="bd-head"><div class="cv">${coverHtml(b)}</div><div style="flex:1;min-width:0"><h2>${esc(b.title)}</h2>${b.author ? `<div class="au">${esc(b.author)}</div>` : ''}<div class="bd-tags">${secs}</div></div></div>
      ${body}
      ${sylNotes(b)}
      ${b.upcoming ? '' : `<button class="row" data-act="tick" data-id="${esc(b.id)}" style="margin-top:6px"><span class="tick ${readDone ? 'on' : ''}">${ic('check', 3)}</span><div class="info"><div class="tt">${readDone ? 'বইটা পড়া শেষ' : 'পড়া শেষ হলে টিক দিন'}</div><div class="au">"পড়েছি" তালিকায় যোগ হবে</div></div></button>`}
      <div class="sec-title"><h2>নোট</h2><button class="link" data-act="addnote" data-id="${esc(b.id)}">+ নোট লিখুন</button></div>
      ${notes.length ? notes.map((n, i) => `<div class="note">${esc(n.t)}<small><span>${esc(new Date(n.ts).toLocaleDateString('bn-BD'))}</span><button class="link" style="color:var(--red)" data-act="delnote" data-id="${esc(b.id)}" data-p="${i}">মুছুন</button></small></div>`).join('') : '<p class="muted" style="font-size:.86em;margin:0 4px">বই পড়ার সময় জরুরি কথা লিখে রাখতে পারেন।</p>'}
    </div>`;
  };

  /* ---------- লাইব্রেরি ট্যাবগুলা ---------- */
  function navBar() {
    const items = [['home', 'হোম', 'home'], ['downloads', 'ডাউনলোড', 'download'], ['bookmarks', 'বুকমার্ক', 'bookmark'], ['readlist', 'পড়েছি', 'checkc'], ['notes', 'নোট', 'note']];
    return `<nav class="nav">${items.map(([k, n, i]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-id="${k}"><span class="i">${ic(i)}</span>${n}</button>`).join('')}</nav>`;
  }
  const tabBar = (t) => `<div class="bar" style="padding-left:18px"><h1>${t}</h1></div>`;
  SCREENS.downloads = () => {
    const active = Object.keys(DL).map((a) => { const m = S.dl[a]; return m && B[m.book] ? { b: B[m.book], p: B[m.book].parts[m.part] } : null; }).filter(Boolean);
    const books = ORDER.map((id) => B[id]).filter((b) => bookDlCount(b) > 0);
    const total = Object.values(FILES).reduce((a, n) => a + n, 0);
    return tabBar('ডাউনলোড') + `<div class="scroll">
      ${active.length ? `<div class="group-h">নামছে</div>${active.map(({ b, p }) => `<div class="vol"><div class="info"><div class="tt">${esc(b.title)}</div><div class="meta">${b.parts.length > 1 ? esc(p.label) + ' · ' : ''}<span data-dltxt="${esc(p.asset)}">${dlText(p.asset)}</span></div></div><button class="dlr" data-act="cancel" data-id="${esc(b.id)}" data-p="${p.idx}" aria-label="ডাউনলোড থামান">${dlRing(b, p.idx)}</button></div>`).join('')}` : ''}
      ${books.length ? `<div class="group-h">ফোনে আছে · ${bn(books.length)}টি বই · ${mb(total)}</div>${books.map((b) => bookRow(b)).join('')}`
        : (active.length ? '' : empty('download', 'এখনো কোনো বই নামানো হয়নি', 'যেকোনো বইয়ের পেজে গিয়ে "ডাউনলোড" চাপুন। একবার নামালে নেট ছাড়াই পড়া যাবে।'))}</div>`;
  };
  SCREENS.bookmarks = () => {
    const list = Object.keys(S.bm).sort((a, b) => S.bm[b] - S.bm[a]).map((id) => B[id]).filter(Boolean);
    return tabBar('বুকমার্ক') + `<div class="scroll">${list.length ? list.map((b) => bookRow(b)).join('') : empty('bookmark', 'কোনো বুকমার্ক নেই', 'পরে পড়তে চান এমন বইয়ের পেজে বুকমার্ক চিহ্ন চাপুন।')}</div>`;
  };
  SCREENS.readlist = () => {
    const list = Object.keys(S.read).filter((id) => B[id]).map((id) => B[id]);
    const secs = C.sections.map((s) => ({ s, p: secProgress(s.key) })).filter((x) => x.p.total);
    return tabBar('পড়েছি') + `<div class="scroll">
      <div class="card" style="margin-bottom:12px">${secs.map(({ s, p }) => `<div style="margin:6px 0 12px"><div style="display:flex;justify-content:space-between;font-size:.88em;margin-bottom:6px"><span>${esc(s.name)}</span><b style="color:var(--green)">${bn(p.done)}/${bn(p.total)}</b></div><div class="bar-prog"><i style="width:${p.done * 100 / p.total}%"></i></div></div>`).join('')}</div>
      ${list.length ? `<div class="group-h">পড়া শেষ · ${bn(list.length)}টি বই</div>` + list.map((b) => bookRow(b, { tick: true })).join('') : empty('checkc', 'এখনো কোনো বইয়ে টিক দেননি', 'বই পড়া শেষ হলে বইয়ের পাশের গোল ঘরে টিক দিন।')}</div>`;
  };
  SCREENS.notes = () => {
    const all = [];
    Object.keys(S.notes).forEach((id) => (S.notes[id] || []).forEach((n) => { if (B[id]) all.push({ b: B[id], n }); }));
    all.sort((a, b) => b.n.ts - a.n.ts);
    return tabBar('নোট') + `<div class="scroll">${all.length ? all.map(({ b, n }) => `<button class="note" style="width:100%;text-align:left;display:block" data-act="book" data-id="${esc(b.id)}"><b style="display:block;font-size:.86em;color:var(--green);margin-bottom:4px">${esc(b.title)}</b>${esc(n.t)}<small><span>${esc(new Date(n.ts).toLocaleDateString('bn-BD'))}</span></small></button>`).join('')
      : empty('note', 'কোনো নোট নেই', 'যেকোনো বইয়ের পেজে গিয়ে "নোট লিখুন" চাপুন।')}</div>`;
  };

  /* ---------- জামায়াতকে জানুন ---------- */
  const expItem = (n, t, b, color) => `<div class="exp"><button class="exp-h" data-act="exp"><span class="num" ${color ? `style="background:${color}22;color:${color}"` : ''}>${bn(n)}</span><span class="tt">${esc(t)}</span><span class="chev">${ic('down')}</span></button><div class="exp-b"><p>${esc(b)}</p></div></div>`;
  let INTRO = null; // সাইট থেকে আনা ১৫ অধ্যায়ের লেখা (APK বানানোর সময় যোগ হয়)
  async function loadIntro() { if (INTRO !== null) return INTRO; try { const r = await fetch('data/intro.json'); INTRO = r.ok ? await r.json() : false; } catch (e) { INTRO = false; } if (INTRO && !(INTRO.chapters && INTRO.chapters.length)) INTRO = false; return INTRO; }
  const CHAPTERS = ['ভূমিকা', 'পরিচিতি', 'ইক্বামাতে দ্বীনের দায়িত্ব', 'জামায়াতবদ্ধ জীবনের গুরুত্ব', 'জামায়াতে ইসলামী কোন ধরনের দল', 'জামায়াতের বুনিয়াদী আকিদা-বিশ্বাস', 'জামায়াতে ইসলামীর সংগঠন', 'জামায়াতের ৩ দফা দাওয়াত', 'জামায়াতের ৪ দফা কর্মসূচি', 'জামায়াতে ইসলামীর কর্মনীতি', 'জামায়াতে ইসলামীর অবদান', 'ইসলামের বিজয়ের জন্য শর্ত', 'আপনি কি ইসলামের বিজয় চান?', 'জামায়াতে শামিল হওয়ার জন্য', 'বাংলাদেশ জামায়াতে ইসলামীকে জানতে হলে পড়ুন'];
  const CH_BOOKS = { 'গঠনতন্ত্র': 'bji-5400', 'সংগঠন পদ্ধতি': 'bji-5405', 'কার্যবিবরণী': 'bji-5333' };
  const PROG_IC = [['speak', '#1E7A45', 'var(--greenBg)'], ['users', '#B7791F', 'var(--goldBg)'], ['heart', '#C24444', 'var(--redBg)'], ['flag', '#2F6FD6', 'var(--blueBg)']];
  SCREENS.about = () => {
    const a = C.about; const rd = S.introRead || {};
    return bar('জামায়াতকে জানুন') + `<div class="scroll">
      <div class="ab-hero"><div class="k">নতুনদের জন্য, ৫ মিনিটে</div><h2>বাংলাদেশ জামায়াতে ইসলামী কী?</h2><p>লক্ষ্য, দাওয়াত, কর্মসূচি আর পরিচিতির ১৫টি ছোট অধ্যায়, সহজ ভাষায়</p>
        <button class="hero-btn" data-act="chapter" data-id="0">পড়া শুরু করুন ${ic('chev', 2.4)}</button>
        <svg class="mosque" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 22c-3 6-10 9-10 16h20c0-7-7-10-10-16z" fill="#F4C84A"/><path d="M28 120V74c0-18 14-32 32-32s32 14 32 32v46z" fill="rgba(255,255,255,.14)"/><path d="M46 120V88a14 14 0 0 1 28 0v32z" fill="rgba(255,255,255,.18)"/><rect x="10" y="64" width="8" height="56" rx="2" fill="rgba(255,255,255,.12)"/><rect x="102" y="64" width="8" height="56" rx="2" fill="rgba(255,255,255,.12)"/></svg></div>
      <div class="ab-goal"><div class="gh"><span class="gi">${ic('target', 2)}</span><div><div class="k">লক্ষ্য</div><b>${esc(a.goal.line)}</b></div></div>
        <div class="gk">${esc(a.goal.intro)}</div>
        ${a.goal.points.map((x) => `<div class="gp"><span class="gd">${ic('check', 3)}</span><span>${esc(x)}</span></div>`).join('')}</div>
      <div class="ab-stats"><button data-act="ab-jump" data-id="ab-dawah"><b style="color:#1E7A45">৩ দফা</b><span>দাওয়াত</span></button><button data-act="ab-jump" data-id="ab-prog"><b style="color:#B7791F">৪ দফা</b><span>কর্মসূচি</span></button><button data-act="ab-jump" data-id="ab-ch"><b style="color:#2F6FD6">১৫</b><span>অধ্যায়</span></button></div>
      <div class="sec-title" id="ab-dawah"><h2>৩ দফা দাওয়াত</h2></div>
      ${a.dawah.map((d, i) => `<div class="exp ab-exp"><button class="exp-h" data-act="exp"><span class="n">${bn(i + 1)}</span><span class="tt">${esc(d.t)}</span><span class="chev">${ic('down')}</span></button><div class="exp-b"><p>${esc(d.b)}</p></div></div>`).join('')}
      <div class="sec-title" id="ab-prog"><h2>৪ দফা কর্মসূচি<span class="sub">যেকোনোটায় চাপ দিলে ব্যাখ্যা খুলবে</span></h2></div>
      <div class="ab-prog">${a.program.map((d, i) => `<button data-act="prog" data-id="${i}"><span class="pi" style="background:${PROG_IC[i][2]};color:${PROG_IC[i][1]}">${ic(PROG_IC[i][0])}</span><span class="pk" style="color:${PROG_IC[i][1]}">কর্মসূচি ${bn(i + 1)}</span><b>${esc(d.t)}</b></button>`).join('')}</div>
      <div class="sec-title" id="ab-ch"><h2>অধ্যায়সমূহ<span class="sub">সংক্ষিপ্ত পরিচিতি · ১৫টি অধ্যায়</span></h2></div>
      <div class="list ab-ch">${CHAPTERS.map((t, i) => `<button class="li" data-act="chapter" data-id="${i}"><span class="cn ${rd[i] ? 'on' : ''}">${rd[i] ? ic('check', 3) : bn(i + 1)}</span><span class="tt">${esc(t)}</span><span class="chev">${ic('chev')}</span></button>`).join('')}</div>
      ${B[a.fullBook] ? `<button class="btn soft block" data-act="book" data-id="${a.fullBook}">${ic('book')}পুরো পরিচিতি বই (PDF)</button>` : ''}
      <p class="muted center" style="font-size:.76em;margin-top:14px">${esc(a.source)}</p></div>`;
  };
  SCREENS.chapter = () => {
    const i = Number(cur().params.id) || 0;
    return bar('অধ্যায় ' + bn(i + 1)) + `<div class="scroll ch-scroll"><div id="chv" data-keep>${loadingBox()}</div></div>`;
  };
  SCREENS.chapter.mount = (el) => {
    textPinch($('.scroll', el), $('#chv', el), 'chz', 0.8, 2);
    const i = Number(cur().params.id) || 0;
    loadIntro().then((d) => {
      const box = $('#chv', el); if (!box) return;
      if (!d || !d.chapters[i] || !(d.chapters[i].b || []).length) {
        box.innerHTML = `<div class="ch"><h2>${esc(CHAPTERS[i])}</h2><div class="upcoming-box">${ic('book')}<div>এই অধ্যায়টা পুরো পরিচিতি বইয়ে আছে।</div></div>${B[C.about.fullBook] ? `<button class="btn primary block mt" data-act="book" data-id="${C.about.fullBook}">${ic('book')}পরিচিতি বই খুলুন</button>` : ''}</div>`;
        return;
      }
      const c = d.chapters[i] || { t: CHAPTERS[i], b: [] };
      let html = ''; let inList = false;
      c.b.forEach((x) => {
        if (x.li != null) {
          if (!inList) { html += '<ul>'; inList = true; }
          const bk = Object.keys(CH_BOOKS).find((k) => x.li.includes(k)); const bid = bk && B[CH_BOOKS[bk]] ? CH_BOOKS[bk] : null;
          html += bid ? `<li><button class="link" data-act="book" data-id="${bid}">${esc(x.li)} ${ic('chev', 2.4).replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-1px"')}</button></li>` : `<li>${esc(x.li)}</li>`;
          return;
        }
        if (inList) { html += '</ul>'; inList = false; }
        if (x.h != null) html += `<h3>${esc(x.h)}</h3>`;
        else if (x.q != null) html += `<blockquote>${esc(x.q)}</blockquote>`;
        else html += `<p>${esc(x.p)}</p>`;
      });
      if (inList) html += '</ul>';
      const n = d.chapters.length;
      box.innerHTML = `<article class="ch"><div class="chk">অধ্যায় ${bn(i + 1)} / ${bn(n)}</div><h2>${esc(c.t)}</h2>${html}</article>
        <div class="ch-nav">${i > 0 ? `<button class="btn ghost" data-act="ch-go" data-id="${i - 1}">${ic('back', 2.2)}আগের</button>` : '<span></span>'}${i < n - 1 ? `<button class="btn primary" data-act="ch-go" data-id="${i + 1}">পরের অধ্যায় ${ic('chev', 2.2)}</button>` : `<button class="btn soft" data-act="back">${ic('check')}শেষ</button>`}</div>
        <p class="muted center" style="font-size:.74em;margin-top:12px">তথ্যসূত্র: bjilibrary.com — সংক্ষিপ্ত পরিচিতি</p>`;
      S.introRead = S.introRead || {}; S.introRead[i] = 1; save();
    });
  };

  /* ---------- আয়াত, আমপারা, শব্দকোষ ---------- */
  /* ---------- কুরআনের লেখা (বান্ডেল + দরকারে নেট থেকে) ---------- */
  let Q = null;
  async function loadQuran() {
    if (Q) return Q;
    try { Q = await (await fetch('data/quran.json')).json(); } catch (e) { Q = { s: {}, a: {}, names: {} }; }
    Q.s = Q.s || {}; Q.a = Q.a || {}; Q.names = Q.names || {};
    return Q;
  }
  const stripBism = (t, sn, n) => {
    if (sn === 1 || sn === 9 || n !== 1) return t;
    const w = t.split(' '); return (w.length > 4 && /^بِ?سْمِ|^بسم/.test(w[0])) ? w.slice(4).join(' ') : t;
  };
  async function surahData(sn) {
    await loadQuran();
    if (Q.s[sn]) return Q.s[sn];
    const ck = 'ip_q_' + sn;
    try { const c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c) { Q.s[sn] = c.v; if (c.name) Q.names[sn] = c.name; return c.v; } } catch (e) {}
    const txt = await Bridge.fetchText(C.quranApi + sn + '/editions/quran-uthmani,bn.bengali');
    const d = JSON.parse(txt).data; const ar = d.find((x) => x.edition.identifier === 'quran-uthmani'); const tr = d.find((x) => x.edition.identifier === 'bn.bengali');
    if (!ar || !tr || ar.ayahs.length !== tr.ayahs.length) throw new Error('bad');
    const v = ar.ayahs.map((x, i) => [stripBism(x.text, sn, x.numberInSurah), tr.ayahs[i].text]);
    Q.s[sn] = v; Q.names[sn] = ar.name;
    try { localStorage.setItem(ck, JSON.stringify({ v, name: ar.name })); } catch (e) {}
    return v;
  }
  async function verses(sn, from, to) {
    await loadQuran();
    const out = []; let miss = false;
    for (let n = from; n <= to; n++) { const k = sn + ':' + n; if (Q.a[k]) out.push([n].concat(Q.a[k])); else miss = true; }
    if (!miss) return out;
    const all = await surahData(sn);
    return all.slice(from - 1, to).map((v, i) => [from + i].concat(v));
  }
  const refLabel = (x) => `${C.surahNames[x[1]] || 'সূরা ' + bn(x[1])} ${bn(x[2])}${x[3] !== x[2] ? '–' + bn(x[3]) : ''}`;
  const verseHtml = (n, ar, tr, tf) => `<div class="verse"><div class="vh"><span class="oct">${OCT}<b>${bn(n)}</b></span></div><p class="ar" dir="rtl" lang="ar">${esc(ar)}<span class="aend"> \u06DD${toAr(n)}</span></p><p class="tr">${esc(tr)}</p>${tf ? `<button class="tf-tog" data-act="tf"><span>ব্যাখ্যা দেখুন</span>${ic('down', 2.2)}</button><div class="tf-b"><div class="tf-in">${String(tf).split(/\n\n+/).map((x) => `<p>${esc(x)}</p>`).join('')}</div></div>` : ''}</div>`;
  const toAr = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  // আয়াতের সংক্ষিপ্ত ব্যাখ্যা (আল-মুখতাসার) — APK-তে রাখা, না থাকলে একবার নেট থেকে এনে রেখে দেয়
  let TF = null;
  const TFX = { 'æ': 'ু', 'Æ': 'ু', '¨': '্য', '©': 'র্' };
  function tfClean(raw) {
    const parts = String(raw).replace(/\r/g, '').split(/\n\s*\n/);
    if (parts.length < 2) return '';
    let paras = parts.slice(1).join('\n').replace(/[æÆ¨©]/g, (c) => TFX[c]).split(/\n+/).map((x) => x.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
    if (paras.filter((x) => /^\[[০-৯0-9]+\]/.test(x)).length === 1) paras = paras.map((x) => x.replace(/^\[[০-৯0-9]+\]\s*/, ''));
    return paras.join('\n\n');
  }
  async function tafsirFor(sn) {
    if (TF === null) { try { const r = await fetch('data/tafsir.json'); TF = r.ok ? await r.json() : {}; } catch (e) { TF = {}; } }
    if (TF[sn]) return TF[sn];
    const ck = 'ip_tfz_' + sn;
    try { const c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c) return (TF[sn] = c); } catch (e) {}
    try {
      const rows = JSON.parse(await Bridge.fetchText('https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/bn-tafsir-abu-bakr-zakaria/' + sn + '.json'));
      const m = {}; rows.forEach((r) => { if (Number(r.surah) === Number(sn) && r.text) { const t = tfClean(r.text); if (t) m[r.ayah] = t; } });
      if (Object.keys(m).length) { TF[sn] = m; try { localStorage.setItem(ck, JSON.stringify(m)); } catch (e) {} return m; }
    } catch (e) {}
    return {};
  }
  const TF_SRC = 'ব্যাখ্যা: তাফসীরে আবু বকর যাকারিয়া (বাদশাহ ফাহাদ কুরআন মুদ্রণ কমপ্লেক্স)';
  const loadingBox = () => `<div class="center" style="padding:40px 0"><div class="spin dark" style="margin:0 auto 12px"></div><span class="muted">লোড হচ্ছে…</span></div>`;
  const qFail = () => `<div class="upcoming-box">${ic('cloud')}<div>লেখাটা লোড করা যায়নি। প্রথমবার দেখার জন্য নেট সংযোগ লাগবে, একবার দেখলে পরে নেট ছাড়াই দেখাবে।</div></div>`;

  SCREENS.ayat = () => {
    const all = []; C.ayat.forEach((t, ti) => t.items.forEach((x, xi) => all.push(ti + '-' + xi)));
    const done = all.filter((k) => S.ayat[k]).length;
    return bar('আয়াত মুখস্থ') + `<div class="scroll">
      <div class="prog">${ring(done / all.length)}<div><div class="t">${bn(done)}টি মুখস্থ হয়েছে</div><div class="d">${bn(all.length)}টি আয়াত/অংশ · ${esc(C.ayatSource)}</div></div></div>
      ${C.ayat.map((t, ti) => {
        const d = t.items.filter((x, xi) => S.ayat[ti + '-' + xi]).length;
        return `<div class="exp"><button class="exp-h" data-act="exp"><span class="oct">${OCT}<b>${ic(t.icon, 2).replace('<svg', '<svg style="width:16px;height:16px;position:relative"')}</b></span><span class="tt">${esc(t.topic)}<br><span class="muted" style="font-size:.8em;font-weight:400">${bn(t.items.length)}টি · ${bn(d)}টি মুখস্থ</span></span><span class="chev">${ic('down')}</span></button>
          <div class="exp-b">${t.items.map((x, xi) => `<div class="ay-item" data-act="ayah" data-id="${ti}-${xi}" role="button"><div class="tt">${x[0] ? esc(x[0]) + `<small>${esc(refLabel(x))}</small>` : esc(refLabel(x))}</div><span class="tick ${S.ayat[ti + '-' + xi] ? 'on' : ''}" data-act="aytick" data-id="${ti}-${xi}" role="checkbox" aria-checked="${!!S.ayat[ti + '-' + xi]}">${ic('check', 3)}</span><span class="chev-s">${ic('chev')}</span></div>`).join('')}</div></div>`;
      }).join('')}
      <p class="muted center" style="font-size:.74em;margin-top:14px">${esc(C.quranSource)}</p></div>`;
  };
  SCREENS.ayah = () => {
    const [ti, xi] = String(cur().params.id).split('-').map(Number); const t = C.ayat[ti]; const x = t.items[xi]; const k = ti + '-' + xi;
    return bar(x[0] || t.topic) + `<div class="scroll">
      <div class="qhead"><span class="tag">${esc(t.topic)}</span><h2>${esc(x[0] || refLabel(x))}</h2><span class="muted">${esc(refLabel(x))}</span></div>
      <div id="qv" data-keep>${loadingBox()}</div>
      <button class="btn ${S.ayat[k] ? 'soft' : 'primary'} block mt" data-act="aytick" data-id="${k}">${ic('check')}${S.ayat[k] ? 'মুখস্থ হয়েছে' : 'মুখস্থ হলে চাপুন'}</button>
      <p class="muted center" style="font-size:.74em;margin-top:14px">${esc(C.quranSource)}<br>${esc(TF_SRC)}</p></div>`;
  };
  SCREENS.ayah.mount = (el) => {
    textPinch($('.scroll', el), $('#qv', el), 'ar', 0.7, 2.2);
    const [ti, xi] = String(cur().params.id).split('-').map(Number); const x = C.ayat[ti].items[xi];
    Promise.all([verses(x[1], x[2], x[3]), tafsirFor(x[1])]).then(([v, tf]) => { const b2 = $('#qv', el); if (b2) b2.innerHTML = v.map((r) => verseHtml(r[0], r[1], r[2], tf[r[0]])).join(''); })
      .catch(() => { const b2 = $('#qv', el); if (b2) b2.innerHTML = qFail(); });
  };

  SCREENS.ampara = () => {
    const done = C.ampara.filter((s2) => S.ampara[s2[0]]).length;
    const tgt = C.amparaTarget;
    return bar('আমপারার ২৫ সূরা') + `<div class="scroll">
      <div class="prog" style="background:#9A6A12">${ring(Math.min(1, done / tgt))}<div><div class="t">${bn(done)}টি সূরা মুখস্থ হয়েছে</div><div class="d">লক্ষ্য: আমপারা থেকে ${bn(tgt)}টি সূরা অর্থসহ শুদ্ধভাবে মুখস্থ (রুকন সিলেবাস)</div></div></div>
      ${B[C.amparaBook] ? `<button class="row" data-act="book" data-id="${C.amparaBook}"><span class="num" style="background:var(--goldBg);color:var(--gold)">${ic('book').replace('<svg', '<svg style="width:18px;height:18px"')}</span><div class="info"><div class="tt">আমপারার তাফসীর পড়ুন</div><div class="au">${esc(B[C.amparaBook].title)}</div></div><span style="width:18px;color:var(--ink3)">${ic('chev')}</span></button>` : ''}
      <div class="group-h">আমপারার সূরাসমূহ · চাপ দিলে আরবি ও অর্থ খুলবে</div>
      <div class="list">${C.ampara.map((s2) => `<div class="li" data-act="surah" data-id="${s2[0]}" role="button"><span class="oct">${OCT}<b>${bn(s2[0])}</b></span><span class="tt">সূরা ${esc(s2[1])}<br><span class="muted" style="font-size:.8em">${bn(s2[2])} আয়াত</span></span><span class="tick ${S.ampara[s2[0]] ? 'on' : ''}" data-act="amtick" data-id="${s2[0]}" role="checkbox" aria-checked="${!!S.ampara[s2[0]]}" aria-label="মুখস্থ হয়েছে">${ic('check', 3)}</span></div>`).join('')}</div>
      <p class="muted center" style="font-size:.74em;margin-top:6px">${esc(C.quranSource)}</p></div>`;
  };
  SCREENS.surah = () => {
    const sn = Number(cur().params.id); const meta = C.ampara.find((x) => x[0] === sn) || [sn, '', 0];
    return bar('সূরা ' + meta[1]) + `<div class="scroll">
      <div class="qhead"><span class="oct big">${OCT}<b>${bn(sn)}</b></span><h2>সূরা ${esc(meta[1])}</h2><span class="muted">${bn(meta[2])} আয়াত</span><p class="ar" dir="rtl" id="sname" data-keep style="text-align:center;margin:6px 0 0;font-size:calc(22px * var(--ar))"></p></div>
      ${sn !== 9 ? `<p class="ar bism" dir="rtl" lang="ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>` : ''}
      <div id="qv" data-keep>${loadingBox()}</div>
      <button class="btn ${S.ampara[sn] ? 'soft' : 'primary'} block mt" data-act="amtick" data-id="${sn}">${ic('check')}${S.ampara[sn] ? 'মুখস্থ হয়েছে' : 'মুখস্থ হলে চাপুন'}</button>
      <p class="muted center" style="font-size:.74em;margin-top:14px">${esc(C.quranSource)}<br>${esc(TF_SRC)}</p></div>`;
  };
  SCREENS.surah.mount = (el) => {
    textPinch($('.scroll', el), $('#qv', el), 'ar', 0.7, 2.2);
    const sn = Number(cur().params.id);
    Promise.all([surahData(sn), tafsirFor(sn)]).then(([v, tf]) => { const b2 = $('#qv', el); if (b2) b2.innerHTML = v.map((r, i) => verseHtml(i + 1, r[0], r[1], tf[i + 1])).join(''); const nm = $('#sname', el); if (nm && Q.names[sn]) nm.textContent = Q.names[sn]; })
      .catch(() => { const b2 = $('#qv', el); if (b2) b2.innerHTML = qFail(); });
  };
  SCREENS.glossary = () => {
    const cat = cur().params.cat || 'সব'; const q = cur().params.q || '';
    return bar('শব্দকোষ') + `<div class="scroll">
      <div class="search">${ic('search')}<input id="gq" placeholder="শব্দ খুঁজুন, যেমন: রুকন" value="${esc(q)}"></div>
      <div class="seg">${['সব', 'সংগঠন', 'দ্বীন', 'আমল'].map((c) => `<button class="${cat === c ? 'on' : ''}" data-act="gcat" data-id="${c}">${c}</button>`).join('')}</div>
      <div class="list" id="gl">${glossList(cat, q)}</div></div>`;
  };
  function glossList(cat, q) {
    const l = C.glossary.filter(([w, c, m]) => (cat === 'সব' || c === cat) && (!q || norm(w + m).includes(norm(q))));
    return l.length ? l.map(([w, c, m]) => `<div class="gl-term"><b>${esc(w)}</b> <span class="tag ${c === 'আমল' ? 'gold' : c === 'দ্বীন' ? 'gray' : ''}" style="margin-left:6px">${esc(c)}</span><p>${esc(m)}</p></div>`).join('') : '<div class="gl-term muted">কিছু পাওয়া যায়নি</div>';
  }
  SCREENS.glossary.mount = (el) => bindSearch(el, '#gq', (q) => { cur().params.q = q; $('#gl', el).innerHTML = glossList(cur().params.cat || 'সব', q); });

  /* ---------- প্রোফাইল ---------- */
  SCREENS.profile = () => {
    const readN = Object.keys(S.read).filter((id) => B[id]).length;
    const sur = Object.keys(S.ampara).filter((k) => S.ampara[k]).length;
    const pr = secProgress(roleSection());
    const li = (act, icn, bg, fg, t, val, right) => `<button class="li" data-act="${act}"><span class="lic" style="background:${bg};color:${fg}">${ic(icn)}</span><span class="tt">${t}</span>${val ? `<span class="val">${val}</span>` : ''}${right || `<span class="chev">${ic('chev')}</span>`}</button>`;
    return bar('প্রোফাইল') + `<div class="scroll">
      <div class="card pf-head"><div class="av">${ic('user')}</div><div style="flex:1;min-width:0"><input id="pname" placeholder="আপনার নাম লিখুন" value="${esc(S.name)}" maxlength="40"><button class="tag" data-act="role-sheet" style="margin-top:6px">${esc(roleName())} · বদলান</button></div></div>
      <div class="stats"><div class="stat"><b>${bn(readN)}</b><span>বই পড়েছি</span></div><div class="stat"><b>${bn(sur)}</b><span>সূরা মুখস্থ</span></div><div class="stat"><b>${bn(pr.total ? Math.round(pr.done * 100 / pr.total) : 0)}%</b><span>সিলেবাস</span></div></div>
      <div class="group-h">সেটিংস</div>
      <div class="list">
        <div class="li"><span class="lic" style="background:var(--blueBg);color:var(--blue)">${ic('text')}</span><span class="tt">লেখার সাইজ</span><span class="stepper"><button data-act="fs" data-id="-1" aria-label="ছোট">−</button><span class="val" style="min-width:42px;text-align:center">${bn(Math.round(S.fs * 100))}%</span><button data-act="fs" data-id="1" aria-label="বড়">+</button></span></div>
        <button class="li" data-act="dark"><span class="lic" style="background:#EFEAF7;color:#5B3A82">${ic('moon')}</span><span class="tt">ডার্ক মোড</span><span class="switch ${S.dark ? 'on' : ''}"></span></button>
      </div>
      <div class="group-h">আপনার তথ্য</div>
      <div class="list">
        ${li('backup', 'upload', 'var(--greenBg)', 'var(--green)', 'ব্যাকআপ নিন', 'টিক, নোট, বুকমার্ক')}
        ${li('restore', 'restore', 'var(--goldBg)', 'var(--gold)', 'ব্যাকআপ থেকে ফিরিয়ে আনুন')}
      </div>
      <div class="group-h">অন্যান্য</div>
      <div class="list">
        ${li('refresh', 'refresh', 'var(--blueBg)', 'var(--blue)', 'নতুন বই আছে কিনা দেখুন')}
        ${li('share', 'share', 'var(--greenBg)', 'var(--green)', 'অ্যাপ শেয়ার করুন')}
      </div>
      <p class="credit">${esc(C.appName)} · সংস্করণ ${esc(Bridge.version())}</p></div>`;
  };
  SCREENS.profile.mount = (el) => { const i = $('#pname', el); if (i) i.addEventListener('input', () => { S.name = i.value; save(); }); };

  /* ---------- রিডার ---------- */
  SCREENS.reader = () => {
    const { id, p } = cur().params; const b = B[id]; const part = b.parts[p];
    return `<div class="reader ${S.readerNight ? 'night' : ''}" style="position:absolute;inset:0">
      <div class="pages" id="pages"><div class="rload"><div class="spin"></div><span>বই খোলা হচ্ছে…</span></div></div>
      <div class="bar"><button class="icon-btn" data-act="back" aria-label="ফিরে যান" style="color:#fff">${ic('back', 2.2)}</button><h1>${esc(b.title)}${b.parts.length > 1 ? ' · ' + esc(part.label) : ''}</h1><button class="icon-btn" data-act="rnight" style="color:#fff" aria-label="রাতের মোড">${ic(S.readerNight ? 'sun' : 'moon')}</button></div>
      <div class="rfoot"><button class="icon-btn" data-act="zoom" data-id="-1" aria-label="ছোট করুন">${ic('zoomout')}</button><button class="pg" data-act="goto" id="pgl">—</button><button class="icon-btn" data-act="zoom" data-id="1" aria-label="বড় করুন">${ic('zoomin')}</button></div></div>`;
  };
  SCREENS.reader.mount = (el, entry) => {
    const { id, p } = entry.params; const b = B[id]; const part = b.parts[p]; const asset = part.asset;
    const R = entry.R = { zoom: 1, pages: [], cur: 1, alive: true, n: 0 };
    entry.cleanup = () => { R.alive = false; try { R.obs && R.obs.disconnect(); } catch (e) {} };
    const box = $('#pages', el); const rd = $('.reader', el);
    const fail = (m) => { box.innerHTML = `<div class="rload"><span>${esc(m)}</span></div>`; };
    const size = Bridge.fileSize(asset);
    if (size <= 0) return fail('ফাইলটা ফোনে পাওয়া যায়নি। আবার ডাউনলোড করুন।');
    if (part.size && size !== part.size) return fail('ফাইলটা অসম্পূর্ণ। মুছে আবার ডাউনলোড করুন।');
    const PAD_T = 70, PAD_B = 90, GAP = 10;
    const zoomer = document.createElement('div'); zoomer.className = 'zoomer';
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    (async () => {
      let info;
      try { info = JSON.parse(await Bridge.pdfInfo(asset) || 'null'); } catch (e) { info = null; }
      if (!R.alive) return;
      if (!info || !info.n) return fail('বইটা খোলা গেল না। ফাইলটা নষ্ট হতে পারে — মুছে আবার ডাউনলোড করুন।');
      R.n = info.n; R.sizes = info.sizes;
      box.innerHTML = ''; box.appendChild(zoomer);
      zoomer.style.padding = `${PAD_T}px 0 ${PAD_B}px`;
      for (let i = 0; i < R.n; i++) {
        const d = document.createElement('div'); d.className = 'page'; d.dataset.i = i;
        d.innerHTML = `<span class="pn">${bn(i + 1)}</span>`;
        zoomer.appendChild(d); R.pages.push(d);
      }
      layout();
      R.obs = new IntersectionObserver((ents) => ents.forEach((en) => { const i = Number(en.target.dataset.i); if (en.isIntersecting) show(i); else hide(i); }), { root: box, rootMargin: '1400px 600px' });
      R.pages.forEach((d) => R.obs.observe(d));
      const start = Math.min(R.n, S.last[asset] || 1);
      if (start > 1) { box.scrollTop = R.pages[start - 1].offsetTop - PAD_T + 4; toast(`পাতা ${bn(start)} থেকে শুরু`); }
      setLabel(start);
      let st; box.addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(track, 100); }, { passive: true });
      gestures();
      S.recent = [{ id, p, ts: Date.now() }].concat(S.recent.filter((r) => r.id !== id)).slice(0, 10); save();
    })();

    function baseW() { return Math.min(box.clientWidth, 900) - 12; }
    function layout() {
      const w = Math.round(baseW() * R.zoom);
      zoomer.style.width = Math.max(box.clientWidth, w + 12) + 'px';
      R.pages.forEach((d, i) => {
        const sz = R.sizes[i] || R.sizes[0];
        d.style.width = w + 'px'; d.style.height = Math.round(w * sz[1] / sz[0]) + 'px';
        const img = d.querySelector('img'); if (img && Number(img.dataset.w) < want(w) * 0.8) d.dataset.up = '1';
      });
    }
    // কত পিক্সেলে আঁকা হবে (ধাপে ধাপে, যাতে বারবার নতুন করে আঁকতে না হয়)
    function want(cssW) { const px = cssW * dpr; const cap = R.zoom > 1 ? 2400 : 1600; return Math.min(cap, Math.ceil(px / 200) * 200); }
    function show(i) {
      const d = R.pages[i]; if (!d || d.dataset.busy || (d.querySelector('img') && !d.dataset.up)) return;
      delete d.dataset.up;
      const w = want(d.clientWidth); d.dataset.busy = '1';
      Bridge.pageSrc(asset, i, w).then((src) => {
        if (!R.alive) return;
        const img = new Image(); img.decoding = 'async'; img.alt = ''; img.dataset.w = w;
        img.onload = () => { delete d.dataset.busy; if (!d.isConnected) return; const old = d.querySelector('img'); if (old) old.remove(); d.appendChild(img); d.classList.add('ok'); };
        img.onerror = () => { delete d.dataset.busy; d.classList.add('err'); };
        img.src = src;
      }).catch(() => { delete d.dataset.busy; });
    }
    function hide(i) { const d = R.pages[i]; if (!d) return; const img = d.querySelector('img'); if (img) { img.src = ''; img.remove(); } d.classList.remove('ok'); }
    function refreshVisible() {
      const top = box.scrollTop - 1400, bot = box.scrollTop + box.clientHeight + 1400;
      R.pages.forEach((d, i) => { if (d.offsetTop + d.offsetHeight > top && d.offsetTop < bot) show(i); });
    }
    function track() {
      const mid = box.scrollTop + box.clientHeight / 3; let c = 1;
      for (let i = 0; i < R.pages.length; i++) { if (R.pages[i].offsetTop <= mid) c = i + 1; else break; }
      setLabel(c);
    }
    function setLabel(c) { R.cur = c; const l = $('#pgl', el); if (l) l.textContent = `পাতা ${bn(c)} / ${bn(R.n || 0)}`; if (c !== S.last[asset]) { S.last[asset] = c; save(); } }
    R.goto = (pg) => { pg = Math.max(1, Math.min(R.n, pg)); box.scrollTop = R.pages[pg - 1].offsetTop - PAD_T + 4; setLabel(pg); };

    // জুম: নির্দিষ্ট বিন্দু ঠিক রেখে বড়/ছোট করা
    function zoomTo(z, cx, cy, animate) {
      z = Math.max(1, Math.min(4, z)); const f = z / R.zoom; if (Math.abs(f - 1) < 0.01) return;
      const rect = box.getBoundingClientRect();
      const px = box.scrollLeft + (cx - rect.left), py = box.scrollTop + (cy - rect.top);
      const commit = () => {
        zoomer.style.transition = ''; zoomer.style.transform = '';
        R.zoom = z; layout();
        box.scrollLeft = px * f - (cx - rect.left);
        box.scrollTop = (py - PAD_T) * f + PAD_T - (cy - rect.top);
        refreshVisible(); track();
      };
      if (animate) {
        zoomer.style.transformOrigin = `${px}px ${py}px`;
        zoomer.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)';
        zoomer.style.transform = `scale(${f})`;
        setTimeout(commit, 220);
      } else commit();
    }
    R.setZoom = (dir) => { const r = box.getBoundingClientRect(); zoomTo(dir > 0 ? R.zoom * 1.5 : R.zoom / 1.5, r.left + r.width / 2, r.top + r.height / 2, true); };

    function gestures() {
      let pinch = null, tap = null, lastTap = 0, tapTimer = 0;
      const dist = (a, b2) => Math.hypot(a.clientX - b2.clientX, a.clientY - b2.clientY);
      box.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          const [a, b2] = e.touches; const cx = (a.clientX + b2.clientX) / 2, cy = (a.clientY + b2.clientY) / 2;
          const rect = box.getBoundingClientRect();
          pinch = { d0: dist(a, b2) || 1, z0: R.zoom, cx0: cx, cy0: cy, cx, cy, s: 1, px: box.scrollLeft + cx - rect.left, py: box.scrollTop + cy - rect.top };
          zoomer.style.transformOrigin = `${pinch.px}px ${pinch.py}px`; zoomer.style.transition = 'none'; tap = null;
        } else if (e.touches.length === 1) {
          tap = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
        }
      }, { passive: true });
      let raf = 0;
      box.addEventListener('touchmove', (e) => {
        if (pinch && e.touches.length === 2) {
          e.preventDefault();
          const z = Math.max(0.85, Math.min(4.4, pinch.z0 * dist(e.touches[0], e.touches[1]) / pinch.d0));
          pinch.s = z / pinch.z0;
          pinch.cx = (e.touches[0].clientX + e.touches[1].clientX) / 2; pinch.cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (pinch) zoomer.style.transform = `translate3d(${(pinch.cx - pinch.cx0).toFixed(1)}px,${(pinch.cy - pinch.cy0).toFixed(1)}px,0) scale(${pinch.s.toFixed(3)})`; });
        } else if (tap && e.touches.length === 1 && (Math.abs(e.touches[0].clientX - tap.x) > 10 || Math.abs(e.touches[0].clientY - tap.y) > 10)) tap = null;
      }, { passive: false });
      box.addEventListener('touchend', (e) => {
        if (pinch && e.touches.length < 2) {
          const pz = pinch; pinch = null; cancelAnimationFrame(raf); raf = 0;
          let z = Math.max(1, Math.min(4, pz.z0 * pz.s));
          if (z < 1.05) z = 1;
          const f = z / R.zoom;
          if (Math.abs(f - 1) < 0.01) { zoomer.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)'; zoomer.style.transform = ''; tap = null; return; }
          const rect = box.getBoundingClientRect();
          zoomer.style.transform = ''; R.zoom = z; layout();
          box.scrollLeft = pz.px * f - (pz.cx - rect.left);
          box.scrollTop = (pz.py - PAD_T) * f + PAD_T - (pz.cy - rect.top);
          refreshVisible(); track(); tap = null; return;
        }
        if (tap && Date.now() - tap.t < 280) {
          const now = Date.now(); const x = tap.x, y = tap.y;
          if (now - lastTap < 300) { clearTimeout(tapTimer); lastTap = 0; zoomTo(R.zoom > 1.2 ? 1 : 2.2, x, y, true); }
          else { lastTap = now; tapTimer = setTimeout(() => rd.classList.toggle('hide-ui'), 300); }
        }
        tap = null;
      });
      box.addEventListener('click', () => { if (!('ontouchstart' in window)) rd.classList.toggle('hide-ui'); });
    }
  };

  // দুই আঙুলে লেখা বড়-ছোট (আয়াত, সূরা, অধ্যায়) — টানার সময় মসৃণভাবে বড় হয়, ছাড়লে লেখা সেই সাইজে বসে যায়
  function textPinch(sc, target, key, min, max) {
    if (!sc || !target) return;
    sc.style.touchAction = 'pan-y';
    let P = null, raf = 0;
    const dist = (a, b2) => Math.hypot(a.clientX - b2.clientX, a.clientY - b2.clientY);
    const mid = (a, b2) => [(a.clientX + b2.clientX) / 2, (a.clientY + b2.clientY) / 2];
    sc.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 2) return;
      const [cx, cy] = mid(e.touches[0], e.touches[1]);
      const tr = target.getBoundingClientRect();
      P = { d0: dist(e.touches[0], e.touches[1]) || 1, z0: Number(S[key]) || 1, cx0: cx, cy0: cy, cx, cy, ox: cx - tr.left, oy: cy - tr.top, s: 1 };
      target.style.transformOrigin = `${P.ox}px ${P.oy}px`; target.style.willChange = 'transform';
    }, { passive: true });
    sc.addEventListener('touchmove', (e) => {
      if (!P || e.touches.length !== 2) return;
      e.preventDefault();
      const z = Math.max(min * 0.9, Math.min(max * 1.1, P.z0 * dist(e.touches[0], e.touches[1]) / P.d0));
      P.s = z / P.z0; [P.cx, P.cy] = mid(e.touches[0], e.touches[1]);
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (P) target.style.transform = `translate3d(${(P.cx - P.cx0).toFixed(1)}px,${(P.cy - P.cy0).toFixed(1)}px,0) scale(${P.s.toFixed(3)})`; });
    }, { passive: false });
    const end = (e) => {
      if (!P || (e.touches && e.touches.length >= 2)) return;
      const p = P; P = null; cancelAnimationFrame(raf); raf = 0;
      const z = Math.round(Math.max(min, Math.min(max, p.z0 * p.s)) * 100) / 100;
      const f = z / p.z0;
      const sr = sc.getBoundingClientRect(); const top0 = target.getBoundingClientRect().top - sr.top + sc.scrollTop;
      target.style.transform = ''; target.style.willChange = ''; target.style.transformOrigin = '';
      if (Math.abs(f - 1) < 0.01) return;
      S[key] = z; save(); applyPrefs();
      sc.scrollTop = Math.max(0, top0 + p.oy * f - (p.cy - sr.top));
    };
    sc.addEventListener('touchend', end); sc.addEventListener('touchcancel', end);
  }

  /* ---------------- রেন্ডার ---------------- */
  function render(dir) {
    if (dir === true) dir = 'back'; else if (dir === false || dir == null) dir = 'fwd';
    const app = $('#app');
    const entry = cur();
    const name = S.onboarded ? entry.name : 'onboard';
    const fn = SCREENS[name] || SCREENS.home;
    const isRoot = !stack.length && ROOTS.includes(name);
    const old = $$('.screen', app);
    closeSheet(true);
    const el = document.createElement('div');
    el.className = 'screen' + (isRoot ? ' has-nav' : '');
    el.innerHTML = fn() + (isRoot ? navBar() : '');
    if (dir === 'back') app.insertBefore(el, app.firstChild); else app.appendChild(el);
    const done = (o) => { o.classList.add('gone'); setTimeout(() => o.remove(), 340); };
    if (dir === 'fwd') { el.classList.add('enter'); old.forEach((o) => { o.classList.remove('enter', 'enter-back', 'fade-in'); o.classList.add('leave'); done(o); }); }
    else if (dir === 'back') { el.classList.add('enter-back'); old.forEach((o) => { o.classList.remove('enter', 'enter-back', 'fade-in'); o.classList.add('leave-back'); done(o); }); }
    else if (dir === 'tab') { el.classList.add('fade-in'); old.forEach((o) => o.remove()); }
    else old.forEach((o) => o.remove());
    setTimeout(() => el.classList.remove('enter', 'enter-back', 'fade-in'), 420);
    if (fn.mount) fn.mount(el, entry);
    const sc = $('.scroll', el); const k = keyOf(entry);
    if (sc && scrolls[k] != null && dir === 'back') sc.scrollTop = scrolls[k];
    if (name === 'onboard' || name === 'reader') Bridge.setTheme(name === 'reader' ? true : S.dark); else Bridge.setTheme(S.dark);
  }
  // শুধু যেটুকু বদলেছে সেটুকুই বদলানো — পুরো পাতা নতুন করে না বানিয়ে (কাঁপুনি বন্ধ)
  const KEEP_CLS = ['open', 'ok', 'closing'];
  function morphAttrs(a, b) {
    const keep = KEEP_CLS.filter((c) => a.classList && a.classList.contains(c));
    for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name) && at.name !== 'style') a.removeAttribute(at.name);
    for (const at of Array.from(b.attributes)) {
      if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    }
    if (!b.hasAttribute('style') && a.hasAttribute('style') && !a.classList.contains('exp-b')) a.removeAttribute('style');
    keep.forEach((c) => a.classList.add(c));
  }
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || (a.nodeType === 1 && a.tagName !== b.tagName)) { a.replaceWith(b); return; }
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    if (a.tagName === 'IMG') { if (a.getAttribute('src') !== b.getAttribute('src')) { a.replaceWith(b); } return; }
    morphAttrs(a, b);
    if (a.hasAttribute('data-keep')) return; // নিজে নিজে ভরা অংশ (আয়াত, অধ্যায়) — ছুঁই না
    if (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') { if (document.activeElement !== a && 'value' in b) a.value = b.getAttribute('value') || ''; return; }
    const ac = Array.from(a.childNodes), bc = Array.from(b.childNodes);
    const n = Math.max(ac.length, bc.length);
    for (let i = 0; i < n; i++) {
      if (i >= bc.length) { ac[i].remove(); continue; }
      if (i >= ac.length) { a.appendChild(bc[i]); continue; }
      morph(ac[i], bc[i]);
    }
  }
  function rerender() {
    const name = S.onboarded ? cur().name : 'onboard';
    if (name === 'reader') return;
    const el = $('.screen:not(.gone)'); if (!el) return render('none');
    const fn = SCREENS[name] || SCREENS.home;
    const isRoot = !stack.length && ROOTS.includes(name);
    const tmp = document.createElement('div');
    tmp.innerHTML = fn() + (isRoot ? navBar() : '');
    const wrap = document.createElement('div'); wrap.className = el.className;
    while (tmp.firstChild) wrap.appendChild(tmp.firstChild);
    morph(el, wrap);
    $$('.exp.open .exp-b', el).forEach((x) => { x.style.maxHeight = 'none'; });
  }
  function applyPrefs() {
    document.body.classList.toggle('dark', !!S.dark);
    document.documentElement.style.setProperty('--fs', S.fs);
    document.documentElement.style.setProperty('--ar', S.ar || 1);
    document.documentElement.style.setProperty('--chz', S.chz || 1);
    document.body.classList.toggle('hidebn', !!S.hideBn);
  }

  /* ---------------- চাপ সামলানো ---------------- */
  const ACT = {
    back: () => back(),
    tab: (d) => setTab(d.id),
    'pick-role': (d) => { S.role = d.id; save(); rerenderOb(); },
    profile: () => go('profile'), about: () => go('about'), syllabus: () => go('syllabus'), topics: () => go('topics'),
    higher: () => go('higher'), keybooks: () => go('keybooks'), allbooks: () => go('allbooks'),
    ayat: () => go('ayat'), ampara: () => go('ampara'), glossary: () => go('glossary'),
    topic: (d) => go('topic', { id: d.id }),
    tf: (d, el) => { const v = el.closest('.verse'); if (v) toggleTf(v, !v.classList.contains('tf-open')); },
    chapter: (d) => go('chapter', { id: Number(d.id) }),
    'ch-go': (d) => { const e = cur(); if (e.name !== 'chapter') return; stack.pop(); stack.push({ name: 'chapter', params: { id: Number(d.id) } }); render(Number(d.id) < Number(e.params.id)); },
    'ch-fs': () => openSheet(`<h3>লেখার সাইজ</h3><div class="list" style="box-shadow:none;border:1px solid var(--line)"><div class="li"><span class="tt">লেখার সাইজ</span><span class="stepper"><button data-act="fs" data-id="-1">−</button><span class="val" data-fsval style="min-width:42px;text-align:center">${bn(Math.round(S.fs * 100))}%</span><button data-act="fs" data-id="1">+</button></span></div><button class="li" data-act="dark"><span class="tt">ডার্ক মোড</span><span class="switch ${S.dark ? 'on' : ''}"></span></button></div>`),
    'ab-jump': (d) => { const t = document.getElementById(d.id); const sc = $('.screen:not(.gone) .scroll'); if (t && sc) sc.scrollTo({ top: t.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8, behavior: 'smooth' }); },
    prog: (d) => { const x = C.about.program[Number(d.id)]; const c = PROG_IC[Number(d.id)]; openSheet(`<div class="prog-sheet"><span class="pi" style="background:${c[2]};color:${c[1]}">${ic(c[0])}</span><div class="pk" style="color:${c[1]}">কর্মসূচি ${bn(Number(d.id) + 1)}</div><h3>${esc(x.t)}</h3><p>${esc(x.b)}</p></div><button class="btn primary block" data-act="sheet-close">ঠিক আছে</button>`); },
    ayah: (d) => go('ayah', { id: d.id }),
    surah: (d) => go('surah', { id: d.id }),
    qset: () => openSheet(`<h3>লেখার সেটিংস</h3><div class="list" style="box-shadow:none;border:1px solid var(--line)">
      <div class="li"><span class="tt">আরবি লেখার সাইজ</span><span class="stepper"><button data-act="ar" data-id="-1">−</button><span class="val" style="min-width:42px;text-align:center">${bn(Math.round(S.ar * 100))}%</span><button data-act="ar" data-id="1">+</button></span></div>
      <button class="li" data-act="hidebn"><span class="tt">বাংলা অর্থ দেখাবে</span><span class="switch ${S.hideBn ? '' : 'on'}"></span></button></div>`),
    ar: (d) => { S.ar = Math.max(0.8, Math.min(1.8, Math.round((S.ar + Number(d.id) * 0.1) * 10) / 10)); save(); applyPrefs(); ACT.qset(); },
    hidebn: (d, el) => { S.hideBn = !S.hideBn; save(); applyPrefs(); const sw = el && $('.switch', el); if (sw) sw.classList.toggle('on', !S.hideBn); },
    book: (d) => go('book', { id: d.id }),
    sec: (d) => { cur().params.sec = d.id; rerender(); },
    level: (d) => { S.level = d.id; save(); const s = secTabs(); const k = C.sections.find((x) => x.tab === s.tab && x.level === d.id); cur().params.sec = k ? k.key : s.key; rerender(); },
    hg: (d) => { cur().params.g = d.id; rerender(); },
    af: (d) => { cur().params.f = d.id; rerender(); },
    gcat: (d) => { cur().params.cat = d.id; rerender(); },
    tick: (d) => { if (S.read[d.id]) delete S.read[d.id]; else { S.read[d.id] = Date.now(); const b = B[d.id]; if (b && b.parts.length > 1) b.parts.forEach((p) => { if (p.asset) S.partRead[p.asset] = 1; }); } save(); rerender(); },
    ptick: (d) => { const b = B[d.id]; const p = b.parts[d.p]; if (S.partRead[p.asset]) delete S.partRead[p.asset]; else S.partRead[p.asset] = 1; if (b.parts.every((x) => S.partRead[x.asset])) S.read[b.id] = S.read[b.id] || Date.now(); else delete S.read[b.id]; save(); rerender(); },
    aytick: (d) => { if (S.ayat[d.id]) delete S.ayat[d.id]; else S.ayat[d.id] = 1; save(); rerender(); },
    amtick: (d) => { if (S.ampara[d.id]) delete S.ampara[d.id]; else S.ampara[d.id] = 1; save(); rerender(); },
    bm: (d) => { if (S.bm[d.id]) { delete S.bm[d.id]; toast('বুকমার্ক সরানো হলো'); } else { S.bm[d.id] = Date.now(); toast('বুকমার্ক করা হলো'); } save(); rerender(); },
    get: (d) => { const b = B[d.id]; startDownload(b, b.parts[d.p]); rerender(); },
    getall: (d) => { const b = B[d.id]; b.parts.forEach((p) => { if (partState(p) === 'none') startDownload(b, p); }); rerender(); },
    cancel: (d) => { const b = B[d.id]; cancelDownload(b.parts[d.p]); rerender(); toast('ডাউনলোড থামানো হলো'); },
    del: (d) => {
      const b = B[d.id]; const p = b.parts[d.p];
      openSheet(`<h3>ফোন থেকে মুছবেন?</h3><p class="muted" style="margin:0 0 16px;line-height:1.6">"${esc(b.title)}${b.parts.length > 1 ? ' — ' + esc(p.label) : ''}" ফোন থেকে মুছে যাবে। পরে আবার ডাউনলোড করতে পারবেন। টিক আর নোট থেকে যাবে।</p><div class="actions"><button class="btn ghost" data-act="sheet-close">না</button><button class="btn danger" data-act="del-yes" data-id="${esc(b.id)}" data-p="${d.p}">মুছে ফেলুন</button></div>`);
    },
    'del-yes': (d) => { const p = B[d.id].parts[d.p]; Bridge.deleteFile(p.asset); delete FILES[p.asset]; delete S.last[p.asset]; save(); closeSheet(); toast('মুছে ফেলা হলো'); rerender(); },
    'sheet-close': () => closeSheet(),
    read: (d) => { const b = B[d.id]; const p = b.parts[d.p]; if (partState(p) !== 'ready') { toast('আগে ডাউনলোড করুন'); return; } go('reader', { id: d.id, p: Number(d.p) }); },
    rnight: () => { S.readerNight = !S.readerNight; save(); const r = $('.reader'); r.classList.toggle('night', S.readerNight); const btn = $('[data-act="rnight"]'); btn.innerHTML = ic(S.readerNight ? 'sun' : 'moon'); },
    zoom: (d) => { const R = cur().R; if (R && R.setZoom) R.setZoom(Number(d.id)); },
    goto: () => {
      const R = cur().R; if (!R || !R.n) return;
      openSheet(`<h3>কোন পাতায় যাবেন?</h3><div class="search" style="margin:0 0 12px"><input id="gp" type="number" inputmode="numeric" min="1" max="${R.n}" placeholder="১ থেকে ${bn(R.n)}"></div><button class="btn primary block" data-act="goto-yes">যান</button>`, (s) => setTimeout(() => $('#gp', s).focus(), 100));
    },
    'goto-yes': () => { const v = Number(String($('#gp').value).replace(/[০-৯]/g, (x) => '০১২৩৪৫৬৭৮৯'.indexOf(x))); closeSheet(); const R = cur().R; if (v && R) R.goto(v); },
    addnote: (d) => {
      openSheet(`<h3>নোট লিখুন</h3><textarea class="ta" id="nt" placeholder="যা মনে রাখতে চান লিখুন…"></textarea><button class="btn primary block mt" data-act="note-save" data-id="${esc(d.id)}">সেভ করুন</button>`, (s) => setTimeout(() => $('#nt', s).focus(), 100));
    },
    'note-save': (d) => { const t = $('#nt').value.trim(); if (!t) { toast('কিছু লিখুন'); return; } (S.notes[d.id] = S.notes[d.id] || []).unshift({ t, ts: Date.now() }); save(); closeSheet(); rerender(); },
    delnote: (d) => { (S.notes[d.id] || []).splice(Number(d.p), 1); if (!S.notes[d.id].length) delete S.notes[d.id]; save(); rerender(); },
    exp: (d, el) => { const box = el.closest('.exp'); const b = $('.exp-b', box); const open = !box.classList.contains('open'); box.classList.toggle('open', open); b.style.transition = ''; slide(b, open); },
    fs: (d) => { S.fs = Math.max(0.85, Math.min(1.35, Math.round((S.fs + Number(d.id) * 0.05) * 100) / 100)); save(); applyPrefs(); rerender(); $$('[data-fsval]').forEach((x) => { x.textContent = bn(Math.round(S.fs * 100)) + '%'; }); },
    dark: (d, el) => { S.dark = !S.dark; save(); applyPrefs(); rerender(); Bridge.setTheme(S.dark); const sw = el && el.closest('.sheet') && $('.switch', el); if (sw) sw.classList.toggle('on', S.dark); },
    'role-sheet': () => openSheet(`<h3>আপনার পরিচয় বদলান</h3><div class="roles" style="margin:0">${C.roles.map((r) => `<button class="role ${S.role === r.key ? 'on' : ''}" data-act="set-role" data-id="${r.key}"><div class="ic">${ic(r.icon)}</div><b>${r.name}</b><span>${r.desc}</span></button>`).join('')}</div>`),
    'set-role': (d) => { S.role = d.id; save(); closeSheet(); rerender(); toast('পরিচয় বদলানো হলো'); },
    backup: () => { const data = JSON.stringify({ app: 'islami-pathagar', v: 1, ts: Date.now(), state: Object.assign({}, S, { dl: {} }) }); Bridge.saveBackup(data); },
    restore: () => Bridge.pickBackup(),
    refresh: () => { toast('দেখা হচ্ছে…'); refreshCatalog(true); },
    share: () => Bridge.shareApp()
  };
  function rerenderOb() { rerender(); }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act]; if (!fn) return;
    e.stopPropagation(); e.preventDefault();
    fn({ id: el.dataset.id, p: el.dataset.p != null ? Number(el.dataset.p) : undefined }, el);
  });

  Bridge.on('backup', (d) => toast(d && d.ok ? 'ব্যাকআপ সেভ হয়েছে' : 'ব্যাকআপ সেভ হয়নি'));
  Bridge.on('restore', (d) => {
    if (!d || !d.ok) return;
    try {
      const o = JSON.parse(d.text);
      if (!o || o.app !== 'islami-pathagar' || !o.state) throw new Error();
      const keep = { dl: S.dl, catVer: S.catVer };
      S = Object.assign({}, DEF, o.state, keep, { onboarded: true });
      saveNow(); applyPrefs(); rerender(); toast('সব তথ্য ফিরিয়ে আনা হয়েছে');
    } catch (e) { toast('এটা সঠিক ব্যাকআপ ফাইল না'); }
  });

  /* ---------------- শুরু ---------------- */
  async function boot() {
    applyPrefs();
    await loadData();
    syncFiles(); checkStale();
    if (!S.onboarded) { stack.length = 0; stack.push({ name: 'onboard', params: { step: 1 } }); }
    render('tab');
    setTimeout(() => refreshCatalog(false), 1500);
  }
  // onboard ধাপ বদল
  ACT['ob-next'] = () => { const s = stack[stack.length - 1]; if (s && s.name === 'onboard') { s.params.step = 2; render(false); } };
  ACT['ob-done'] = () => { if (!S.role) return; S.onboarded = true; saveNow(); stack.length = 0; tab = 'home'; render(false); };
  window.__app = { get S() { return S; }, B: () => B, SEC: () => SEC, go, back, ACT, partState, refreshCatalog };
  boot();
})();
