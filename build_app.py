#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ইসলামী পাঠাগার — অ্যাপ বানানোর টুল (Termux)

যা করে:
  ১. JamaatBoi folder থেকে বইয়ের তালিকা (catalog.json) আর কভারগুলা অ্যাপের ভেতরে কপি করে
  ২. পুরো প্রজেক্ট GitHub-এ পাঠায়
  ৩. GitHub নিজেই APK বানায় — টুল অপেক্ষা করে আর শেষে APK-র লিংক দেখায়

চালানোর নিয়ম:  python ~/islami-pathagar/build_app.py
নতুন token দিতে:  python ~/islami-pathagar/build_app.py --new-token
"""
import getpass
import glob
import json
import os
import shutil
import subprocess
import sys
import time

try:
    import requests
except ImportError:
    print("requests নেই। আগে চালান:  pip install requests")
    sys.exit(1)

HERE = os.path.dirname(os.path.abspath(__file__))
BOOK_DIR = os.environ.get("JB_OUT_DIR", "/storage/emulated/0/JamaatBoi")
WWW = os.path.join(HERE, "app", "src", "main", "assets", "www")
CONF = os.path.expanduser("~/.boi_build.json")
OWNER = "imranhossainqw2007-bot"
REPO = "jamaat-boi-books"
API = "https://api.github.com"
BN = str.maketrans("0123456789", "০১২৩৪৫৬৭৮৯")


def bn(n):
    return str(n).translate(BN)


def die(msg):
    print("\n✗ " + msg)
    sys.exit(1)


def load_conf():
    try:
        with open(CONF, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def save_conf(c):
    with open(CONF, "w", encoding="utf-8") as f:
        json.dump(c, f)
    try:
        os.chmod(CONF, 0o600)
    except OSError:
        pass


def gh(token):
    s = requests.Session()
    s.headers.update({"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
                      "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "islami-pathagar-builder"})
    return s


def get_token():
    conf = load_conf()
    token = None if "--new-token" in sys.argv else conf.get("token")
    while True:
        if not token:
            print("\nGitHub token পেস্ট করুন (লেখা দেখা যাবে না), তারপর Enter:")
            print("(Classic token, টিক থাকবে: public_repo আর workflow)")
            token = getpass.getpass("> ").strip()
        s = gh(token)
        try:
            r = s.get(f"{API}/repos/{OWNER}/{REPO}", timeout=30)
        except requests.RequestException:
            die("GitHub-এ যাওয়া গেল না। নেট চেক করে আবার চালান।")
        if r.status_code == 401:
            print("token ভুল বা মেয়াদ শেষ।")
            token = None
            continue
        if r.status_code != 200:
            die(f"repo {OWNER}/{REPO} খোলা গেল না ({r.status_code})")
        scopes = r.headers.get("X-OAuth-Scopes", "")
        if scopes and "workflow" not in scopes:
            print("এই token-এ 'workflow' টিক নেই। public_repo আর workflow — দুইটাতেই টিক দিয়ে নতুন token বানান।")
            token = None
            continue
        save_conf({"token": token})
        return token, s


def copy_data():
    cat = os.path.join(BOOK_DIR, "catalog.json")
    if not os.path.isfile(cat):
        die(f"{cat} নেই। আগে boi_upload.py চালান।")
    with open(cat, encoding="utf-8") as f:
        data = json.load(f)
    books = data.get("books") or []
    if len(books) < 50:
        die("catalog.json-এ যথেষ্ট বই নেই, ফাইলটা ঠিক আছে কিনা দেখুন।")
    with_url = sum(1 for b in books for p in (b.get("parts") or []) if p.get("url"))
    with_cover = sum(1 for b in books if b.get("cover"))
    os.makedirs(os.path.join(WWW, "data"), exist_ok=True)
    shutil.copyfile(cat, os.path.join(WWW, "data", "catalog.json"))

    cdir = os.path.join(WWW, "covers")
    if os.path.isdir(cdir):
        shutil.rmtree(cdir)
    os.makedirs(cdir)
    n = 0
    for src in glob.glob(os.path.join(BOOK_DIR, "covers", "bji-*.jpg")):
        shutil.copyfile(src, os.path.join(cdir, os.path.basename(src)))
        n += 1
    size = sum(os.path.getsize(p) for p in glob.glob(os.path.join(cdir, "*.jpg"))) / 1048576
    print(f"বইয়ের তালিকা: {bn(len(books))}টি এন্ট্রি, {bn(with_url)}টি ফাইলের লিংক, {bn(with_cover)}টি কভারের লিংক")
    print(f"অ্যাপের ভেতরে কভার: {bn(n)}টি ({size:.1f} MB)")
    if n == 0:
        print("⚠️  কোনো কভার পাওয়া যায়নি — অ্যাপ তখন নেট থেকে কভার আনবে।")


QURAN_API = "https://api.alquran.cloud/v1/surah/{}/editions/quran-uthmani,bn.bengali"


def strip_bism(text, sn, n):
    if sn in (1, 9) or n != 1:
        return text
    w = text.split(" ")
    if len(w) > 4 and ("سْمِ" in w[0] or w[0].startswith("بسم")):
        return " ".join(w[4:])
    return text


def fetch_quran():
    """আমপারার সব সূরা আর বিষয়ভিত্তিক আয়াতের আরবি + বাংলা অর্থ অ্যাপের ভেতরে রাখে"""
    import re
    path = os.path.join(WWW, "data", "quran.json")
    with open(os.path.join(WWW, "js", "content.js"), encoding="utf-8") as f:
        src = f.read()
    refs = [tuple(map(int, m)) for m in re.findall(r"\['[^']*',\s*(\d+),\s*(\d+),\s*(\d+)\]", src)]
    counts = {int(a): int(b) for a, b in re.findall(r"\[(\d+),\s*'[^']*',\s*(\d+)\]", src)}
    full = list(range(78, 115))
    try:
        with open(path, encoding="utf-8") as f:
            old = json.load(f)
        ok_s = all(len(old.get("s", {}).get(str(n), [])) == counts.get(n, -1) for n in full)
        ok_a = all(f"{s}:{n}" in old.get("a", {}) for s, a, b in refs for n in range(a, b + 1))
        if ok_s and ok_a:
            print("কুরআনের লেখা: আগেই আছে ✓")
            return
    except (OSError, ValueError):
        pass
    print("কুরআনের আরবি ও বাংলা অর্থ নামানো হচ্ছে…", end="", flush=True)
    out = {"s": {}, "a": {}, "names": {}}
    need = sorted(set(full) | {s for s, a, b in refs})
    failed = []
    for sn in need:
        data = None
        for _ in range(3):
            try:
                r = requests.get(QURAN_API.format(sn), timeout=40)
                if r.status_code == 200:
                    data = r.json().get("data")
                    break
            except (requests.RequestException, ValueError):
                pass
            time.sleep(2)
        try:
            ar = next(x for x in data if x["edition"]["identifier"] == "quran-uthmani")
            tr = next(x for x in data if x["edition"]["identifier"] == "bn.bengali")
            if len(ar["ayahs"]) != ar["numberOfAyahs"] or len(tr["ayahs"]) != len(ar["ayahs"]):
                raise ValueError
            verses = [[strip_bism(a["text"], sn, a["numberInSurah"]), t["text"]] for a, t in zip(ar["ayahs"], tr["ayahs"])]
            if any(not v[0] or not v[1] for v in verses):
                raise ValueError
        except (TypeError, StopIteration, KeyError, ValueError):
            failed.append(sn)
            continue
        out["names"][str(sn)] = ar.get("name", "")
        if sn in full:
            out["s"][str(sn)] = verses
        for s2, a, b in refs:
            if s2 == sn:
                for n in range(a, b + 1):
                    out["a"][f"{sn}:{n}"] = verses[n - 1]
        print(".", end="", flush=True)
    print()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    if failed:
        print(f"⚠️  {bn(len(failed))}টি সূরা নামানো যায়নি — অ্যাপ সেগুলা প্রথমবার নেট থেকে আনবে।")
    else:
        print(f"কুরআনের লেখা: {bn(len(out['s']))}টি সূরা, {bn(len(out['a']))}টি বিষয়ভিত্তিক আয়াত ✓ ({os.path.getsize(path) // 1024} KB)")


def fetch_intro_phone():
    """পরিচিতির ১৫ অধ্যায় ফোন থেকে নামাই (bjilibrary ফোনে VPN দিয়ে খোলে)"""
    import importlib.util
    spec = importlib.util.spec_from_file_location("fetch_extras", os.path.join(os.path.dirname(os.path.abspath(__file__)), "tools", "fetch_extras.py"))
    fx = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(fx)
    print("পরিচিতির অধ্যায় দেখা হচ্ছে…")
    if not fx.fetch_intro():
        print("   → bjilibrary.com খুলতে VPN চালু করে আবার এই কমান্ড দিন।")
        print("   (না দিলেও অ্যাপ বানানো হবে, তখন অধ্যায়ে চাপলে পুরো বই খুলবে)")


def run(cmd, token=None, check=True):
    p = subprocess.run(cmd, cwd=HERE, capture_output=True, text=True)
    out = (p.stdout + p.stderr)
    if token:
        out = out.replace(token, "***")
    if check and p.returncode != 0:
        die("git সমস্যা:\n" + out[-800:])
    return out


def push(token):
    if not shutil.which("git"):
        die("git নেই। আগে চালান:  pkg install git")
    if not os.path.isdir(os.path.join(HERE, ".git")):
        run(["git", "init", "-q"])
        run(["git", "symbolic-ref", "HEAD", "refs/heads/main"])
    run(["git", "config", "user.name", "MD Imran Hossain"])
    run(["git", "config", "user.email", f"{OWNER}@users.noreply.github.com"])
    run(["git", "config", "core.autocrlf", "false"])
    run(["git", "add", "-A"])
    st = run(["git", "status", "--porcelain"])
    if st.strip():
        run(["git", "commit", "-q", "-m", "অ্যাপ আপডেট " + time.strftime("%Y-%m-%d %H:%M")])
    else:
        run(["git", "commit", "-q", "--allow-empty", "-m", "আবার বিল্ড " + time.strftime("%Y-%m-%d %H:%M")])
    url = os.environ.get("JB_GIT_REMOTE") or f"https://x-access-token:{token}@github.com/{OWNER}/{REPO}.git"
    print("GitHub-এ পাঠানো হচ্ছে… (প্রথমবার একটু সময় লাগবে)")
    run(["git", "push", "-q", "-f", url, "HEAD:main"], token=token)
    print("✓ পাঠানো হয়েছে")


def wait_build(s):
    print("\nGitHub এখন APK বানাচ্ছে। সাধারণত ৪-৮ মিনিট লাগে, অপেক্ষা করুন…")
    start = time.time()
    run_id = None
    while time.time() - start < 25 * 60:
        time.sleep(15)
        try:
            r = s.get(f"{API}/repos/{OWNER}/{REPO}/actions/runs", params={"per_page": 5}, timeout=30)
            runs = r.json().get("workflow_runs", []) if r.status_code == 200 else []
        except (requests.RequestException, ValueError):
            continue
        runs = [x for x in runs if x.get("name") == "Build APK"]
        if not runs:
            continue
        cur = runs[0]
        if run_id != cur["id"]:
            run_id = cur["id"]
        mins = int((time.time() - start) // 60)
        print(f"\r  অবস্থা: {cur.get('status')}  ({bn(mins)} মিনিট)   ", end="", flush=True)
        if cur.get("status") == "completed":
            print()
            if cur.get("conclusion") != "success":
                print("✗ APK বানানো হয়নি।")
                print("  কারণ দেখতে এই পেজ খুলুন:", cur.get("html_url"))
                print("  অনেক সময় কারণ হয় KEYSTORE_PASSWORD secret যোগ না করা।")
                return
            try:
                rel = s.get(f"{API}/repos/{OWNER}/{REPO}/releases/latest", timeout=30).json()
                assets = [a for a in rel.get("assets", []) if a["name"].endswith(".apk")]
            except (requests.RequestException, ValueError):
                assets = []
            print("\n" + "=" * 50)
            print("✓ APK তৈরি হয়ে গেছে, আলহামদুলিল্লাহ!")
            if assets:
                print("\nডাউনলোড লিংক (Chrome-এ খুলুন):")
                print(assets[0]["browser_download_url"])
                print(f"সাইজ: {assets[0]['size'] / 1048576:.1f} MB")
            print(f"\nসব সংস্করণ: https://github.com/{OWNER}/{REPO}/releases")
            return
    print("\nঅনেক সময় লাগছে। পরে এই পেজে দেখুন:")
    print(f"https://github.com/{OWNER}/{REPO}/actions")


def main():
    print("=" * 50)
    print("   ইসলামী পাঠাগার — অ্যাপ বানানো")
    print("=" * 50 + "\n")
    copy_data()
    fetch_quran()
    fetch_intro_phone()
    token, s = get_token()
    push(token)
    wait_build(s)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nথামানো হলো।")
