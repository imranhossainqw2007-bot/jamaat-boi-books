package com.imran.islamipathagar;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.os.StatFs;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InterruptedIOException;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

public class MainActivity extends Activity {

    private static final String START_URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final Pattern SAFE_NAME = Pattern.compile("^[A-Za-z0-9._-]{1,120}\\.pdf$");
    private static final int REQ_SAVE = 11;
    private static final int REQ_OPEN = 12;
    private static final int RETRIES = 5;

    private WebView web;
    private File booksDir;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final ExecutorService pool = Executors.newFixedThreadPool(3);
    private final ConcurrentHashMap<String, Boolean> running = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Boolean> cancelled = new ConcurrentHashMap<>();
    private String pendingBackup;

    // ফোনের নিজস্ব PDF ইঞ্জিন (স্ক্যান করা বইও ঠিকমতো দেখায়)
    private final Object pdfLock = new Object();
    private String pdfAsset;
    private ParcelFileDescriptor pdfFd;
    private PdfRenderer pdfRenderer;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        booksDir = new File(getFilesDir(), "books");
        if (!booksDir.exists()) booksDir.mkdirs();

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#ECEFEE"));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .addPathHandler("/pdf/", this::renderPage)
                .build();

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if ("appassets.androidplatform.net".equals(u.getHost())) return false;
                openExternal(u.toString());
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        applyTheme(false);
        web.loadUrl(START_URL);
    }

    @Override
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("window.__back ? window.__back() : 'exit'", value -> {
            if (value == null || value.contains("exit")) finish();
        });
    }

    @Override
    protected void onDestroy() {
        for (String k : running.keySet()) cancelled.put(k, true);
        pool.shutdownNow();
        synchronized (pdfLock) { closePdf(); }
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /* ---------------- পেজে খবর পাঠানো ---------------- */
    private void emit(final String type, final JSONObject data) {
        final String js = "window.__ev && window.__ev(" + JSONObject.quote(type) + "," + JSONObject.quote(data.toString()) + ")";
        ui.post(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }

    private static JSONObject obj(Object... kv) {
        JSONObject o = new JSONObject();
        try {
            for (int i = 0; i + 1 < kv.length; i += 2) o.put(String.valueOf(kv[i]), kv[i + 1]);
        } catch (JSONException ignored) { }
        return o;
    }

    private void applyTheme(boolean dark) {
        Window w = getWindow();
        int bg = Color.parseColor(dark ? "#101513" : "#ECEFEE");
        w.setStatusBarColor(bg);
        w.setNavigationBarColor(Color.parseColor(dark ? "#1A211E" : "#FFFFFF"));
        View d = w.getDecorView();
        int flags = d.getSystemUiVisibility();
        if (dark) flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        else flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) {
            if (dark) flags &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            else flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        d.setSystemUiVisibility(flags);
        if (web != null) web.setBackgroundColor(bg);
    }

    private void openExternal(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (ActivityNotFoundException ignored) { }
    }

    /* ---------------- ডাউনলোড ---------------- */
    private File fileOf(String asset) {
        if (asset == null || !SAFE_NAME.matcher(asset).matches()) return null;
        return new File(booksDir, asset);
    }

    private void doDownload(String asset, String url, long size) {
        File fin = fileOf(asset);
        File part = new File(booksDir, asset + ".part");
        try {
            if (fin == null) throw new IOException("ভুল ফাইলের নাম");
            if (url == null || !url.startsWith("https://")) throw new IOException("ভুল লিংক");
            int tries = 0;
            while (true) {
                try {
                    fetchTo(url, part, size, asset);
                    break;
                } catch (InterruptedIOException e) {
                    throw e;
                } catch (IOException e) {
                    if (Boolean.TRUE.equals(cancelled.get(asset))) throw new InterruptedIOException("cancel");
                    if (++tries >= RETRIES) throw e;
                    try { Thread.sleep(2000L * tries); } catch (InterruptedException ie) { throw new InterruptedIOException("cancel"); }
                }
            }
            long len = part.length();
            // যাচাই: সাইজ হুবহু মিলতে হবে, আর ফাইলটা আসল PDF হতে হবে
            if (size > 0 && len != size) { part.delete(); throw new IOException("ফাইলের সাইজ মেলেনি, আবার চেষ্টা করুন"); }
            if (!isPdf(part)) { part.delete(); throw new IOException("নামানো ফাইলটা PDF না"); }
            if (fin.exists()) fin.delete();
            if (!part.renameTo(fin)) throw new IOException("ফোনে সেভ করা গেল না");
            emit("dl", obj("asset", asset, "state", "done", "done", len, "total", len));
        } catch (InterruptedIOException e) {
            part.delete();
            emit("dl", obj("asset", asset, "state", "cancelled"));
        } catch (Exception e) {
            String m = e.getMessage();
            emit("dl", obj("asset", asset, "state", "error", "error", m == null ? "নেট সমস্যা" : m));
        } finally {
            running.remove(asset);
            cancelled.remove(asset);
        }
    }

    private void fetchTo(String url, File part, long size, String asset) throws IOException {
        long have = part.exists() ? part.length() : 0;
        if (size > 0 && have > size) { part.delete(); have = 0; }
        if (size > 0 && have == size) return;
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setInstanceFollowRedirects(true);
        c.setConnectTimeout(20000);
        c.setReadTimeout(60000);
        c.setRequestProperty("User-Agent", "IslamiPathagar-Android");
        c.setRequestProperty("Accept-Encoding", "identity");
        if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
        try {
            int code = c.getResponseCode();
            boolean append;
            if (code == 206 && have > 0) append = true;
            else if (code == 200) { append = false; have = 0; }
            else if (code == 416 && size > 0 && have == size) return;
            else if (code == 404) throw new IOException("বইটা সার্ভারে পাওয়া যায়নি");
            else throw new IOException("সার্ভার সমস্যা (" + code + ")");

            long total = size;
            if (total <= 0) {
                String cl = c.getHeaderField("Content-Length");
                try { total = cl == null ? 0 : Long.parseLong(cl) + (append ? have : 0); } catch (NumberFormatException ignored) { total = 0; }
            }
            InputStream in = c.getInputStream();
            OutputStream out = new FileOutputStream(part, append);
            try {
                byte[] buf = new byte[65536];
                long done = have;
                long lastEmit = 0;
                int r;
                while ((r = in.read(buf)) != -1) {
                    if (Boolean.TRUE.equals(cancelled.get(asset))) throw new InterruptedIOException("cancel");
                    out.write(buf, 0, r);
                    done += r;
                    if (size > 0 && done > size) throw new IOException("ফাইলটা প্রত্যাশার চেয়ে বড়");
                    long now = System.currentTimeMillis();
                    if (now - lastEmit > 400) {
                        lastEmit = now;
                        emit("dl", obj("asset", asset, "state", "progress", "done", done, "total", total));
                    }
                }
            } finally {
                try { out.close(); } catch (IOException ignored) { }
                try { in.close(); } catch (IOException ignored) { }
            }
        } finally {
            c.disconnect();
        }
    }

    private static boolean isPdf(File f) {
        byte[] head = new byte[5];
        try (FileInputStream in = new FileInputStream(f)) {
            if (in.read(head) != 5) return false;
        } catch (IOException e) {
            return false;
        }
        return head[0] == '%' && head[1] == 'P' && head[2] == 'D' && head[3] == 'F' && head[4] == '-';
    }

    /* ---------------- বই দেখানো (PdfRenderer) ---------------- */
    private PdfRenderer rendererFor(String asset) throws IOException {
        if (asset.equals(pdfAsset) && pdfRenderer != null) return pdfRenderer;
        closePdf();
        File f = fileOf(asset);
        if (f == null || !f.isFile()) throw new IOException("no file");
        pdfFd = ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
        pdfRenderer = new PdfRenderer(pdfFd);
        pdfAsset = asset;
        return pdfRenderer;
    }

    private void closePdf() {
        try { if (pdfRenderer != null) pdfRenderer.close(); } catch (Exception ignored) { }
        try { if (pdfFd != null) pdfFd.close(); } catch (Exception ignored) { }
        pdfRenderer = null;
        pdfFd = null;
        pdfAsset = null;
    }

    // ঠিকানা: /pdf/<ফাইল>/<পাতা>/<চওড়া>.jpg
    private WebResourceResponse renderPage(String path) {
        try {
            String[] s = path.split("/");
            if (s.length != 3) return null;
            String asset = s[0];
            if (fileOf(asset) == null) return null;
            int idx = Integer.parseInt(s[1]);
            int w = Integer.parseInt(s[2].replace(".jpg", ""));
            w = Math.max(200, Math.min(w, 2400));
            byte[] jpg;
            synchronized (pdfLock) {
                PdfRenderer r = rendererFor(asset);
                if (idx < 0 || idx >= r.getPageCount()) return null;
                PdfRenderer.Page page = r.openPage(idx);
                try {
                    int pw = Math.max(1, page.getWidth());
                    int ph = Math.max(1, page.getHeight());
                    int h = (int) ((long) w * ph / pw);
                    if (h > 3600) { h = 3600; w = (int) ((long) h * pw / ph); }
                    Bitmap bm = Bitmap.createBitmap(Math.max(1, w), Math.max(1, h), Bitmap.Config.ARGB_8888);
                    bm.eraseColor(Color.WHITE);
                    page.render(bm, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    bm.compress(Bitmap.CompressFormat.JPEG, 88, bo);
                    bm.recycle();
                    jpg = bo.toByteArray();
                } finally {
                    page.close();
                }
            }
            return new WebResourceResponse("image/jpeg", null, new ByteArrayInputStream(jpg));
        } catch (Throwable e) {
            return null;
        }
    }

    /* ---------------- ব্যাকআপ ---------------- */
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        final Uri uri = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
        if (requestCode == REQ_SAVE) {
            final String text = pendingBackup;
            pendingBackup = null;
            if (uri == null || text == null) { emit("backup", obj("ok", false)); return; }
            pool.execute(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException();
                    out.write(text.getBytes(StandardCharsets.UTF_8));
                    emit("backup", obj("ok", true));
                } catch (Exception e) {
                    emit("backup", obj("ok", false));
                }
            });
        } else if (requestCode == REQ_OPEN) {
            if (uri == null) { emit("restore", obj("ok", false)); return; }
            pool.execute(() -> {
                try (InputStream in = getContentResolver().openInputStream(uri)) {
                    if (in == null) throw new IOException();
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    byte[] b = new byte[16384];
                    int r;
                    while ((r = in.read(b)) != -1) {
                        bo.write(b, 0, r);
                        if (bo.size() > 5_000_000) throw new IOException("too big");
                    }
                    emit("restore", obj("ok", true, "text", new String(bo.toByteArray(), StandardCharsets.UTF_8)));
                } catch (Exception e) {
                    emit("restore", obj("ok", false));
                }
            });
        }
    }

    /* ---------------- অ্যাপ শেয়ার ---------------- */
    private void shareApk() {
        pool.execute(() -> {
            try {
                File src = new File(getApplicationInfo().sourceDir);
                File dir = new File(getCacheDir(), "share");
                if (!dir.exists()) dir.mkdirs();
                File dst = new File(dir, "Islami-Pathagar.apk");
                try (InputStream in = new FileInputStream(src); OutputStream out = new FileOutputStream(dst)) {
                    byte[] b = new byte[65536];
                    int r;
                    while ((r = in.read(b)) != -1) out.write(b, 0, r);
                }
                final Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".files", dst);
                ui.post(() -> {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("application/vnd.android.package-archive");
                    i.putExtra(Intent.EXTRA_STREAM, uri);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        startActivity(Intent.createChooser(i, "অ্যাপ শেয়ার করুন"));
                    } catch (ActivityNotFoundException e) {
                        emit("toast", obj("m", "শেয়ার করার অ্যাপ পাওয়া যায়নি"));
                    }
                });
            } catch (Exception e) {
                emit("toast", obj("m", "শেয়ার করা গেল না"));
            }
        });
    }

    /* ---------------- পেজের জন্য ফাংশন ---------------- */
    private class Bridge {

        @JavascriptInterface
        public void download(String asset, String url, double size) {
            if (fileOf(asset) == null) {
                emit("dl", obj("asset", String.valueOf(asset), "state", "error", "error", "ভুল ফাইলের নাম"));
                return;
            }
            if (running.putIfAbsent(asset, true) != null) return;
            cancelled.remove(asset);
            final long sz = (long) size;
            pool.execute(() -> doDownload(asset, url, sz));
        }

        @JavascriptInterface
        public void cancel(String asset) {
            if (asset != null && running.containsKey(asset)) cancelled.put(asset, true);
        }

        @JavascriptInterface
        public double fileSize(String asset) {
            File f = fileOf(asset);
            return (f != null && f.isFile()) ? f.length() : -1;
        }

        @JavascriptInterface
        public String listFiles() {
            JSONObject o = new JSONObject();
            File[] fs = booksDir.listFiles();
            if (fs != null) {
                for (File f : fs) {
                    String n = f.getName();
                    if (f.isFile() && SAFE_NAME.matcher(n).matches()) {
                        try { o.put(n, f.length()); } catch (JSONException ignored) { }
                    }
                }
            }
            return o.toString();
        }

        @JavascriptInterface
        public String pdfInfo(String asset) {
            if (fileOf(asset) == null) return "";
            synchronized (pdfLock) {
                try {
                    PdfRenderer r = rendererFor(asset);
                    int n = r.getPageCount();
                    JSONArray sizes = new JSONArray();
                    for (int i = 0; i < n && i < 3000; i++) {
                        PdfRenderer.Page p = r.openPage(i);
                        sizes.put(new JSONArray().put(p.getWidth()).put(p.getHeight()));
                        p.close();
                    }
                    return obj("n", n, "sizes", sizes).toString();
                } catch (Throwable e) {
                    closePdf();
                    return "";
                }
            }
        }

        @JavascriptInterface
        public boolean deleteFile(String asset) {
            File f = fileOf(asset);
            if (f == null) return false;
            synchronized (pdfLock) { if (asset.equals(pdfAsset)) closePdf(); }
            new File(booksDir, asset + ".part").delete();
            return !f.exists() || f.delete();
        }

        @JavascriptInterface
        public String readRange(String asset, double begin, double end) {
            File f = fileOf(asset);
            if (f == null || !f.isFile()) return "";
            long b = (long) begin;
            long e = Math.min((long) end, f.length());
            if (e <= b) return "";
            int n = (int) Math.min(e - b, 8L * 1024 * 1024);
            byte[] buf = new byte[n];
            try (RandomAccessFile raf = new RandomAccessFile(f, "r")) {
                raf.seek(b);
                raf.readFully(buf);
            } catch (IOException ex) {
                return "";
            }
            return Base64.encodeToString(buf, Base64.NO_WRAP);
        }

        @JavascriptInterface
        public void fetchText(final String id, final String url) {
            pool.execute(() -> {
                HttpURLConnection c = null;
                try {
                    if (url == null || !url.startsWith("https://")) throw new IOException();
                    c = (HttpURLConnection) new URL(url).openConnection();
                    c.setInstanceFollowRedirects(true);
                    c.setConnectTimeout(15000);
                    c.setReadTimeout(30000);
                    c.setUseCaches(false);
                    c.setRequestProperty("User-Agent", "IslamiPathagar-Android");
                    if (c.getResponseCode() != 200) throw new IOException();
                    ByteArrayOutputStream bo = new ByteArrayOutputStream();
                    try (InputStream in = c.getInputStream()) {
                        byte[] b = new byte[16384];
                        int r;
                        while ((r = in.read(b)) != -1) {
                            bo.write(b, 0, r);
                            if (bo.size() > 10_000_000) throw new IOException();
                        }
                    }
                    emit("fetch", obj("id", id, "ok", true, "text", new String(bo.toByteArray(), StandardCharsets.UTF_8)));
                } catch (Exception e) {
                    emit("fetch", obj("id", id, "ok", false));
                } finally {
                    if (c != null) c.disconnect();
                }
            });
        }

        @JavascriptInterface
        public void saveBackup(final String text) {
            ui.post(() -> {
                pendingBackup = text;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, "islami-pathagar-backup.json");
                try {
                    startActivityForResult(i, REQ_SAVE);
                } catch (ActivityNotFoundException e) {
                    pendingBackup = null;
                    emit("backup", obj("ok", false));
                }
            });
        }

        @JavascriptInterface
        public void pickBackup() {
            ui.post(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try {
                    startActivityForResult(i, REQ_OPEN);
                } catch (ActivityNotFoundException e) {
                    emit("restore", obj("ok", false));
                }
            });
        }

        @JavascriptInterface
        public void shareApp() { shareApk(); }

        @JavascriptInterface
        public void openUrl(String url) {
            if (url != null && url.startsWith("https://")) ui.post(() -> openExternal(url));
        }

        @JavascriptInterface
        public void setTheme(final boolean dark) { ui.post(() -> applyTheme(dark)); }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "1.0";
            }
        }

        @JavascriptInterface
        public double freeSpace() {
            try {
                return new StatFs(getFilesDir().getPath()).getAvailableBytes();
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public void exitApp() { ui.post(MainActivity.this::finish); }
    }
}
