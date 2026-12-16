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
    token, s = get_token()
    push(token)
    wait_build(s)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nথামানো হলো।")
