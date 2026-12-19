# In-Tuned

In-Tuned (shown on screen as "In tuned") was a web app for noticing the feelings in a short
piece of writing. You typed up to 250 words in English, Spanish or Portuguese, and it showed how
the text divided across seven emotions (anger, disgust, fear, joy, sadness, passion and
surprise), named the strongest one, and gave a plainer description such as "Very happy" or
"Bittersweet, sad but hopeful". If the text contained self-harm language, it opened a panel with
a crisis line and an emergency number for the visitor's country. Signed-in users could keep a
private journal of their analyses with their own notes. It is a Flask and PostgreSQL app with a
plain JavaScript front end, and the emotion detection is a rule-based engine with word lists,
written in Python.

## Status

Retired in December 2026. The live site, intunedreflection.com, was taken offline. This
repository is kept as a portfolio piece: the code, these notes, and a full set of screenshots
taken just before the site went offline. The code still runs on a local computer; see
[Run it locally](#run-it-locally).

## Contents

- [What it did](#what-it-did)
- [Walkthrough](#walkthrough)
- [All screenshots](#all-screenshots)
- [Known issues](#known-issues)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project layout](#project-layout)
- [Run it locally](#run-it-locally)
- [Tests and code quality](#tests-and-code-quality)
- [Deployment history](#deployment-history)
- [Security notes](#security-notes)
- [License](#license)
- [Credits](#credits)

## What it did

### Emotion analysis

- A text box takes up to 250 words. A counter shows the count (for example "21/250 words") and
  typing stops at the limit.
- ANALYZE shows:
  - Core mixture: a bar for each of the seven emotions, adding up to 100 percent.
  - Analysis: a score for each emotion, with three decimals.
  - Results: the Dominant emotion and the Current emotion, a more specific description.
  - An emoji for the main feeling and a status line.
- Each emotion has five descriptions, from mild to strong:

| Emotion | Descriptions, mild to strong |
| --- | --- |
| Anger | Slightly irritated, Frustrated, Angry, Very angry, Furious |
| Disgust | Slightly put off, Uncomfortable, Displeased, Disgusted, Repulsed |
| Fear | Slightly uneasy, Worried, Anxious, Very anxious, Panicked |
| Joy | Slightly pleased, Content, Happy, Very happy, Overjoyed |
| Sadness | A little low, Low and tired, Heavy hearted, Very sad and heavy, Heartbroken |
| Passion | Warm affection, Affectionate, Loving, Deeply loving, Intensely in love |
| Surprise | Slightly surprised, Surprised, Very surprised, Shocked, Stunned |

- When two emotions are close, the Current emotion can be a combined description, such as
  "Bittersweet, sad but hopeful" (sadness with joy), "Hurt and angry", "Nervous excitement" or
  "Missing someone you love".
- Capital letters and repeated exclamation marks count as emphasis. "I cannot believe we
  actually won the championship. Best day ever." scores joy 3.323 (Happy); "I CANNOT BELIEVE we
  actually won the championship!!! Best day EVER!!!" scores 6.612 (Very happy).
- A text without emotional words shows "neutral".
- The detector reads English, Spanish and Portuguese, including texts that mix them. The analysis
  runs entirely on the server; no outside service is called.
- The API also returns arousal, sarcasm, humor and confidence values. The page shows only the
  confidence, as the "Barnhart rating" of a journal entry.

### Safety

- When the detector finds self-harm language, a dialog opens over the result with the title
  "Wait! You are priceless and important.", a short message, and two buttons that start a phone
  call: a crisis line and emergency services.
- The numbers come from the browser's language and region setting:

| Region | Crisis line | Emergency |
| --- | --- | --- |
| United States and Canada | 988 | 911 |
| Brazil | 188 (CVV) | 190 |
| Mexico | 800 911 2000 (Línea de la Vida) | 911 |
| Portugal | +351 213 544 545 (SOS Voz Amiga) | 112 |
| Spain | 024 | 112 |

- A browser set to a country that is not in the table is matched by its language instead:
  Spanish gets Spain's numbers, Portuguese gets Brazil's, French gets Canada's, and every other
  language gets the United States numbers.
- A journal entry saved from such a text gets a warning icon, and its warning button opens the
  crisis dialog again (see [Known issues](#known-issues)).

### Accounts

- Create an account with first name, last name, username, email and password. In production a
  password needed at least 8 characters with an upper-case letter, a lower-case letter and a
  number, and common passwords were refused.
- Sign in with email or username. After five wrong passwords the account is locked for 15
  minutes from the last failed attempt.
- Forgot password: enter the account's email, first name and last name, then choose a new
  password. No email is sent. The three details are checked only when the new password is sent;
  if they match no account, the second step shows "User not found with provided details".
- Settings, for signed-in users: dark or light theme and interface language, saved to the
  account, and account deletion (password plus two confirmation boxes; a wrong password shows
  "Password is incorrect"). The account can store only English, Spanish or Portuguese as its
  language (known issue 14). Visitors who are not signed in follow the light or dark setting of
  their device.
- An administrator could disable an account through the API; a disabled account cannot sign in.

### Journal

- Signed-in users have a "+" button next to ANALYZE that saves the latest analysis as a journal
  entry: the original text, a snapshot of the analysis and a note of their own. Entries are
  titled "Journal entry" with the date and time. Pressed before any analysis, the button only
  shows "Run an analysis before adding to journal."
- The journal lists pinned entries first, then all entries, newest first. The page shows only
  the first 20 entries in that order.
- Opening an entry shows the Dominant and Current emotion, the Barnhart rating, the original
  text, the snapshot and the note.
- An entry can be pinned, its note edited, or the entry deleted after a confirmation.
- Search, paging, statistics and export exist in the API but not on the page.

### Feedback

- After an analysis, visitors get a "Help" button and signed-in users a "?" button. Both open
  "Do not feel this analysis is accurate?", which shows the text and the analysis and asks what
  was wrong. Feedback is stored without any link to an account.
- Feedback that names a wrong emotion (for example "sadness does not fit") adjusts later analyses
  on the same server process. These adjustments live in memory and are lost when the server
  restarts.

### Languages

- The language menu offers 12 interface languages: English, Spanish, Portuguese, French, German,
  Italian, Japanese, Korean, Chinese, Arabic (laid out right to left), Hindi and Russian. A first
  visit picks one from the browser's language.
- Translated are the header, the analyzer and its results, the footer, the About and crisis
  dialogs, the maintenance page, and in the journal only the "New journal entry" dialog, the Pin
  and Unpin items and the default entry title. Sign-in, the rest of the journal, settings,
  feedback and the admin page stay in English.
- Analysis works only while the interface is English, Spanish or Portuguese; the result labels
  then appear in that language.

### Site notices and maintenance

- The admin can show one short notice under the page heading.
- Maintenance mode replaces the page with "In tuned is temporarily offline" and the admin's
  message. Only the page is hidden; the API keeps answering.
- Unknown page addresses show the home page. Unknown API addresses and missing files return a
  JSON error.

### Admin page

- The admin page, /admin, asks for an admin username and password set in the server's
  environment, shows a short "Loading admin tools." screen, then five panels:
  - Developer updates: maintenance mode on or off, with the message visitors see. Turning it on
    needs a second, developer password.
  - Notices: add a notice and choose which one is active.
  - Lexicons: upload or delete word-list files for English, Spanish or Portuguese. The files are
    stored in the database, but the detector never reads them.
  - Feedback: a count, a viewer and a download. Downloading deletes all stored feedback.
  - Admin notes: a placeholder panel.
- More admin tools exist only in the API: listing, disabling and enabling users, the audit log,
  statistics, and lexicon tools. The lookup, expand and add-word tools query Urban Dictionary and
  the Free Dictionary API. Words added with expand, add-word or add-custom change only the
  running server's word lists and are lost on restart.

## Walkthrough

These pictures follow one visit from the first analysis to the admin page. Every person and text
in them is fictional. All 112 screens are in [the screenshot gallery](docs/SCREENSHOTS.md).

### 1. Analyze a text

![Analysis of a text about finishing a thesis, with Joy at 75.5 percent and the label Very happy](docs/screenshots/01-analyzer-03-result-joy.png)

The text "I finally finished the first draft of my thesis today and I feel so proud and
relieved. Celebrating with tacos tonight!" after pressing ANALYZE. Core mixture: Joy 75.5%,
Surprise 13.1%, Passion 6.6%, Sadness 4.8%. Scores: Joy 7.216, Sadness 0.524. Results: Dominant
Joy, Current emotion Very happy, with a grinning emoji, the status "Analysis complete" and a Help
button for feedback.

### 2. Mixed feelings

![Analysis of a text about moving, with Sadness 54.3 percent, Joy 36.3 percent and the label Bittersweet, sad but hopeful](docs/screenshots/01-analyzer-04-result-mixed.png)

The text "Moving to a new city next week. I am excited about the fresh start but sad to leave my
friends behind." Core mixture: Sadness 54.3%, Joy 36.3%, Passion 9.4%. Dominant Sadness, and the
combined Current emotion "Bittersweet, sad but hopeful", with a smiling face with a tear.

### 3. Crisis support

![Crisis dialog titled Wait! You are priceless and important, with buttons for 988 and 911](docs/screenshots/02-safety-01-crisis-us.png)

Self-harm language (the repository's Portuguese test phrase "não aguento mais", "I can't take it
anymore") opens this dialog with a United States English browser: "Wait! You are priceless and
important.", a message that help is available, and the buttons "Contact suicide hotline" (988),
a red "Contact emergency services" (911) and Close. Behind it: Dominant Anger, Current emotion
Hurt and angry.

### 4. Create an account

![Create account form filled in for Marcus Bryan](docs/screenshots/04-accounts-03-register.png)

The Create account form for the demo user Marcus Bryan: first and last name, username
marcus.bryan, email marcus.bryan@example.com, and a masked password entered twice, with the hint
"At least 8 characters with uppercase, lowercase, and a number".

### 5. Save an analysis to the journal

![New journal entry dialog with the original text, an analysis snapshot and a reflection](docs/screenshots/03-journal-02-new-entry.png)

Signed in as the demo user Emma Dawson, the "+" button opens "New journal entry" for the text "I
finally fixed the leaky kitchen faucet by myself today. Small win, but I feel proud and calm."
It shows the original text, an analysis snapshot (Joy 78.5%, Dominant Joy, Current emotion Joy)
and her note "Bought a new washer for the bathroom sink too. Saturday project.", with Cancel and
SAVE.

### 6. Read an entry later

![Journal entry about moving, with Dominant Sadness and Bittersweet, sad but hopeful](docs/screenshots/03-journal-04-entry-detail.png)

The journal lists pinned entries first, then all entries newest first. The open entry, "Journal
entry 12/14/2026, 8:00:00 PM", shows Dominant Sadness, Current emotion "Bittersweet, sad but
hopeful", Barnhart rating 0.695, the original text, the snapshot (Sadness 27.0%, Joy 18.0%,
Passion 4.7%) and the note "Packing the books first. Promised everyone video calls on Fridays."

### 7. Report a wrong result

![Feedback dialog titled Do not feel this analysis is accurate?, with the text, the analysis and an empty feedback box](docs/screenshots/07-feedback-02-modal.png)

The Help button opens "Do not feel this analysis is accurate?": a note that feedback is
anonymous, the entry text, the analysis (Sadness 27.0%, Joy 18.0%, Passion 4.7%) and a required
Feedback box, with Cancel and SUBMIT.

### 8. Another language

![Spanish interface with an analysis of a Spanish text: Ira 72.8 percent, Frustrado](docs/screenshots/06-language-02-spanish.png)

The interface in Spanish ("Detector de emociones") with a Spanish text about a cancelled flight.
Core mixture: Ira (anger) 72.8%, Tristeza (sadness) 15.1%, Asco (disgust) 12.1%. Principal Ira;
Emoción actual Frustrado. The status line and the Help button stay in English.

### 9. On a phone

<img src="docs/screenshots/01-analyzer-25-mobile-home.png" alt="In tuned home page on a phone with an empty analyzer" width="390">

The home page on a phone, in one column: the header with help, settings and Log in, the heading
"Emotion detector", the empty Text box with "250 word maximum", ANALYZE, and the Core mixture
bars with every emotion at 0.0%.

### 10. Maintenance and the admin page

![Maintenance page saying In tuned is temporarily offline](docs/screenshots/08-site-03-maintenance.png)

With maintenance mode on, visitors see only a card: "In tuned is temporarily offline", the
admin's message "In tuned is getting a few upgrades. Please check back in an hour." and a thank
you for their patience.

![Admin dashboard with Developer updates, Notices, Lexicons, Feedback and Admin notes panels](docs/screenshots/09-admin-04-dashboard.png)

The admin dashboard: "Welcome, Admin", Logout, and the panels Developer updates (maintenance
status "Online" and the message), Notices, Lexicons, Feedback (a count, View Feedback and
DOWNLOAD) and Admin notes. With the deployed server the notice, lexicon and feedback lists show
as empty and the count shows 0 although four feedback entries existed (see
[Known issues](#known-issues)).

## All screenshots

[docs/SCREENSHOTS.md](docs/SCREENSHOTS.md) has all 112 pictures in ten groups (live site,
analyzer, safety, journal, accounts, settings, languages, feedback, site states and admin), each
with a caption that describes what is on screen. [docs/api-samples/](docs/api-samples/) holds
example API responses, including features that have no screen (journal search and export,
statistics, analytics, the admin user list and the audit log). The scripts that took the
pictures are in [tools/screenshots/](tools/screenshots/README.md).

## Known issues

These are the problems in the app as it was deployed at retirement. They will not be fixed.

1. Creating an account answers with a server error (HTTP 500) even though the account is
   created, because the audit record cannot store the date values. The page recovers and shows
   the new user signed in.
2. The warning button on a flagged journal entry opens the crisis dialog behind the journal
   window, so it is only seen after closing the journal. Its numbers are the ones set by the
   most recent analysis, or 988 and 911 if there was none.
3. The admin page was written for the original server's responses. With the deployed server, its
   notice, lexicon and feedback lists stay empty, the feedback count shows 0, a wrong developer
   password shows "[object Object]", and after a reload the maintenance status says "Online"
   even while maintenance is on. The on/off switch itself has no visible colours.
4. Uploaded lexicon files are stored but never used by the detector, although the admin page says
   they are.
5. The admin feedback download deletes all stored feedback as soon as the file is fetched,
   without asking first. Only a note on the page warns about it.
6. Analysis fails with "Validation failed" when the interface language is not English, Spanish
   or Portuguese. Because a first visit takes the interface language from the browser, a
   visitor whose browser was set to French, German or another of those languages could not
   analyze anything until switching to English, Spanish or Portuguese.
7. Translation is partial: the sign-in, settings, feedback and journal dialogs stay in English
   (apart from the "New journal entry" dialog), and in Spanish and Portuguese the status line
   ("Analysis complete") and the visitor's Help button stay in English.
8. In the light theme the journal list keeps a dark background with dark titles, which are
   barely readable. In Settings the word "Theme" is nearly invisible and the language list is cut
   off.
9. The message for texts too short to read ("Too little text to understand how you feel.") is
   replaced at once by "Analysis complete"; a text like "12345" shows Surprise and Stunned with
   empty bars.
10. The same analysis shows different percentages on the main page, in the journal snapshot and
    in the feedback dialog, and the snapshot's Current emotion can differ from the entry's.
11. Maintenance mode hides only the page; the API keeps working.
12. `alembic upgrade head` fails (`'Connection' object has no attribute 'dialect'`), so the
    database has to be created with the app's own `init-db` command.
13. robots.txt has a relative Sitemap line, and the sitemap lists only the home page.
14. In Settings, a theme or language picked in the dialog applies to the page at once, and
    Cancel does not undo it. Picking a language other than English, Spanish or Portuguese
    switches the page, but SAVE then fails with "Validation failed" and nothing is stored.
15. Editing the note of a journal entry checks only the new note for self-harm language. An
    entry that was flagged because of its original text loses its warning icon as soon as its
    note is edited.

## Tech stack

- Backend: Python and Flask 3.1 (an app factory with blueprints), served by gunicorn, with
  Flask-Limiter, Flask-CORS, Flask-WTF and email-validator. Flask-Caching is set up but not used.
- Database: PostgreSQL through psycopg 3 and psycopg_pool, with hand-written SQL and no ORM.
  PostgreSQL is required; the SQLite fallback in the configuration does not work.
- Emotion detection: the `detector/` package, plain Python rules and word lists for English,
  Spanish and Portuguese, plus safety patterns for self-harm language.
- Front end: one HTML page with plain JavaScript and CSS (`client/index.html`, `main.js`,
  `styles.css`) and a separate admin page (`admin.html`, `admin.js`). The Inter typeface comes
  from Google Fonts.
- Hosting, 2025 to 2026: a Docker image (python:3.13-slim with tini and gunicorn) on Railway,
  with a PostgreSQL database.
- Tooling: pytest, Black, Ruff, mypy, Bandit and pip-audit in a GitHub Actions workflow. Alembic
  migrations are present but do not run.

## Architecture

- `wsgi.py` builds the app with `create_app()` from the `app/` package. Production ran
  `gunicorn wsgi:application`.
- Blueprints in `app/blueprints/` handle the routes. Services in `app/services/` wrap the
  detector and the lexicon tools. Repositories in `app/db/repositories/` run SQL through a
  psycopg connection pool.
- Sign-in uses Flask's signed session cookie; there is no session table.
- The page and the admin page call a JSON API. Every response is either
  `{"ok": true, "data": ...}` or `{"ok": false, "error": {"code": ..., "message": ...}}`.
- `server.py` (started through `main.py`) is the original single-file version of the server. It
  is kept for reference and was not what production ran. The admin page's JavaScript still
  expects its responses, which causes known issue 3.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) describes the layers, the database tables, the
detector's output and the security setup in more detail.

### API overview

| Area | Endpoints |
| --- | --- |
| Analysis | `POST /api/analyze` |
| Accounts | `POST /api/auth/register`, `/login`, `/logout`, `/update-settings`, `/reset-password`, `/change-password`; `GET /api/auth/me` |
| Journal | `GET` and `POST /api/journals` (the list takes `search`, `page` and `per_page`); `GET`, `PUT` and `DELETE /api/journals/<id>`; `POST /api/journals/<id>/pin`; `GET /api/journals/stats` and `/export` |
| Profile | `GET` and `PUT /api/users/profile`; `PUT /api/users/email`; `DELETE /api/users/account`; `GET /api/users/stats` and `/export` |
| Analytics | `GET /api/analytics/emotions`, `/activity` and `/insights` |
| Feedback | `POST /api/feedback` |
| Site | `GET /api/site-state`, `/api/health`, `/api/version`, `/robots.txt` and `/sitemap.xml` |
| Admin | Under `/api/admin`: `login`, `logout`, `site-state`, `maintenance`, `notices`, `notices/<id>`, `feedback`, `feedback/download`, `feedback/delete`, `audit-log`, `users`, `users/<id>/disable`, `users/<id>/enable` and `stats` |
| Lexicons (admin) | Under `/api/admin/lexicons`: the file list, `upload`, `<id>` (delete), `stats`, `lookup`, `expand`, `add-word` and `add-custom` |

Example requests and responses are in [docs/api-samples/](docs/api-samples/).

## Project layout

- `app/`: the Flask application: blueprints, repositories, services, configuration and command
  line commands such as `init-db`.
- `detector/`: the emotion detection engine, its word lists and the response formatter.
- `client/`: the web page, the admin page, styles and icons. `client/js/` and the two extra
  stylesheets in `client/css/` are unused prototypes; the page never loads them.
- `migrations/`: Alembic migrations, which do not run (known issue 12).
- `tests/`: pytest tests, which need a PostgreSQL test database.
- `docs/`: architecture notes, the screenshot gallery and API samples.
- `tools/screenshots/`: scripts that run the app locally with fictional data and take the
  screenshots.
- `wsgi.py`: the entry point production used.
- `server.py` and `main.py`: the original single-file server, kept for reference.
- `Dockerfile` and `entrypoint.sh`: the container used for hosting. `docker-compose.yml` runs the
  same container locally with PostgreSQL and Redis. `start.sh` is an older start script that the
  container does not use.

## Run it locally

This is the recipe used for the screenshots in December 2026. It needs Python 3.11 and a local
PostgreSQL server, and it creates a database named `intuned_demo`. Run it from the repository
root, and replace `/path/to/private-folder` with a folder outside the repository.

```sh
# Python environment
python3.11 -m venv .venv
.venv/bin/pip install -r requirements.txt

# Local settings and random passwords, kept outside the repository
PRIVATE=/path/to/private-folder
mkdir -p "$PRIVATE" && chmod 700 "$PRIVATE"
python3 tools/screenshots/make_local_env.py --out-dir "$PRIVATE"

# A fresh database, with tables made by the app's own command
# (to start over, run dropdb intuned_demo first; that deletes its data)
createdb intuned_demo
(set -a; . "$PRIVATE/local.env"; set +a; .venv/bin/flask --app wsgi:application init-db)

# Start the app on http://127.0.0.1:5055 (Ctrl+C stops it)
INTUNED_PRIVATE_DIR="$PRIVATE" tools/screenshots/serve_local.sh modular
```

To add the fictional demo user Emma Dawson and her journal, run this in a second terminal while
the app is running:

```sh
INTUNED_PRIVATE_DIR="$PRIVATE" .venv/bin/python tools/screenshots/seed_demo.py seed
```

Notes:

- `make_local_env.py` writes `local.env` (the database address, development settings, a random
  `SECRET_KEY` and the admin username `admin`) and `local-credentials.txt` (random passwords for
  the admin, the developer switch and the demo users). Both are readable only by you and are
  never overwritten. The admin page is at http://127.0.0.1:5055/admin.
- `serve_local.sh` runs gunicorn with the same entry point as production, `wsgi:application`,
  and refuses to start unless the database is `intuned_demo`.
- Keep development settings locally. With `APP_ENV=production` the session cookie is marked
  Secure, and signing in does not work over plain http.
- `DATABASE_URL` must point at PostgreSQL.
- To configure the app by hand: the Python code reads `DATABASE_URL`, `SECRET_KEY`, `APP_ENV`
  (or `FLASK_ENV`), `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DEV_PASSWORD`, `RATELIMIT_ENABLED`,
  `REDIS_URL`, `CORS_ORIGINS`, `SITE_URL`, `LOG_LEVEL`, `DATABASE_POOL_SIZE` and, for tests,
  `TEST_DATABASE_URL`. The container scripts also read `PORT`, gunicorn settings such as
  `WEB_CONCURRENCY`, `THREADS` and `TIMEOUT`, and `RUN_MIGRATIONS`. The other variables in
  `.env.example` (such as `SESSION_LIFETIME`, `MAX_LOGIN_ATTEMPTS`, `SENTRY_DSN` and
  `RAPIDAPI_KEY`) and the `ADMIN_PASSWORD_HASH` and `DEV_PASSWORD_HASH` variables in
  `docker-compose.yml` are not used.
- [tools/screenshots/README.md](tools/screenshots/README.md) explains how to take all the
  screenshots and API samples again.

## Tests and code quality

- `tests/` has 58 pytest tests: 17 for accounts, 16 for the detector, 15 for the journal, 5 for
  feedback and 5 for the site routes. Every test needs a PostgreSQL test database
  (`TEST_DATABASE_URL`, default `postgresql://localhost:5432/intuned_test`). The shared fixtures
  create the tables and empty the users, journals, feedback and audit_log tables after each test,
  so never point it at a database you want to keep.
- The GitHub Actions workflow (`.github/workflows/ci.yml`) runs Black, Ruff, mypy, Bandit,
  pip-audit and Safety, then `alembic upgrade head` and the tests with a 70 percent coverage
  requirement.
- That workflow was already failing when the project was reviewed in October 2026: on Black
  formatting, on mypy type checks, on Bandit (it flags the `/tmp/uploads` path in
  `app/config.py`) and on the migration step, which stops the test step from running. In that
  review the account and journal tests also hung on a database lock taken by the fixtures'
  cleanup.
- A local check in December 2026 with the current releases of the tools: Black would reformat 17
  files, Ruff reports 396 findings, and mypy reports 141 errors in 22 files.
- The tests were not run again for the retirement. The screenshots are the most complete record
  of how the app behaved at the end.

## Deployment history

- The repository's history starts in November 2025. The app ran on Railway in 2025 and 2026 at
  intunedreflection.com and was retired in December 2026.
- Railway built the `Dockerfile`: a python:3.13-slim image with tini as the first process.
  `entrypoint.sh` checks that `DATABASE_URL` is set, that the database answers and that the app
  imports, runs Alembic only when `RUN_MIGRATIONS=1`, and then starts gunicorn with threaded
  workers serving `wsgi:application`. The image's health check calls `/api/health`.
- The last change to the application was a dependency security update on 2026-10-23 (Flask,
  gunicorn, python-dotenv and Flask-CORS).
- On 2026-12-18, shortly before it went offline, the live site served the same front-end files
  as this repository and answered with the production settings (HSTS and rate-limit headers).
  Its answers for a few public addresses are saved in `docs/api-samples/live-*`.

## Security notes

This describes the code as it was at retirement, for the record. The app is no longer online.

What the code does:

- Passwords are stored as Werkzeug password hashes.
- Sign-in uses Flask's signed session cookie, `intuned_session`: HttpOnly, SameSite=Lax, Secure
  in staging and production, and valid for 7 days.
- After five wrong passwords an account is locked for 15 minutes from the last failed attempt.
- Every response has a Content-Security-Policy and the headers X-Content-Type-Options: nosniff,
  X-Frame-Options: DENY, X-XSS-Protection and Referrer-Policy. Production adds
  Strict-Transport-Security.
- Values are passed to SQL as parameters.
- Sign-ins, failed sign-ins, account and journal changes and admin actions are written to an
  audit log with the client address and a request ID.
- In staging and production the logs are JSON, with passwords, tokens and secrets redacted.
- Feedback is stored without any link to an account, and the detector makes no network calls.

Weak points, known at retirement:

- Password reset asks only for the account's email, first name and last name. Anyone who knew
  those three facts could set a new password.
- The admin and developer passwords are plain values in the server's environment, compared as
  plain text. The `create-admin` and `create-dev-password` commands print hashes that nothing
  reads.
- The API is exempt from CSRF tokens. It relies on the SameSite=Lax cookie and JSON requests.
- The per-route rate limits in the code never take effect. Only Flask-Limiter's default applies:
  200 requests per day and 50 per hour for each route and client address, when rate limiting is
  on, as it is in staging and production.
- The Content-Security-Policy allows inline scripts (`'unsafe-inline'`).
- Maintenance mode hides only the page; the API stays open.
- The configuration has a built-in fallback `SECRET_KEY`. The check that rejects it in production
  is never called, and the start-up script only warns when `SECRET_KEY` is missing.
- The dependencies were last updated on 2026-10-23 and are no longer maintained.

## License

The LICENSE file contains the text of the Apache License 2.0, but its copyright line still has
the template placeholders ("[yyyy] [name of copyright owner]"). `pyproject.toml` says MIT, and
so did earlier versions of this README. The two have not been reconciled.

## Credits

- Flask, Werkzeug, Flask-Limiter, Flask-CORS, Flask-WTF and Flask-Caching
- PostgreSQL and psycopg
- gunicorn
- Railway, which hosted the app from 2025 to 2026
- The Inter typeface, through Google Fonts
- Urban Dictionary and the Free Dictionary API, used by the admin word lookup tools
- The crisis services the app pointed people to: the 988 Suicide and Crisis Lifeline, CVV in
  Brazil, Línea de la Vida in Mexico, SOS Voz Amiga in Portugal and the 024 line in Spain
