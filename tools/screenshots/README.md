# Screenshot and sample tooling

These scripts reproduce the documentation pictures in `docs/screenshots/` and the API
response samples in `docs/api-samples/`. They run In-Tuned on your own computer with a
throw-away database and fictional people, then drive a headless browser through every
screen in a fixed order.

Nothing here changes how the app behaves. The scripts only start the app as it is, fill it
with demo data through its own web API, and take pictures.

## What is in this folder

- `make_local_env.py` writes two private files into a folder you choose (outside the
  repository): `local.env` (local server settings, a random `SECRET_KEY`, rate limits off)
  and `local-credentials.txt` (random passwords for the local admin, the developer switch
  and the two demo users). Both files are readable only by you, and existing files are
  never overwritten.
- `serve_local.sh` starts a local server in the foreground (Ctrl+C stops it).
  `modular` is the `app/` package that production ran (`wsgi:application`) on
  127.0.0.1:5055. `legacy` is the original single-file `server.py` (`main:app`) on
  127.0.0.1:5056, used only for three admin pictures. It refuses to start unless the
  database is the local `intuned_demo`.
- `seed_demo.py` creates the fictional demo user Emma Dawson and her 16 journal entries
  through the app's own API (`seed`), clears a demo user's failed-login counter
  (`clear-lockout`), and saves API responses for features that have no screen
  (`api-samples`). It talks only to 127.0.0.1 or localhost and only to a database named
  `intuned_demo`.
- `capture.mjs` takes every screenshot with Playwright, in order, and writes them to
  `docs/screenshots/`.
- `optimize-png.mjs` recompresses the PNG files without changing a single pixel (it checks
  every file after rewriting it).
- `demo-lexicon-en.json` is a two-word demo lexicon used for the lexicon upload picture.

## Privacy rules

- Every person, email address and journal text is fictional: Emma Dawson
  (emma.dawson@example.com) is the main user and Marcus Bryan (marcus.bryan@example.com)
  is the second user. The admin account is called `admin`.
- All passwords are random, valid only for the throw-away local database, and stay in the
  private folder. They are never written into the repository, the pictures or the samples.
- Before every picture, `capture.mjs` reads the page and stops the run if it finds a local
  password or key, any email address other than the two demo addresses, or a term listed
  in the optional private file `forbidden-terms.txt` (one case-insensitive regular
  expression per line, for example your own name).
- The admin page (`client/admin.html`) greets the original developer by first name. During
  capture only, the browser rewrites that greeting to "Welcome, Admin". The file in the
  repository is not changed.
- The API samples never contain passwords, cookies or session values.

## Safety rules

- Never press the admin feedback **Download** button. Downloading the feedback document
  deletes all stored feedback. The scripts only use **View Feedback**.
- The scripts never call the lexicon `lookup`, `expand` or `add-word` admin endpoints,
  because those reach out to the internet. `add-custom` is local and is used once.
- The live capture (`capture.mjs live`) makes plain GET page loads of public pages only.
  Every other kind of request to the live site is blocked in the browser.
- Run the groups in order on a freshly seeded database. Feedback that is sent changes later
  analysis results until the server restarts, so every analyzer picture is taken before any
  feedback is sent.

## Requirements

- Python 3.11 (the app's requirements do not install on Python 3.9).
- A local PostgreSQL server. The run creates and uses only a database named
  `intuned_demo`.
- Node.js 22 and Playwright for Node with Chromium. Point `PLAYWRIGHT_MODULE` at an
  existing Playwright package folder, or make `playwright` resolvable from this folder.
- About 15 minutes for a full local run.

## Reproduce everything

Run these from the repository root. Replace `/path/to/private-folder` with a folder outside
the repository.

```sh
# 1. Python environment
python3.11 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 2. Private settings and random passwords (outside the repository)
PRIVATE=/path/to/private-folder
mkdir -p "$PRIVATE" && chmod 700 "$PRIVATE"
python3 tools/screenshots/make_local_env.py --out-dir "$PRIVATE"
# Optional: terms that must never appear in a picture, one regular expression per line
# printf '%s\n' 'your-name' > "$PRIVATE/forbidden-terms.txt"

# 3. A fresh local database (the app's own command creates the tables)
dropdb --if-exists intuned_demo && createdb intuned_demo
(set -a; . "$PRIVATE/local.env"; set +a; .venv/bin/flask --app wsgi:application init-db)

# 4. Start the app (keep this running in a second terminal)
INTUNED_PRIVATE_DIR="$PRIVATE" tools/screenshots/serve_local.sh modular

# 5. Fictional demo data
INTUNED_PRIVATE_DIR="$PRIVATE" .venv/bin/python tools/screenshots/seed_demo.py seed

# 6. Every local screenshot, then the API samples
export PLAYWRIGHT_MODULE=/path/to/node_modules/playwright
INTUNED_PRIVATE_DIR="$PRIVATE" node tools/screenshots/capture.mjs local
INTUNED_PRIVATE_DIR="$PRIVATE" .venv/bin/python tools/screenshots/seed_demo.py api-samples
# Now stop the server from step 4 (Ctrl+C).

# 7. The three pictures from the original single-file server (populated admin panels)
INTUNED_PRIVATE_DIR="$PRIVATE" tools/screenshots/serve_local.sh legacy   # second terminal
INTUNED_PRIVATE_DIR="$PRIVATE" node tools/screenshots/capture.mjs legacy
# Stop that server too (Ctrl+C).

# 8. Lossless recompression of the pictures
node tools/screenshots/optimize-png.mjs docs/screenshots/*.png
```

`alembic upgrade head` does not work on this code base (it stops with an
`AttributeError`), which is why step 3 uses the app's own `init-db` command.

The `local` run is the groups `guest`, `accounts`, `emma`, `feedback` and `admin`, in that
order, and takes 105 pictures; `legacy` takes 3 more and `live` took the other 4, for 112 in
all. A single group can be named instead (`node tools/screenshots/capture.mjs emma`), but the
groups depend on each other's data, so a group that fails should be redone from step 3.

The page loads its Inter font from Google Fonts. If the font arrives late, a picture can show
the browser's default font instead; when that happens, take the pictures again. The run itself
needs nothing else from the internet.

Pictures taken again are identical to the ones in the repository except for dates and times
on screen (a new journal entry, feedback, notices and lexicon files) and tiny differences in
font smoothing.

## The live site pictures

`node tools/screenshots/capture.mjs live` took the `00-live-*` pictures and the
`docs/api-samples/live-*` files from the live site, intunedreflection.com, on 2026-12-18,
shortly before it was retired. They cannot be taken again now that the site is gone.

## Optional settings

| Variable | Meaning | Default |
| --- | --- | --- |
| `INTUNED_PRIVATE_DIR` | folder made by `make_local_env.py` | required for local runs |
| `INTUNED_BASE_URL` | local modular server | `http://127.0.0.1:5055` |
| `INTUNED_LEGACY_URL` | local legacy server | `http://127.0.0.1:5056` |
| `INTUNED_LIVE_URL` | live site | `https://intunedreflection.com` |
| `MODULAR_PORT`, `LEGACY_PORT` | ports used by `serve_local.sh` | `5055`, `5056` |
| `PLAYWRIGHT_MODULE` | path to the Playwright package | `playwright` |
| `SCREENSHOT_DIR` | where pictures are written | `docs/screenshots` |
| `API_SAMPLE_DIR` | where live text captures are written | `docs/api-samples` |
| `CAPTURE_MANIFEST` | JSON file listing what each picture shows | not written |
| `CAPTURE_DEBUG_DIR` | folder for a picture of the page when a step fails | not written |

## How the pictures are taken

- Desktop pictures use a 1440 by 900 window at normal density. Phone pictures use a 390 by
  844 window at double density, in Playwright's mobile mode with touch.
- The browser runs in English (United States) and New York time unless a picture is about
  another language or country. Animations are turned off, except for the admin loading
  screen.
- A few pictures are taller than the window: four show the whole page, and the feedback
  dialog pictures use a taller window so the whole dialog, including its buttons, is shown.
  The window is made taller for one picture instead of stitching, because the page
  background is fixed in place and stitching would show seams.
- File names start with the flow number: `00` live site, `01` analyzer, `02` safety,
  `03` journal, `04` accounts, `05` settings, `06` languages, `07` feedback, `08` site
  states, `09` admin.

## Things the pictures show on purpose

Some pictures record real problems in the app as it was deployed. They are kept so the
documentation is accurate.

- Creating an account answers with a server error even though the account is created (the
  audit record cannot store date values); the page recovers by asking who is signed in.
- The warning button in a flagged journal entry opens the crisis dialog behind the journal
  window, so it can only be seen after closing the journal.
- The deployed admin page was written for the original server's responses, so with the
  deployed server its notice, lexicon and feedback lists stay empty, errors read
  "[object Object]", and the maintenance switch shows the wrong state after a reload.
- Settings offers twelve languages, but the account can store only English, Spanish or
  Portuguese, so saving French fails with "Validation failed".
