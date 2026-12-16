// অ্যাপ (Java) আর পেজের মাঝের সেতু। ফোনে window.Android থাকে; ব্রাউজারে পরীক্ষার জন্য নকল সেতু।
(function () {
  const listeners = {};
  window.__ev = function (type, data) {
    try { if (typeof data === 'string') data = JSON.parse(data); } catch (e) {}
    (listeners[type] || []).forEach((f) => { try { f(data); } catch (e) { console.error(e); } });
  };
  const on = (type, f) => { (listeners[type] = listeners[type] || []).push(f); };

  let A = window.Android;
  const isNative = !!A;

  if (!isNative) {
    // ---- ব্রাউজারে পরীক্ষার নকল সেতু ----
    const store = new Map();
    const ctrls = new Map();
    const testMap = (url) => (window.TEST_URL_MAP ? window.TEST_URL_MAP(url) : url);
    A = {
      download(asset, url, size) {
        const ac = new AbortController(); ctrls.set(asset, ac);
        fetch(testMap(url), { signal: ac.signal }).then(async (r) => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          const total = Number(r.headers.get('content-length')) || size;
          const reader = r.body.getReader(); const chunks = []; let done = 0;
          for (;;) {
            const { value, done: end } = await reader.read();
            if (end) break; chunks.push(value); done += value.length;
            window.__ev('dl', { asset, state: 'progress', done, total });
          }
          const buf = new Uint8Array(done); let o = 0; chunks.forEach((c) => { buf.set(c, o); o += c.length; });
          const head = String.fromCharCode.apply(null, buf.slice(0, 5));
          if (size > 0 && done !== size) throw new Error('সাইজ মেলেনি');
          if (head !== '%PDF-') throw new Error('ফাইলটা PDF না');
          store.set(asset, buf);
          window.__ev('dl', { asset, state: 'done', done, total: done });
        }).catch((e) => window.__ev('dl', { asset, state: e.name === 'AbortError' ? 'cancelled' : 'error', error: String(e.message || e) }))
          .finally(() => ctrls.delete(asset));
      },
      cancel(asset) { const c = ctrls.get(asset); if (c) c.abort(); },
      fileSize(asset) { return store.has(asset) ? store.get(asset).length : -1; },
      listFiles() { const o = {}; store.forEach((v, k) => { o[k] = v.length; }); return JSON.stringify(o); },
      deleteFile(asset) { return store.delete(asset); },
      readRange(asset, begin, end) {
        const b = store.get(asset).subarray(begin, end); let s = '';
        for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
        return btoa(s);
      },
      fetchText(id, url) {
        fetch(testMap(url)).then((r) => r.ok ? r.text() : Promise.reject(r.status))
          .then((text) => window.__ev('fetch', { id, ok: true, text }))
          .catch(() => window.__ev('fetch', { id, ok: false }));
      },
      saveBackup(text) {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        a.download = 'islami-pathagar-backup.json'; a.click(); setTimeout(() => window.__ev('backup', { ok: true }), 100);
      },
      pickBackup() {
        const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
        i.onchange = () => i.files[0].text().then((text) => window.__ev('restore', { ok: true, text }));
        i.click();
      },
      shareApp() { window.__ev('toast', 'শেয়ার (ব্রাউজারে কাজ করে না)'); },
      openUrl(u) { window.open(u, '_blank'); },
      setTheme() {},
      version() { return 'ব্রাউজার পরীক্ষা'; },
      freeSpace() { return 8e9; },
      exitApp() {},
      // ব্রাউজারে পরীক্ষার জন্য pdf.js দিয়ে পাতা আঁকা
      async _doc(asset) {
        if (this.__d && this.__d.asset === asset) return this.__d.doc;
        const pdfjs = await import(new URL('pdfjs/pdf.min.js', document.baseURI).href);
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.js', document.baseURI).href;
        const doc = await pdfjs.getDocument({ data: store.get(asset).slice() }).promise;
        this.__d = { asset, doc }; return doc;
      },
      async pdfInfoAsync(asset) {
        const doc = await this._doc(asset); const sizes = [];
        for (let i = 1; i <= doc.numPages; i++) { const v = (await doc.getPage(i)).getViewport({ scale: 1 }); sizes.push([v.width, v.height]); }
        return JSON.stringify({ n: doc.numPages, sizes });
      },
      async pageSrcAsync(asset, i, w) {
        const doc = await this._doc(asset); const page = await doc.getPage(i + 1);
        const v1 = page.getViewport({ scale: 1 }); const vp = page.getViewport({ scale: w / v1.width });
        const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        return c.toDataURL('image/jpeg', 0.85);
      }
    };
  }

  let fetchSeq = 0;
  window.Bridge = {
    isNative, on,
    download: (asset, url, size) => A.download(asset, url, Number(size) || 0),
    cancel: (asset) => A.cancel(asset),
    fileSize: (asset) => Number(A.fileSize(asset)),
    listFiles: () => { try { return JSON.parse(A.listFiles() || '{}'); } catch (e) { return {}; } },
    deleteFile: (asset) => A.deleteFile(asset),
    readRange: (asset, b, e) => A.readRange(asset, b, e),
    pdfInfo: (asset) => isNative ? Promise.resolve(A.pdfInfo(asset)) : A.pdfInfoAsync(asset),
    pageSrc: (asset, i, w) => isNative
      ? Promise.resolve('https://appassets.androidplatform.net/pdf/' + encodeURIComponent(asset) + '/' + i + '/' + w + '.jpg')
      : A.pageSrcAsync(asset, i, w),
    fetchText(url) {
      const id = 'f' + (++fetchSeq);
      return new Promise((res, rej) => {
        const f = (d) => { if (d && d.id === id) { listeners.fetch.splice(listeners.fetch.indexOf(f), 1); d.ok ? res(d.text) : rej(new Error('fetch')); } };
        on('fetch', f); A.fetchText(id, url);
      });
    },
    saveBackup: (t) => A.saveBackup(t),
    pickBackup: () => A.pickBackup(),
    shareApp: () => A.shareApp(),
    openUrl: (u) => A.openUrl(u),
    setTheme: (dark) => A.setTheme(!!dark),
    version: () => A.version(),
    freeSpace: () => Number(A.freeSpace()),
    exitApp: () => A.exitApp && A.exitApp()
  };
})();
