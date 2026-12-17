#!/usr/bin/env python3
"""GitHub-এ APK বানানোর সময় চলে: অ্যাপের ভেতরে রাখার জন্য তিনটা জিনিস নামায়
1) কুরআনের আরবি ফন্ট (আমিরি কুরআন)
2) আয়াতের ব্যাখ্যা (তাফসীরে আবু বকর যাকারিয়া, বাদশাহ ফাহাদ কুরআন মুদ্রণ কমপ্লেক্স)
3) bjilibrary.com-এর "সংক্ষিপ্ত পরিচিতি"-র ১৫টি অধ্যায়ের লেখা
কোনোটা না পেলে APK বানানো থামে না — অ্যাপ তখন বিকল্প পথে চলে।
"""
import json
import os
import re
import sys
import time
import urllib.request
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(ROOT, "app", "src", "main", "assets", "www")
UA = {"User-Agent": "Mozilla/5.0 (Linux; Android 14) IslamiPathagarBuild/1.0"}

FONT_URLS = [
    "https://cdn.jsdelivr.net/npm/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2",
    "https://unpkg.com/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2",
]
TAFSIR_URLS = [
    "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/bn-tafsir-abu-bakr-zakaria/{n}.json",
    "https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/bn-tafsir-abu-bakr-zakaria/{n}.json",
]
INTRO_URL = "https://bjilibrary.com/introduction"
CHAPTERS = [
    "ভূমিকা", "পরিচিতি", "ইক্বামাতে দ্বীনের দায়িত্ব", "জামায়াতবদ্ধ জীবনের গুরুত্ব",
    "জামায়াতে ইসলামী কোন ধরনের দল", "জামায়াতের বুনিয়াদী আকিদা-বিশ্বাস", "জামায়াতে ইসলামীর সংগঠন",
    "জামায়াতের ৩ দফা দাওয়াত", "জামায়াতের ৪ দফা কর্মসূচি", "জামায়াতে ইসলামীর কর্মনীতি",
    "জামায়াতে ইসলামীর অবদান", "ইসলামের বিজয়ের জন্য শর্ত", "আপনি কি ইসলামের বিজয় চান?",
    "জামায়াতে শামিল হওয়ার জন্য", "বাংলাদেশ জামায়াতে ইসলামীকে জানতে হলে পড়ুন",
]


def get(url, tries=3, timeout=40):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                if r.status == 200:
                    return r.read()
                last = f"HTTP {r.status}"
        except Exception as e:  # noqa: BLE001
            last = str(e)
        time.sleep(2 * (i + 1))
    raise RuntimeError(last or "failed")


# ---------------- ১) ফন্ট ----------------
def fetch_font():
    out = os.path.join(WWW, "fonts", "amiri-quran.woff2")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    for u in FONT_URLS:
        try:
            data = get(u)
            if data[:4] == b"wOF2" and len(data) > 40_000:
                with open(out, "wb") as f:
                    f.write(data)
                print(f"✓ আরবি ফন্ট ({len(data)//1024} KB)")
                return True
            print(f"  ফন্ট ফাইল ঠিক না: {u}")
        except Exception as e:  # noqa: BLE001
            print(f"  ফন্ট নামানো যায়নি: {u} ({e})")
    print("⚠ আরবি ফন্ট পাওয়া যায়নি — ফোনের ফন্টে দেখাবে")
    return False


# ---------------- ২) ব্যাখ্যা ----------------
# পুরোনো বিজয় ফন্ট থেকে আসা ভুল অক্ষর (যেমন "ত্রæটি" → "ত্রুটি")
BIJOY_FIX = {"æ": "ু", "Æ": "ু", "¨": "্য", "©": "র্"}
ODD = re.compile(r"[A-Za-z\u00C0-\u024F©®¨]")
ODD_LOG = []


def tafsir_text(raw):
    """যাকারিয়া তাফসিরে প্রথমে আয়াতের অনুবাদ, তারপর [১] [২] দিয়ে ব্যাখ্যা থাকে — শুধু ব্যাখ্যাটুকু রাখি"""
    raw = raw.replace("\r", "")
    parts = re.split(r"\n\s*\n", raw, maxsplit=1)
    if len(parts) < 2:
        return ""
    body = parts[1].strip()
    for k, v in BIJOY_FIX.items():
        body = body.replace(k, v)
    paras = [re.sub(r"[ \t]+", " ", x).strip() for x in re.split(r"\n+", body)]
    paras = [x for x in paras if x]
    marks = [x for x in paras if re.match(r"^\[[০-৯0-9]+\]", x)]
    if len(marks) == 1:  # একটাই ব্যাখ্যা হলে [১] চিহ্ন দরকার নেই
        paras = [re.sub(r"^\[[০-৯0-9]+\]\s*", "", x) for x in paras]
    out = "\n\n".join(paras)
    for m in ODD.finditer(out):
        a = max(0, m.start() - 12)
        ODD_LOG.append(out[a:m.end() + 12])
    return out

def fetch_tafsir():
    qpath = os.path.join(WWW, "data", "quran.json")
    try:
        with open(qpath, encoding="utf-8") as f:
            q = json.load(f)
    except (OSError, ValueError):
        print("⚠ quran.json নেই — ব্যাখ্যা নামানো হলো না")
        return False
    need = {}  # surah -> set(ayah) or None(full)
    for s, verses in q.get("s", {}).items():
        need[int(s)] = set(range(1, len(verses) + 1))
    for k in q.get("a", {}):
        s, a = map(int, k.split(":"))
        need.setdefault(s, set()).add(a)
    out = {}
    bad = []
    for s in sorted(need):
        rows = None
        for u in TAFSIR_URLS:
            try:
                rows = json.loads(get(u.format(n=s)).decode("utf-8"))
                break
            except Exception:  # noqa: BLE001
                rows = None
        if not isinstance(rows, list):
            bad.append(s)
            continue
        by = {}
        for r in rows:
            try:
                if int(r.get("surah")) != s:
                    continue
                t = tafsir_text(str(r.get("text") or ""))
                if t:
                    by[int(r.get("ayah"))] = t
            except (TypeError, ValueError):
                continue
        got = {str(a): by[a] for a in sorted(need[s]) if a in by}
        if got:
            out[str(s)] = got
    if not out:
        print("⚠ ব্যাখ্যা পাওয়া যায়নি — অ্যাপে ব্যাখ্যার বোতাম দেখাবে না")
        return False
    with open(os.path.join(WWW, "data", "tafsir.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    n = sum(len(v) for v in out.values())
    print(f"✓ আয়াতের ব্যাখ্যা: {n}টি আয়াতে" + (f" (পাওয়া যায়নি: সূরা {bad})" if bad else ""))
    if ODD_LOG:
        print(f"  বানান সন্দেহ {len(ODD_LOG)} জায়গায়, যেমন: " + " | ".join(ODD_LOG[:5]))
    return True


# ---------------- ৩) পরিচিতির অধ্যায় ----------------
def norm(t):
    import unicodedata
    t = unicodedata.normalize("NFC", t or "").replace("\u09af\u09bc", "\u09df").replace("\u200c", "").replace("\u200d", "")
    return re.sub(r"[\s:?？،,।\-–—'’‘\"“”]+", "", t)


NCH = [norm(c) for c in CHAPTERS]
BLOCK = {"p", "div", "li", "br", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "tr", "section", "article", "ul", "ol", "table"}
SKIP = {"script", "style", "noscript", "svg", "nav", "footer", "header", "aside", "form", "button", "select"}


class Intro(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.skip = 0
        self.buf = []
        self.blocks = []  # (kind, text)

    def flush(self):
        t = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        self.buf = []
        if not t:
            return
        kind = "p"
        for tag in reversed(self.stack):
            if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
                kind = tag
                break
            if tag == "li":
                kind = "li"
                break
            if tag == "blockquote":
                kind = "q"
                break
        self.blocks.append((kind, t))

    def handle_starttag(self, tag, attrs):
        if tag in ("br", "hr", "img", "meta", "link", "input"):
            if tag == "br" and not self.skip:
                self.flush()
            return
        if tag in SKIP:
            self.skip += 1
        if tag in BLOCK and not self.skip:
            self.flush()
        self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag not in self.stack:
            return
        while self.stack:
            t = self.stack[-1]
            if t in BLOCK and not self.skip:
                self.flush()
            self.stack.pop()
            if t in SKIP:
                self.skip = max(0, self.skip - 1)
            if t == tag:
                break

    def handle_data(self, data):
        if not self.skip:
            self.buf.append(data)


def parse_intro(html):
    p = Intro()
    p.feed(html)
    p.flush()
    chapters = []
    cur = None
    heads = {norm(t) for k, t in p.blocks if k.startswith("h") and norm(t) in NCH}
    use_heads = len(heads) >= 12
    for kind, text in p.blocks:
        n = norm(text)
        is_title = n in NCH and (kind.startswith("h") if use_heads else len(text) < 60)
        if is_title and NCH.index(n) >= len(chapters):
            idx = NCH.index(n)
            while len(chapters) < idx:  # কোনো শিরোনাম না মিললে ফাঁকা রাখি, বাকিগুলো যেন বাদ না যায়
                chapters.append({"t": CHAPTERS[len(chapters)], "b": []})
            cur = {"t": CHAPTERS[idx], "b": []}
            chapters.append(cur)
            continue
        if cur is None:
            continue
        if kind.startswith("h"):
            cur["b"].append({"h": text})
        elif kind == "li":
            cur["b"].append({"li": text})
        elif kind == "q":
            cur["b"].append({"q": text})
        else:
            if cur["b"] and cur["b"][-1].get("p") == text:
                continue
            cur["b"].append({"p": text})
    return chapters


def intro_ok(path):
    try:
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
        ch = d.get("chapters") or []
        return len(ch) >= 15 and sum(1 for c in ch if c.get("b")) >= 12
    except (OSError, ValueError, AttributeError):
        return False


def fetch_intro():
    if intro_ok(os.path.join(WWW, "data", "intro.json")):
        print("✓ পরিচিতির অধ্যায় আগেই আছে")
        return True
    try:
        html = get(INTRO_URL, tries=2, timeout=20).decode("utf-8", "replace")
    except Exception as e:  # noqa: BLE001
        print(f"⚠ পরিচিতির পাতা খোলা যায়নি ({e}) — অধ্যায়ে চাপলে পুরো বই খুলবে")
        return False
    ch = parse_intro(html)
    while ch and len(ch) < 15:
        ch.append({"t": CHAPTERS[len(ch)], "b": []})
    total = sum(len(json.dumps(c["b"], ensure_ascii=False)) for c in ch)
    filled = sum(1 for c in ch if c["b"])
    if filled < 12 or total < 2500:
        print(f"⚠ পরিচিতির অধ্যায় ঠিকমতো পাওয়া যায়নি ({filled}টি) — অধ্যায়ে চাপলে পুরো বই খুলবে")
        return False
    # শেষ অধ্যায়ের পরে সাইটের অন্য লেখা (© … মেনু) যেন না ঢোকে
    lb = ch[-1]["b"]
    for i, b in enumerate(lb):
        if list(b.values())[0].startswith("©"):
            lb = lb[:i]
            break
    ch[-1]["b"] = lb[:8]
    with open(os.path.join(WWW, "data", "intro.json"), "w", encoding="utf-8") as f:
        json.dump({"src": INTRO_URL, "chapters": ch}, f, ensure_ascii=False, separators=(",", ":"))
    miss = [c["t"] for c in ch if not c["b"]]
    print(f"✓ পরিচিতির {filled}টি অধ্যায়" + (f" (পাওয়া যায়নি: {', '.join(miss)} — ওটায় চাপলে পুরো বই খুলবে)" if miss else ""))
    return True


if __name__ == "__main__":
    only = sys.argv[1:] or ["font", "tafsir", "intro"]
    if "font" in only:
        fetch_font()
    if "tafsir" in only:
        fetch_tafsir()
    if "intro" in only:
        fetch_intro()
    sys.exit(0)
