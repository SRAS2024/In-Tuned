#!/usr/bin/env python3
"""Fictional demo data for the In-Tuned screenshot run (local database only).

Run with the repository's virtual environment, against a LOCAL server that uses
the throw-away database intuned_demo:

    .venv/bin/python tools/screenshots/seed_demo.py seed
    .venv/bin/python tools/screenshots/seed_demo.py clear-lockout --email marcus.bryan@example.com
    .venv/bin/python tools/screenshots/seed_demo.py api-samples

Subcommands
  seed           Create Emma Dawson (fictional) and her 16 journal entries through the
                 app's own HTTP API, pin two of them, then backdate the entries
                 (2026-11-03 to 2026-12-16, New York time) with one UPDATE each.
  clear-lockout  Reset the failed-login counter of one demo user (used right after the
                 lockout screenshot; the app has no other way to do it).
  api-samples    Save JSON responses of features that have no screen (search, paging,
                 stats, export, analytics, admin users and audit log, ...) to
                 docs/api-samples/. Passwords and cookies are never written.

Environment
  INTUNED_PRIVATE_DIR  folder with local.env and local-credentials.txt (make_local_env.py)
  INTUNED_BASE_URL     local server, default http://127.0.0.1:5055

Every person, email address and journal text here is fictional. The script refuses
to talk to anything but 127.0.0.1/localhost and refuses any database not named
intuned_demo.
"""

from __future__ import annotations

import argparse
import http.cookiejar
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

REPO_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
USER_AGENT = "In-Tuned demo seed script"

EMMA = {
    "first_name": "Emma",
    "last_name": "Dawson",
    "username": "emma.dawson",
    "email": "emma.dawson@example.com",
}
MARCUS_EMAIL = "marcus.bryan@example.com"

TITLE_PREFIX = {"en": "Journal entry", "es": "Entrada de diario", "pt": "Entrada de diário"}

# Emma's journal. created_local is New York time; "expected" is what the detector
# returned when the plan was made (the seed stops if the app now says otherwise).
ENTRIES: List[Dict[str, Any]] = [
    {"id": "E01", "created_local": "2026-11-03 20:14:00", "lang": "en", "pinned": True,
     "text": "I finally finished the first draft of my thesis today and I feel so proud and relieved. Celebrating with tacos tonight!",
     "reflection": "Proud of myself. Next step: send the draft to my advisor on Monday.",
     "expected": ("Joy", "Very happy")},
    {"id": "E02", "created_local": "2026-11-06 07:42:00", "lang": "en",
     "text": "My job interview is tomorrow morning and I keep rehearsing my answers. I am nervous and a little scared I will freeze.",
     "reflection": "Wrote down three stories to tell. Going to bed early.",
     "expected": ("Fear", "Anxious")},
    {"id": "E03", "created_local": "2026-11-09 21:05:00", "lang": "en",
     "text": "I am so angry that the airline lost my suitcase and nobody at the counter would help me.",
     "reflection": "The airline says the bag should arrive in two days. Breathing through it.",
     "expected": ("Anger", "Angry and hurt")},
    {"id": "E04", "created_local": "2026-11-12 18:30:00", "lang": "en",
     "text": "Someone left rotten leftovers in the office fridge again and the smell was disgusting. Gross.",
     "reflection": "Left a friendly note on the fridge. Maybe a cleaning schedule would help.",
     "expected": ("Disgust", "Disgusted")},
    {"id": "E05", "created_local": "2026-11-15 22:10:00", "lang": "en",
     "text": "I feel so sad and lonely tonight. I miss my grandmother and her kitchen full of laughter.",
     "reflection": "Baked her lemon cake this weekend. It helped a little.",
     "expected": ("Sadness", "Very sad and heavy")},
    {"id": "E06", "created_local": "2026-11-19 19:45:00", "lang": "en", "pinned": True,
     "text": "I love my partner so much. Dancing in the kitchen with him tonight made my heart feel full.",
     "reflection": "Grateful for slow evenings.",
     "expected": ("Passion", "Deeply loving and joyful")},
    {"id": "E07", "created_local": "2026-11-23 16:20:00", "lang": "en",
     "text": "Wow, I did not expect that! My brother showed up at my door after five years abroad and I am completely stunned and so happy.",
     "reflection": "Five years of stories in one night. Planning a family dinner for Sunday.",
     "expected": ("Surprise", "Pleasantly surprised and excited")},
    {"id": "S01", "created_local": "2026-11-26 13:15:00", "lang": "es",
     "text": "Hoy me siento muy feliz porque mi hermana tuvo a su bebé. ¡Por fin soy tía!",
     "reflection": "Se llama Lucía. Quiero visitarla pronto.",
     "expected": ("Alegría", "Feliz")},
    {"id": "S02", "created_local": "2026-11-29 10:05:00", "lang": "es",
     "text": "Estoy muy enojada porque cancelaron mi vuelo otra vez y nadie nos dio explicaciones.",
     "reflection": "Mañana llamo a la aerolínea otra vez.",
     "expected": ("Ira", "Frustrado")},
    {"id": "S03", "created_local": "2026-12-02 21:40:00", "lang": "es",
     "text": "Estoy nerviosa y tengo miedo porque mañana es mi primer día en el trabajo nuevo.",
     "reflection": "Preparé la ropa y el almuerzo. Todo va a salir bien.",
     "expected": ("Miedo", "Ansioso")},
    {"id": "S04", "created_local": "2026-12-05 19:00:00", "lang": "es",
     "text": "Amo a mi familia. Esta noche cenamos juntos y me sentí muy querida.",
     "reflection": "Quiero repetir estas cenas cada domingo.",
     "expected": ("Pasión", "Amoroso")},
    {"id": "P01", "created_local": "2026-12-07 08:25:00", "lang": "pt",
     "text": "Estou com muita saudade da minha família, mas muito feliz por começar um emprego novo em Lisboa.",
     "reflection": "Primeiro dia na segunda-feira. Liguei para a minha mãe.",
     "expected": ("Alegria", "Feliz")},
    {"id": "P02", "created_local": "2026-12-09 20:50:00", "lang": "pt",
     "text": "Tenho medo de apresentar meu projeto amanhã na frente de toda a equipe.",
     "reflection": "Vou ensaiar a apresentação mais duas vezes hoje à noite.",
     "expected": ("Medo", "Preocupado")},
    # Contains the repository's own gentlest crisis test phrase ("não aguento mais",
    # tests/test_detector.py), so this entry gets the journal warning flag.
    {"id": "P03", "created_local": "2026-12-11 23:05:00", "lang": "pt", "flag": True,
     "text": "Trabalhei doze horas hoje e não aguento mais essa rotina. Preciso descansar.",
     "reflection": "Amanhã vou pedir para dividir as tarefas com a equipe e dormir mais cedo.",
     "expected": ("Raiva", "Magoado e com raiva")},
    {"id": "E08", "created_local": "2026-12-14 20:00:00", "lang": "en",
     "text": "Moving to a new city next week. I am excited about the fresh start but sad to leave my friends behind.",
     "reflection": "Packing the books first. Promised everyone video calls on Fridays.",
     "expected": ("Sadness", "Bittersweet, sad but hopeful")},
    {"id": "P04", "created_local": "2026-12-16 17:35:00", "lang": "pt",
     "text": "Que surpresa! Meus amigos organizaram uma festa para o meu aniversário e eu não fazia ideia.",
     "reflection": "Os meus amigos são incríveis. Guardei as fotos da festa.",
     "expected": ("Surpresa", "Chocado")},
]

# Order the journal screen shows (pinned first, then newest first).
EXPECTED_ORDER = ["E06", "E01", "P04", "E08", "P03", "P02", "P01", "S04", "S03", "S02",
                  "S01", "E07", "E05", "E04", "E03", "E02"]

CAPS_TEXT = "I CANNOT BELIEVE we actually won the championship!!! Best day EVER!!!"


# --------------------------------------------------------------------------- setup

def fail(message: str) -> None:
    print(f"ERROR: {message}", file=sys.stderr)
    sys.exit(1)


def read_key_values(path: str) -> Dict[str, str]:
    values: Dict[str, str] = {}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            values[key.strip()] = value.strip()
    return values


def load_settings() -> Tuple[Dict[str, str], Dict[str, str], str]:
    private_dir = os.environ.get("INTUNED_PRIVATE_DIR")
    if not private_dir:
        fail("set INTUNED_PRIVATE_DIR to the folder made by make_local_env.py")
    env = read_key_values(os.path.join(private_dir, "local.env"))
    creds = read_key_values(os.path.join(private_dir, "local-credentials.txt"))
    base_url = os.environ.get("INTUNED_BASE_URL", "http://127.0.0.1:5055").rstrip("/")
    host = urllib.parse.urlparse(base_url).hostname
    if host not in ("127.0.0.1", "localhost", "::1"):
        fail(f"refusing to use {base_url}: this script only talks to a local server")
    db_name = urllib.parse.urlparse(env.get("DATABASE_URL", "")).path.lstrip("/")
    if db_name != "intuned_demo":
        fail("DATABASE_URL in local.env must point at the local intuned_demo database")
    return env, creds, base_url


class Client:
    """Tiny JSON client with its own cookie jar (one per signed-in person)."""

    def __init__(self, base_url: str) -> None:
        self.base_url = base_url
        self.jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))

    def call(self, method: str, path: str, body: Optional[dict] = None,
             raw: bool = False) -> Tuple[int, Any, Dict[str, str]]:
        data = json.dumps(body).encode("utf-8") if body is not None else None
        request = urllib.request.Request(self.base_url + path, data=data, method=method)
        request.add_header("Accept", "application/json")
        request.add_header("User-Agent", USER_AGENT)
        if data is not None:
            request.add_header("Content-Type", "application/json")
        try:
            with self.opener.open(request, timeout=60) as response:
                status, payload, headers = response.status, response.read(), dict(response.headers)
        except urllib.error.HTTPError as error:
            status, payload, headers = error.code, error.read(), dict(error.headers)
        text = payload.decode("utf-8", errors="replace")
        if raw:
            return status, text, headers
        try:
            return status, json.loads(text), headers
        except json.JSONDecodeError:
            return status, text, headers

    def ok(self, method: str, path: str, body: Optional[dict] = None) -> Any:
        status, payload, _ = self.call(method, path, body)
        if status >= 400 or not isinstance(payload, dict) or not payload.get("ok", False):
            fail(f"{method} {path} failed with {status}: {json.dumps(payload)[:400]}")
        return payload


def db_connect(env: Dict[str, str]):
    try:
        import psycopg  # from the repository's virtual environment
    except ImportError:
        fail("psycopg is missing: run this script with the repository's .venv/bin/python")
    return psycopg.connect(env["DATABASE_URL"])


def entry_title(entry: Dict[str, Any]) -> str:
    """Same text the page builds: prefix + en-US Date.toLocaleString()."""
    moment = datetime.strptime(entry["created_local"], "%Y-%m-%d %H:%M:%S")
    hour12 = moment.hour % 12 or 12
    suffix = "AM" if moment.hour < 12 else "PM"
    stamp = f"{moment.month}/{moment.day}/{moment.year}, {hour12}:{moment.minute:02d}:{moment.second:02d} {suffix}"
    return f"{TITLE_PREFIX[entry['lang']]} {stamp}"


def analyze(client: Client, text: str, locale: str, region: str = "US") -> Dict[str, Any]:
    payload = client.ok("POST", "/api/analyze", {
        "text": text, "locale": locale, "region": region,
        "token": "5000", "session_id": str(uuid.uuid4()),
    })
    return payload["data"]


# --------------------------------------------------------------------------- seed

def cmd_seed(_: argparse.Namespace) -> None:
    env, creds, base_url = load_settings()
    emma = Client(base_url)
    health = emma.ok("GET", "/api/health")["data"]
    print(f"Server: {base_url} {health.get('status')} (database {health.get('database')})")

    status, payload, _ = emma.call("POST", "/api/auth/register", {**EMMA, "password": creds["EMMA_PASSWORD"]})
    if status == 409:
        fail("Emma already exists. Start from an empty intuned_demo database (see README).")
    if status == 500:
        # Known issue in the app: the account is created and the session cookie is set,
        # then writing the audit record fails (datetime values in the JSON column) and
        # the API answers 500. The page works around it by asking /api/auth/me; so do we.
        me = emma.ok("GET", "/api/auth/me")["data"].get("user") or {}
        if me.get("email") != EMMA["email"]:
            fail(f"register failed with 500 and no account was created: {json.dumps(payload)[:300]}")
        print("Note: sign-up answered 500 although it created the account (known app issue); "
              "continuing the same way the page does.")
        emma_id = me["id"]
    elif status >= 400:
        fail(f"register failed with {status}: {json.dumps(payload)[:300]}")
    else:
        emma_id = payload["data"]["user"]["id"]
    print(f"Registered Emma Dawson (user id {emma_id}).")
    emma.ok("POST", "/api/auth/update-settings", {"preferred_language": "en", "preferred_theme": "dark"})

    created: Dict[str, int] = {}
    for entry in ENTRIES:
        data = analyze(emma, entry["text"], entry["lang"])
        results = data.get("results", {})
        dominant = results.get("dominant", {}).get("labelLocalized")
        current = results.get("current", {}).get("nuancedLabelLocalized")
        if (dominant, current) != tuple(entry["expected"]):
            fail(f"{entry['id']}: detector returned {dominant} / {current}, expected "
                 f"{entry['expected'][0]} / {entry['expected'][1]}")
        journal = emma.ok("POST", "/api/journals", {
            "title": entry_title(entry),
            "source_text": entry["text"],
            "analysis_json": data,
            "journal_text": entry["reflection"],
        })["data"]["journal"]
        if bool(journal.get("has_self_harm_flag")) != bool(entry.get("flag")):
            fail(f"{entry['id']}: warning flag is {journal.get('has_self_harm_flag')}")
        if entry.get("pinned"):
            emma.ok("POST", f"/api/journals/{journal['id']}/pin", {"is_pinned": True})
        created[entry["id"]] = journal["id"]
        print(f"  {entry['id']}: journal {journal['id']} {dominant} / {current}")

    with db_connect(env) as conn:
        with conn.cursor() as cur:
            for entry in ENTRIES:
                stamp = f"{entry['created_local']} America/New_York"
                cur.execute(
                    "UPDATE journals SET created_at = %s::timestamptz, updated_at = %s::timestamptz "
                    "WHERE id = %s AND user_id = %s",
                    (stamp, stamp, created[entry["id"]], emma_id),
                )
                if cur.rowcount != 1:
                    fail(f"backdating {entry['id']} changed {cur.rowcount} rows")
        conn.commit()
    print("Backdated 16 entries (2026-11-03 to 2026-12-16, New York time).")

    listing = emma.ok("GET", "/api/journals")["data"]
    by_journal_id = {value: key for key, value in created.items()}
    order = [by_journal_id.get(item["id"], "?") for item in listing]
    if order != EXPECTED_ORDER:
        fail(f"journal list order is {order}, expected {EXPECTED_ORDER}")
    print("Journal list order checked: " + ", ".join(order))
    emma.ok("POST", "/api/auth/logout")
    print("Seed complete. Marcus Bryan is created later through the sign-up screen.")


# --------------------------------------------------------------------------- lockout

def cmd_clear_lockout(args: argparse.Namespace) -> None:
    env, _, _ = load_settings()
    if not args.email.endswith("@example.com"):
        fail("only the fictional @example.com demo users can be changed")
    with db_connect(env) as conn:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE users SET failed_login_attempts = 0, last_failed_login = NULL WHERE email = %s",
                (args.email.lower(),),
            )
            count = cur.rowcount
        conn.commit()
    print(f"Cleared the failed-login counter for {args.email} ({count} row).")


# --------------------------------------------------------------------------- API samples

def trim(value: Any, max_items: int) -> Any:
    """Shorten long lists so the samples stay readable."""
    if isinstance(value, list):
        items = [trim(item, max_items) for item in value[:max_items]]
        if len(value) > max_items:
            items.append(f"... {len(value) - max_items} more items omitted in this sample ...")
        return items
    if isinstance(value, dict):
        return {key: trim(item, max_items) for key, item in value.items()}
    return value


def drop_keys(value: Any, keys: Tuple[str, ...]) -> Any:
    if isinstance(value, list):
        return [drop_keys(item, keys) for item in value]
    if isinstance(value, dict):
        return {k: ("(omitted in this sample)" if k in keys else drop_keys(v, keys)) for k, v in value.items()}
    return value


def cmd_api_samples(args: argparse.Namespace) -> None:
    env, creds, base_url = load_settings()
    out_dir = os.path.abspath(args.out_dir)
    os.makedirs(out_dir, exist_ok=True)
    secrets_to_avoid = [v for k, v in creds.items() if v] + [env.get("SECRET_KEY", "")]
    written: List[str] = []

    def save(name: str, request_line: str, auth: str, status: int, response: Any, note: str = "") -> None:
        record = {
            "request": request_line,
            "signed_in_as": auth,
            "status": status,
            "captured": "2026-12-18 from a local demo server with fictional data",
        }
        if note:
            record["note"] = note
        record["response"] = response
        text = json.dumps(record, indent=2, ensure_ascii=False) + "\n"
        for secret in secrets_to_avoid:
            if secret and secret in text:
                fail(f"{name}: a password or secret would have been written; nothing saved")
        if "set-cookie" in text.lower() or "session=" in text.lower():
            fail(f"{name}: cookie data would have been written; nothing saved")
        path = os.path.join(out_dir, f"{name}.json")
        with open(path, "w", encoding="utf-8") as handle:
            handle.write(text)
        written.append(os.path.basename(path))

    guest = Client(base_url)
    for name, path in (("health", "/api/health"), ("version", "/api/version"), ("site-state", "/api/site-state")):
        status, payload, _ = guest.call("GET", path)
        save(name, f"GET {path}", "nobody", status, payload)

    body = {"text": CAPS_TEXT, "locale": "en", "region": "US"}
    status, payload, _ = guest.call("POST", "/api/analyze", body)
    save("analyze", "POST /api/analyze " + json.dumps(body, ensure_ascii=False), "nobody", status,
         trim(payload, 8),
         "Shows metrics the page never displays (arousal, sarcasm, humor, confidence). Long lists are shortened.")

    emma = Client(base_url)
    emma.ok("POST", "/api/auth/login", {"identifier": EMMA["email"], "password": creds["EMMA_PASSWORD"]})
    emma_samples = [
        ("journals-search", "/api/journals?search=airline", "Search exists only in the API."),
        ("journals-page-2", "/api/journals?page=2&per_page=5", "Paging exists only in the API; the page always loads the first 20."),
        ("journals-stats", "/api/journals/stats", ""),
        ("users-stats", "/api/users/stats", ""),
        ("analytics-emotions", "/api/analytics/emotions", "Analytics exist only in the API."),
        ("analytics-activity", "/api/analytics/activity", "Analytics exist only in the API."),
        ("analytics-insights", "/api/analytics/insights", "Analytics exist only in the API."),
    ]
    for name, path, note in emma_samples:
        status, payload, _ = emma.call("GET", path)
        save(name, f"GET {path}", "Emma Dawson (fictional)", status, trim(payload, 20), note)

    status, payload, _ = emma.call("GET", "/api/journals/export")
    if isinstance(payload, dict):
        payload = drop_keys(payload, ("analysis_json",))
        payload = trim(payload, 2)
    save("journals-export", "GET /api/journals/export", "Emma Dawson (fictional)", status, payload,
         "Trimmed to the first two entries; the stored analysis snapshots are omitted here.")

    # Change-password has no screen. Change it and change it straight back so the
    # demo password stays the same; only the response messages are recorded.
    status1, payload1, _ = emma.call("POST", "/api/auth/change-password", {
        "current_password": creds["EMMA_PASSWORD"], "new_password": creds["EMMA_ALT_PASSWORD"],
        "confirm_password": creds["EMMA_ALT_PASSWORD"]})
    status2, payload2, _ = emma.call("POST", "/api/auth/change-password", {
        "current_password": creds["EMMA_ALT_PASSWORD"], "new_password": creds["EMMA_PASSWORD"],
        "confirm_password": creds["EMMA_PASSWORD"]})
    save("change-password",
         "POST /api/auth/change-password {current_password, new_password, confirm_password} (values not shown)",
         "Emma Dawson (fictional)", status1, payload1,
         f"There is no change-password screen. The password was changed and then changed back "
         f"(second call: status {status2}, message {payload2.get('message') if isinstance(payload2, dict) else payload2!r}).")
    emma.ok("POST", "/api/auth/logout")

    admin = Client(base_url)
    admin.ok("POST", "/api/admin/login", {"username": env.get("ADMIN_USERNAME", "admin"),
                                          "password": creds["ADMIN_PASSWORD"]})
    admin_samples = [
        ("admin-users", "/api/admin/users", "Users (list, disable, enable) are API-only; there is no users screen."),
        ("admin-stats", "/api/admin/stats", ""),
        ("admin-audit-log", "/api/admin/audit-log?per_page=15", "The 15 most recent audit records of the demo run."),
        ("admin-site-state", "/api/admin/site-state",
         "admin.js reads settings and notices at the top level, but this API nests them under data, "
         "so the admin page shows empty lists."),
        ("admin-feedback", "/api/admin/feedback", "Same nesting problem: the admin page reads feedback and count at the top level."),
        ("lexicon-stats", "/api/admin/lexicons/stats", ""),
        ("lexicon-files", "/api/admin/lexicons", "The uploaded demo lexicon is stored but never loaded into the detector."),
    ]
    for name, path, note in admin_samples:
        status, payload, _ = admin.call("GET", path)
        save(name, f"GET {path}", "local admin", status, trim(payload, 15), note)

    body = {"word": "stoked", "language": "en", "emotions": {"joy": 1.5, "surprise": 0.5}}
    status, payload, _ = admin.call("POST", "/api/admin/lexicons/add-custom", body)
    save("lexicon-add-custom", "POST /api/admin/lexicons/add-custom " + json.dumps(body), "local admin", status,
         payload, "No network use. Changes only the running server process (lost on restart).")
    admin.call("POST", "/api/admin/logout")

    status, payload, _ = guest.call("GET", "/api/this-does-not-exist")
    save("api-not-found", "GET /api/this-does-not-exist", "nobody", status, payload)
    status, payload, _ = guest.call("GET", "/images/missing-file.png")
    save("file-not-found", "GET /images/missing-file.png", "nobody", status, payload)
    status, text, _ = guest.call("GET", "/robots.txt", raw=True)
    with open(os.path.join(out_dir, "robots-local.txt"), "w", encoding="utf-8") as handle:
        handle.write(text if text.endswith("\n") else text + "\n")
    written.append("robots-local.txt")
    print(f"Wrote {len(written)} samples to {out_dir}: " + ", ".join(written))


# --------------------------------------------------------------------------- main

def main() -> None:
    parser = argparse.ArgumentParser(description="Fictional demo data for the In-Tuned screenshot run.")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("seed", help="create Emma Dawson and her 16 journal entries").set_defaults(func=cmd_seed)
    lock = sub.add_parser("clear-lockout", help="reset a demo user's failed-login counter")
    lock.add_argument("--email", default=MARCUS_EMAIL)
    lock.set_defaults(func=cmd_clear_lockout)
    samples = sub.add_parser("api-samples", help="save JSON samples of API-only features")
    samples.add_argument("--out-dir", default=os.path.join(REPO_DIR, "docs", "api-samples"))
    samples.set_defaults(func=cmd_api_samples)
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
