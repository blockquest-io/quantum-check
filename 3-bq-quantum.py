#!/usr/bin/env python3
"""BlockQuest quantum-exposure checker backend (stdlib only).

Privacy by design:
- Scanned addresses live only in this process's memory (cache, hashed, 10 min) and are never written to disk or logs.
- Only anonymous counters (day, chain, address type, exposure level) are persisted.
- Email subscriptions store: email, timestamp, language, chain + exposure level of the result. Never the address.
Listens on 127.0.0.1 only; nginx proxies /api/ and does not log it.
"""
import hashlib, json, os, re, sys, threading, time, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("BQ_PORT", "8787"))
DATA = os.environ.get("BQ_DATA", "/var/lib/bq-quantum")
CACHE_TTL = 600
CACHE_MAX = 4000
UA = "blockquest-quantum-check/1.0 (+https://blockquest.io)"

BTC_SOURCES = ["https://mempool.space/api/address/", "https://blockstream.info/api/address/"]
EVM = [
    ("ethereum", "Ethereum", "https://ethereum-rpc.publicnode.com"),
    ("base", "Base", "https://base-rpc.publicnode.com"),
    ("arbitrum", "Arbitrum", "https://arbitrum-one-rpc.publicnode.com"),
    ("optimism", "Optimism", "https://optimism-rpc.publicnode.com"),
    ("polygon", "Polygon", "https://polygon-bor-rpc.publicnode.com"),
]

_cache = {}
_lock = threading.Lock()
_up_times = []  # global upstream throttle


def log(*a):
    print(*a, file=sys.stderr, flush=True)  # never log addresses


# ------------------------------------------------------------------ address validation
B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
BECH = "qpzry9x8gf2tvdw0s3jn54khce6mua7l"


def b58check(s):
    n = 0
    for ch in s:
        i = B58.find(ch)
        if i < 0:
            return None
        n = n * 58 + i
    raw = n.to_bytes((n.bit_length() + 7) // 8, "big")
    pad = len(s) - len(s.lstrip("1"))
    raw = b"\x00" * pad + raw
    if len(raw) < 5:
        return None
    body, chk = raw[:-4], raw[-4:]
    if hashlib.sha256(hashlib.sha256(body).digest()).digest()[:4] != chk:
        return None
    return body


def _polymod(values):
    gen = [0x3B6A57B2, 0x26508E6D, 0x1EA119FA, 0x3D4233DD, 0x2A1462B3]
    chk = 1
    for v in values:
        b = chk >> 25
        chk = (chk & 0x1FFFFFF) << 5 ^ v
        for i in range(5):
            chk ^= gen[i] if (b >> i) & 1 else 0
    return chk


def bech32_decode(addr):
    if addr != addr.lower() and addr != addr.upper():
        return None
    addr = addr.lower()
    pos = addr.rfind("1")
    if pos < 1 or pos + 7 > len(addr) or len(addr) > 90:
        return None
    hrp, data = addr[:pos], addr[pos + 1:]
    if any(c not in BECH for c in data):
        return None
    vals = [BECH.find(c) for c in data]
    hrpx = [ord(x) >> 5 for x in hrp] + [0] + [ord(x) & 31 for x in hrp]
    const = _polymod(hrpx + vals)
    if const == 1:
        spec = "bech32"
    elif const == 0x2BC830A3:
        spec = "bech32m"
    else:
        return None
    return hrp, vals[0], vals[1:-6], spec


def convertbits(data, frm, to, pad=False):
    acc = bits = 0
    ret = []
    maxv = (1 << to) - 1
    for v in data:
        acc = (acc << frm) | v
        bits += frm
        while bits >= to:
            bits -= to
            ret.append((acc >> bits) & maxv)
    if pad and bits:
        ret.append((acc << (to - bits)) & maxv)
    elif bits >= frm or ((acc << (to - bits)) & maxv):
        return None
    return ret


def classify(addr):
    """Return (chain, type) or (None, reason)."""
    a = addr.strip()
    if re.fullmatch(r"0x[0-9a-fA-F]{40}", a):
        return "evm", "evm"
    low = a.lower()
    if low.startswith(("tb1", "bcrt1")) or a[:1] in "mn2":
        if low.startswith(("tb1", "bcrt1")):
            return None, "testnet"
    if a[:1] in "13" and 26 <= len(a) <= 35:
        body = b58check(a)
        if body is None or len(body) != 21:
            return None, "checksum"
        if body[0] == 0x00:
            return "bitcoin", "p2pkh"
        if body[0] == 0x05:
            return "bitcoin", "p2sh"
        return None, "unsupported"
    if low.startswith("bc1"):
        d = bech32_decode(a)
        if not d:
            return None, "checksum"
        hrp, ver, prog, spec = d
        if hrp != "bc":
            return None, "unsupported"
        pb = convertbits(prog, 5, 8)
        if pb is None:
            return None, "checksum"
        if ver == 0 and spec == "bech32":
            if len(pb) == 20:
                return "bitcoin", "p2wpkh"
            if len(pb) == 32:
                return "bitcoin", "p2wsh"
        if ver == 1 and spec == "bech32m" and len(pb) == 32:
            return "bitcoin", "p2tr"
        return None, "unsupported"
    if a[:1] == "T" and len(a) == 34:
        body = b58check(a)
        if body is None or len(body) != 21 or body[0] != 0x41:
            return None, "checksum"
        return "tron", "tron"
    return None, "unrecognized"


# ------------------------------------------------------------------ upstream
class Busy(Exception):
    pass


def throttle():
    now = time.time()
    with _lock:
        while _up_times and now - _up_times[0] > 10:
            _up_times.pop(0)
        if len(_up_times) >= 60:  # max 60 upstream calls per 10 s across all users
            raise Busy()
        _up_times.append(now)


def http_json(url, data=None, timeout=8, limit=200000):
    throttle()
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA, "Content-Type": "application/json", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read(limit))


def rpc(url, method, params):
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode()
    j = http_json(url, body)
    if "result" not in j:
        raise ValueError("rpc")
    return j["result"]


def scan_bitcoin(addr, typ):
    j = None
    for base in BTC_SOURCES:
        try:
            j = http_json(base + addr)
            break
        except Busy:
            raise
        except Exception:
            bump_err("btc_source_failed")
            continue
    if j is None:
        raise ConnectionError("btc upstream")
    c, m = j["chain_stats"], j["mempool_stats"]
    bal = c["funded_txo_sum"] - c["spent_txo_sum"] + m["funded_txo_sum"] - m["spent_txo_sum"]
    spent_chain = c["spent_txo_count"] > 0
    spent_pool = m["spent_txo_count"] > 0
    by_design = typ == "p2tr"
    exposed = by_design or spent_chain or spent_pool
    reason = "design" if by_design else ("spent" if spent_chain else ("pending" if spent_pool else "hidden"))
    if bal <= 0:
        level = "empty"
    else:
        level = "high" if exposed else "low"
    return {
        "chain": "bitcoin", "type": typ, "exposed": exposed, "reason": reason, "level": level,
        "balance_sats": max(bal, 0), "tx_count": c["tx_count"] + m["tx_count"],
        "received_count": c["funded_txo_count"] + m["funded_txo_count"],
        "spent_count": c["spent_txo_count"] + m["spent_txo_count"],
    }


def scan_evm(addr):
    results = {}

    def one(key, name, url):
        try:
            n = int(rpc(url, "eth_getTransactionCount", [addr, "latest"]), 16)
            results[key] = n
        except Busy:
            results[key] = "busy"
        except Exception:
            results[key] = None

    # Ethereum mainnet is required; the others are best-effort extras.
    code = bal = None
    usdt_eth = None
    th = []
    for key, name, url in EVM:
        t = threading.Thread(target=one, args=(key, name, url))
        t.start()
        th.append(t)
    try:
        code = rpc(EVM[0][2], "eth_getCode", [addr, "latest"])
        bal = int(rpc(EVM[0][2], "eth_getBalance", [addr, "latest"]), 16)
        try:
            usdt_eth = int(rpc(EVM[0][2], "eth_call", [{"to": USDT_ETH, "data": "0x70a08231" + addr[2:].lower().rjust(64, "0")}, "latest"]), 16)
        except Busy:
            raise
        except Exception:
            usdt_eth = None
    except Busy:
        raise
    except Exception:
        pass
    for t in th:
        t.join(12)
    if results.get("ethereum") in (None, "busy") or code is None:
        if results.get("ethereum") == "busy":
            raise Busy()
        raise ConnectionError("eth upstream")
    is_contract = code not in ("0x", "0x0") and not code.lower().startswith("0xef0100")
    delegated = code.lower().startswith("0xef0100")
    sent = {k: v for k, v in results.items() if isinstance(v, int) and v > 0}
    checked = [k for k, v in results.items() if isinstance(v, int)]
    exposed = len(sent) > 0
    if is_contract:
        level = "na"
    else:
        level = "high" if exposed else "low"
    return {
        "chain": "evm", "type": "contract" if is_contract else "eoa", "exposed": exposed and not is_contract,
        "reason": "sent" if exposed else "hidden", "level": level, "delegated": delegated,
        "balance_wei": bal, "eth_nonce": results["ethereum"], "usdt_micro": usdt_eth,
        "sent_on": sorted(sent.keys()), "checked": checked,
    }


TRON_API = "https://api.trongrid.io/v1/accounts/"
USDT_TRON = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"
USDT_ETH = "0xdac17f958d2ee523a2206206994597c13d831ec7"


_tron_lock = threading.Lock()
_tron_last = [0.0]


def tron_get(url):
    for i in range(3):
        try:
            with _tron_lock:
                wait = 0.8 - (time.time() - _tron_last[0])
                if wait > 0:
                    time.sleep(wait)
                _tron_last[0] = time.time()
            return http_json(url, limit=3000000)
        except urllib.error.HTTPError as e:
            if e.code == 429:
                if i < 2:
                    time.sleep(1.5)
                    continue
                raise Busy()
            raise


def scan_tron(addr):
    j = tron_get(TRON_API + addr)
    data = j.get("data") or []
    trx = usdt = 0
    if data:
        acct = data[0]
        trx = int(acct.get("balance", 0))
        for e in acct.get("trc20", []):
            if USDT_TRON in e:
                usdt = int(e[USDT_TRON])
    sent = False
    if data:
        k = tron_get(TRON_API + addr + "/transactions?only_from=true&limit=1&only_confirmed=true")
        sent = len(k.get("data") or []) > 0
    is_contract = False
    if data and not sent:
        try:
            with _tron_lock:
                wait = 0.8 - (time.time() - _tron_last[0])
                if wait > 0:
                    time.sleep(wait)
                _tron_last[0] = time.time()
            c = http_json("https://api.trongrid.io/wallet/getcontract", json.dumps({"value": addr, "visible": True}).encode())
            is_contract = bool(c) and bool(c.get("contract_address") or c.get("bytecode"))
        except Busy:
            raise
        except Exception:
            is_contract = False
    if is_contract:
        return {"chain": "tron", "type": "contract", "exposed": False, "reason": "hidden", "level": "na",
                "balance_trx_sun": trx, "usdt_micro": usdt, "activated": True}
    level = "empty" if (trx == 0 and usdt == 0) else ("high" if sent else "low")
    return {"chain": "tron", "type": "tron", "exposed": sent, "reason": "sent" if sent else "hidden", "level": level,
            "balance_trx_sun": trx, "usdt_micro": usdt, "activated": bool(data)}


def scan(addr):
    chain, typ = classify(addr)
    if chain is None:
        return {"error": typ}
    key = hashlib.sha256(addr.encode()).hexdigest()
    now = time.time()
    with _lock:
        hit = _cache.get(key)
        if hit and now - hit[0] < CACHE_TTL:
            return hit[1]
    res = scan_bitcoin(addr, typ) if chain == "bitcoin" else (scan_tron(addr) if chain == "tron" else scan_evm(addr))
    res["checked_at"] = int(now)
    with _lock:
        if len(_cache) >= CACHE_MAX:
            for k in sorted(_cache, key=lambda k: _cache[k][0])[: CACHE_MAX // 4]:
                _cache.pop(k, None)
        _cache[key] = (now, res)
    bump(res)
    return res


# ------------------------------------------------------------------ stats and subscribers (no addresses)
def bump_err(kind):
    try:
        os.makedirs(DATA, exist_ok=True)
        p = os.path.join(DATA, "stats.json")
        with _lock:
            try:
                s = json.load(open(p))
            except Exception:
                s = {}
            day = time.strftime("%Y-%m-%d", time.gmtime())
            d = s.setdefault(day, {})
            k = "err|" + kind
            d[k] = d.get(k, 0) + 1
            json.dump(s, open(p, "w"))
    except Exception:
        pass


def bump_signup():
    try:
        p = os.path.join(DATA, "stats.json")
        with _lock:
            try:
                s = json.load(open(p))
            except Exception:
                s = {}
            d = s.setdefault(time.strftime("%Y-%m-%d", time.gmtime()), {})
            d["signup|total"] = d.get("signup|total", 0) + 1
            json.dump(s, open(p, "w"))
    except Exception:
        pass


def bump(res):
    try:
        os.makedirs(DATA, exist_ok=True)
        p = os.path.join(DATA, "stats.json")
        with _lock:
            try:
                s = json.load(open(p))
            except Exception:
                s = {}
            day = time.strftime("%Y-%m-%d", time.gmtime())
            k = f"{res['chain']}|{res['type']}|{res['level']}"
            d = s.setdefault(day, {})
            d[k] = d.get(k, 0) + 1
            json.dump(s, open(p, "w"))
    except Exception:
        pass


EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,24}$")


def subscribe(d):
    email = str(d.get("email", "")).strip()[:254]
    if d.get("hp") or not EMAIL_RE.match(email) or d.get("consent") is not True:
        return {"error": "invalid"}
    lang = "he" if d.get("lang") == "he" else "en"
    chain = d.get("chain") if d.get("chain") in ("bitcoin", "evm") else ""
    level = d.get("level") if d.get("level") in ("high", "low", "empty", "na") else ""
    os.makedirs(DATA, exist_ok=True)
    p = os.path.join(DATA, "subscribers.csv")
    with _lock:
        new = not os.path.exists(p)
        fd = os.open(p, os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o600)
        with os.fdopen(fd, "a") as f:
            if new:
                f.write("email,utc_time,lang,chain,exposure_level\n")
            f.write(f"{email},{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())},{lang},{chain},{level}\n")
            f.flush()
            os.fsync(f.fileno())
    bump_signup()
    return {"ok": True}


# ------------------------------------------------------------------ http
class H(BaseHTTPRequestHandler):
    server_version = "bq"
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def _send(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(b)

    def do_POST(self):
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if n > 2000:
                return self._send(413, {"error": "too_large"})
            d = json.loads(self.rfile.read(n) or b"{}")
        except Exception:
            return self._send(400, {"error": "bad_request"})
        try:
            if self.path == "/api/scan":
                a = str(d.get("a", "")).strip()[:100]
                r = scan(a)
                return self._send(200 if "error" not in r else 422, r)
            if self.path == "/api/subscribe":
                r = subscribe(d)
                return self._send(200 if "error" not in r else 422, r)
        except Busy:
            bump_err("busy")
            return self._send(503, {"error": "busy"})
        except Exception:
            bump_err("upstream")
            return self._send(502, {"error": "upstream"})
        self._send(404, {"error": "not_found"})

    def do_GET(self):
        if self.path == "/api/health":
            return self._send(200, {"ok": True})
        if self.path == "/internal/deep":  # not proxied by nginx; used by the local watchdog
            out = {}
            t0 = time.time()
            try:
                j = http_json(BTC_SOURCES[0] + "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa")
                out["btc_primary"] = "chain_stats" in j
            except Exception:
                out["btc_primary"] = False
            out["btc_ms"] = int((time.time() - t0) * 1000)
            for key, name, url in EVM:
                t0 = time.time()
                try:
                    rpc(url, "eth_getTransactionCount", ["0x000000000000000000000000000000000000dEaD", "latest"])
                    out[key] = True
                except Exception:
                    out[key] = False
            return self._send(200, out)
        self._send(404, {"error": "not_found"})


if __name__ == "__main__":
    ThreadingHTTPServer.daemon_threads = True
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
