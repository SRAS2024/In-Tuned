# Architecture Overview

This document describes the architecture of the In-Tuned application as it was when it was
retired in December 2026. Production ran the `app/` package through `wsgi:application`.
`server.py` (started through `main.py`) is the original single-file server, kept in the
repository for reference.

## System Architecture

The diagram below is drawn with text characters. The same layers are described in words in
[Layer Responsibilities](#layer-responsibilities).

```
┌────────────────────────────────────────────────────────────────────┐
│ Client (browser)                                                   │
│   Web page:   client/index.html, main.js, styles.css               │
│   Admin page: client/admin.html, admin.js                          │
└──────────────────────────────────┬─────────────────────────────────┘
                                   │ JSON API under /api, signed session cookie
                                   ▼
┌──────────────────────────────────┴─────────────────────────────────┐
│ Flask application: app/, run by gunicorn as wsgi:application       │
│   On every request: request ID and logging, security headers,      │
│   Flask-Limiter default limit, CSRFProtect (API blueprints         │
│   exempt)                                                          │
│   Blueprints:   auth, entries, detector, feedback, users,          │
│                 analytics, admin, lexicon, site                    │
│   Services:     detector_service, lexicon_service                  │
│   Detector:     detector/ (rules and word lists, in process)       │
│   Repositories: User, Journal, Site, Feedback, Lexicon, Audit      │
└──────────────────────────────────┬─────────────────────────────────┘
                                   │ SQL through a psycopg_pool connection pool
                                   ▼
┌──────────────────────────────────┴─────────────────────────────────┐
│ PostgreSQL                                                         │
│   users, journals, notices, site_settings, lexicon_files,          │
│   feedback, audit_log                                              │
│ Redis (optional): Flask-Limiter counters only (REDIS_URL)          │
└────────────────────────────────────────────────────────────────────┘
```

## Layer Responsibilities

### 1. Client Layer
- **Web page**: a single page in plain JavaScript (`client/index.html`, `client/main.js`,
  `client/styles.css`) for visitors and signed-in users
- **Admin page**: `client/admin.html` and `client/admin.js`, for the site administrator. Its
  JavaScript was written for the responses of the original `server.py`, so with the `app/`
  package several of its lists stay empty
- Both talk to the backend through the JSON API. `client/js/` and the extra stylesheets in
  `client/css/` are unused prototypes that the page never loads

### 2. Request Handling
These run inside the Flask application as extensions and request hooks; there is no separate
gateway.
- **Rate Limiting**: Flask-Limiter applies one default limit, 200 requests per day and 50 per
  hour for each route and client address, when `RATELIMIT_ENABLED` is on (the default in staging
  and production). Counters are kept in memory, or in Redis when `REDIS_URL` is set. The
  per-route `@rate_limit` decorators in the blueprints never block anything, because their
  counters are kept on `flask.g`, which starts empty for every request
- **CSRF Protection**: Flask-WTF's CSRFProtect is set up, but every API blueprint is exempt. The
  API relies on the SameSite=Lax session cookie and JSON request bodies instead
- **Security Headers**: CSP, X-Content-Type-Options, X-Frame-Options, X-XSS-Protection and
  Referrer-Policy on every response; HSTS in production
- **Request Tracing**: every response carries an `X-Request-ID`, taken from the request or newly
  generated, and the same ID is written into the logs

### 3. Application Layer

#### Blueprints (Route Handlers)
Each blueprint handles a specific domain:
- `auth` (`/api/auth`): registration, login, logout, current user, settings, password reset and
  password change
- `admin` (`/api/admin`): admin login and logout, site state, maintenance, notices, feedback
  (view, download, delete), users (list, disable, enable), audit log and statistics
- `entries` (`/api/journals`): journal entries (create, read, update, delete), pinning, search
  and paging, statistics and export
- `detector` (`/api/analyze`): emotion analysis
- `lexicon` (`/api/admin/lexicons`): lexicon files (list, upload, delete), statistics, and word
  lookup, expansion and additions
- `feedback` (`/api/feedback`): anonymous feedback about an analysis
- `users` (`/api/users`): profile, email change, account deletion, statistics and export
- `analytics` (`/api/analytics`): emotion trends, activity and insights for the signed-in user
- `site`: the web page and the admin page, site state, health checks, version info,
  `robots.txt` and `sitemap.xml`

#### Services (Business Logic)
The services are modules of functions, not classes:
- `app/services/detector_service.py`: wraps the emotion detection engine (`analyze_emotion`),
  the keyword check that flags journal entries (`detect_self_harm_flag`), the crisis level and
  detector information
- `app/services/lexicon_service.py`: word lookups and lexicon expansion through Urban Dictionary
  and the Free Dictionary API, and custom words. Only the admin `lexicon` endpoints use it, and
  the words it adds change only the running server's word lists, so they are lost on restart

### 4. Repository Layer (Data Access)
Implements the Repository pattern for clean data access:
- `UserRepository`: users, password hashes, sign-in lockout, preferences, disabling and enabling
- `JournalRepository`: journal entries, pinning, search, statistics and export
- `SiteRepository`: maintenance settings and notices
- `FeedbackRepository`: feedback storage, export and deletion
- `LexiconRepository`: uploaded lexicon files. They are stored only; the detector never reads them
- `AuditRepository`: audit log for security, account, journal and admin events

### 5. Data Layer
- **PostgreSQL**: the only data store, reached through psycopg 3 with a `psycopg_pool`
  connection pool. A request uses one pooled connection, which is rolled back if anything is
  left uncommitted and returned to the pool when the request ends
- **Redis**: optional, used only to store Flask-Limiter counters when `REDIS_URL` is set
- Flask-Caching is set up with the in-process "simple" cache, but nothing uses it

## Key Design Patterns

### Application Factory
```python
def create_app(config_name: Optional[str] = None) -> Flask:
    config = get_config(config_name)
    app = Flask(
        __name__,
        static_folder="../client",
        static_url_path="",
        template_folder="../templates",
    )
    app.config.from_object(config)
    setup_logging(app)
    init_extensions(app)
    register_blueprints(app)
    register_error_handlers(app)
    register_cli_commands(app)
    return app
```

`wsgi.py` calls `create_app()` once. The configuration is chosen by `APP_ENV` (or `FLASK_ENV`)
and defaults to development.

### Repository Pattern
```python
class BaseRepository(Generic[T]):
    def find_by_id(self, id) -> Optional[Dict]
    def find_all(self, limit=100, offset=0, order_by=None, order_dir="ASC") -> List[Dict]
    def find_by(self, conditions, limit=None, offset=0, order_by=None, order_dir="ASC") -> List[Dict]
    def find_one_by(self, conditions) -> Optional[Dict]
    def count(self, conditions=None) -> int
    def exists(self, conditions) -> bool
    def create(self, data: Dict) -> Dict
    def update(self, id, data: Dict) -> Optional[Dict]
    def delete(self, id) -> bool
    def delete_by(self, conditions) -> int
    def paginate(self, page=1, per_page=20, conditions=None, order_by=None, order_dir="DESC")
        -> Tuple[List, int, int]  # items, total count, total pages
```

### Transaction Management
Each repository method that writes commits its own change, and anything left uncommitted is
rolled back when the request ends. `app/db/transaction.py` also provides a `@transactional`
decorator and `Transaction` and `Savepoint` context managers for grouping several writes, but
no route uses them. The decorator's own example:

```python
@transactional
def create_user_with_profile(user_data, profile_data):
    user = user_repository.create(user_data)
    profile_repository.create(user.id, profile_data)
    return user
```

### Validation Schema
```python
CREATE_JOURNAL_SCHEMA = ValidationSchema(
    fields=[
        text_field("title", min_length=1, max_length=200),
        text_field("source_text", required=False, max_length=10000),
        FieldValidator(name="analysis_json", field_type=dict, required=False),
        text_field("journal_text", required=False, max_length=50000),
    ]
)

@entries_bp.route("", methods=["POST"])
@require_login
@validate_request(CREATE_JOURNAL_SCHEMA)
def create_journal(validated_data: dict):
    # Request is already validated
    ...
```

## Security Architecture

### Authentication Flow
```
1. User submits an email or username and a password
2. Account lookup; an unknown account is answered "Invalid credentials" and audited
3. Account lockout check (5 failed attempts = locked for 15 minutes after the last one)
4. Disabled account check
5. Password verification with Werkzeug's check_password_hash
   (a failure increments the failed-attempt counter)
6. Failed-attempt counter reset; user id stored in the signed session cookie
   (HttpOnly, SameSite=Lax, Secure in staging and production, 7 days)
7. Audit log entry
```

No working rate limit is applied to sign-in beyond Flask-Limiter's default limit (see
[Request Handling](#2-request-handling)).

### Authorization Model
```python
ROLES = {
    "user": {READ_OWN_PROFILE, UPDATE_OWN_PROFILE, DELETE_OWN_ACCOUNT, CREATE_JOURNAL,
             READ_OWN_JOURNALS, UPDATE_OWN_JOURNALS, DELETE_OWN_JOURNALS,
             USE_DETECTOR, SUBMIT_FEEDBACK},
    "admin": {every user permission, plus MANAGE_USERS, MANAGE_SITE, MANAGE_LEXICON,
              VIEW_FEEDBACK, VIEW_AUDIT_LOG, MAINTENANCE_MODE},
}
```

These roles and the `require_permission` decorator are defined in `app/utils/security.py` but
not used by any route. In practice:
- User routes use `@require_login`, which needs a `user_id` in the session.
- Admin routes use `@require_admin`, which needs `is_admin` in the session. It is set by the
  admin login, which compares `ADMIN_USERNAME` and `ADMIN_PASSWORD` from the environment as plain
  text. Turning maintenance mode on also needs `DEV_PASSWORD`, compared the same way.
- The `role` column in the `users` table is not used to grant admin access.

### Security Headers
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; ...
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload   (production only)
```

## Emotion Detection Engine

The emotion detector (`detector/detector.py`, version v31-espt-meta-db) analyzes text inside the
server process using:
1. **Lexicon-based analysis**: word lists and phrase rules for each emotion
   (`detector/lexicons/`), with extra lists merged at start-up (`detector/enhanced_init.py`)
2. **Multi-language support**: English, Spanish and Portuguese, including mixed text
3. **Emphasis and context signals**: capital letters, repeated punctuation, emoji, negation and
   hedging adjust the scores
4. **Self-harm detection**: safety patterns (`detector/lexicons/safety.py`) set a risk level and
   pick a regional crisis line
5. **Formatting**: `detector/formatter.py` builds the response, with labels in English, Spanish
   or Portuguese

External sources (Urban Dictionary and the Free Dictionary API, in `detector/external_lexicon.py`)
are used only by the admin lexicon endpoints, never during an analysis.

Output format (`data` of `POST /api/analyze`, shortened; a full example is in
[api-samples/analyze.json](api-samples/analyze.json)):
```json
{
  "coreMixture": [
    {"id": "joy", "label": "Joy", "labelLocalized": "Joy", "emoji": "😄",
     "percent": 68.056, "percentDisplay": "68.1"}
  ],
  "analysis": [
    {"id": "joy", "label": "Joy", "labelLocalized": "Joy", "emoji": "😄",
     "mixture": 0.680558, "score": 6.6124, "scoreDisplay": "6.612"}
  ],
  "results": {
    "dominant": {"emotionId": "joy", "labelLocalized": "Joy", "percent": 68.056, "score": 6.6124},
    "current": {"emotionId": "joy", "nuancedLabelLocalized": "Very happy",
                "intensityBucket": "high", "percent": 68.056, "score": 6.6124}
  },
  "metrics": {"arousal": 0.85, "confidence": 0.901, "sarcasm": 0.0, "humor": 0.1,
              "globalIntensity": 0.6806, "mixtureProfile": {"mixtureType": "pure"}},
  "risk": {
    "level": "none", "score": 0.0, "reason": "",
    "hotline": {"number": "988", "label": "988 Suicide & Crisis Lifeline",
                "regionCode": "US", "regionName": "United States", "url": "https://988lifeline.org"}
  },
  "languageGuess": {"en": 1.0, "es": 0.0, "pt": 0.0, "unknown": 0.0},
  "locale": "en",
  "emotionOrder": ["anger", "disgust", "fear", "joy", "sadness", "passion", "surprise"],
  "meta": {"...": "detailed detector signals"},
  "text": "I CANNOT BELIEVE we actually won the championship!!! Best day EVER!!!"
}
```

The page opens the crisis dialog whenever `risk.level` is not `"none"`. Journal entries get
their warning flag (`has_self_harm_flag`) from a separate keyword check
(`detect_self_harm_flag`): when an entry is saved, of its original text and its note; when the
note is edited, of the new note only, so an edit can clear the flag (known issue 15 in the
README).

## Database Schema

### Core Tables
The tables are created by `flask --app wsgi:application init-db` (`app/cli.py`). The Alembic
migrations in `migrations/` describe the same tables, but `alembic upgrade head` fails on this
code base.

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    preferred_language TEXT DEFAULT 'en',
    preferred_theme TEXT DEFAULT 'dark',
    is_active BOOLEAN DEFAULT TRUE,
    role TEXT DEFAULT 'user',
    failed_login_attempts INTEGER DEFAULT 0,
    last_failed_login TIMESTAMPTZ,
    last_login TIMESTAMPTZ,
    disabled_at TIMESTAMPTZ,
    disabled_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Journals table (indexed on user_id, created_at, and user_id with is_pinned)
CREATE TABLE journals (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    source_text TEXT,
    analysis_json JSONB,
    journal_text TEXT,
    is_pinned BOOLEAN DEFAULT FALSE,
    has_self_harm_flag BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Site notices
CREATE TABLE notices (
    id SERIAL PRIMARY KEY,
    text TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Site settings (a single row with id 1)
CREATE TABLE site_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
    maintenance_message TEXT,
    CONSTRAINT single_row CHECK (id = 1)
);

-- Uploaded lexicon files
CREATE TABLE lexicon_files (
    id SERIAL PRIMARY KEY,
    language TEXT NOT NULL,
    filename TEXT NOT NULL,
    content_type TEXT,
    data BYTEA,
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Anonymous feedback (no user id)
CREATE TABLE feedback (
    id SERIAL PRIMARY KEY,
    entry_text TEXT NOT NULL,
    analysis_json JSONB,
    feedback_text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit log table
CREATE TABLE audit_log (
    id SERIAL PRIMARY KEY,
    actor_id INTEGER,
    actor_type TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    before_state JSONB,
    after_state JSONB,
    ip_address TEXT,
    user_agent TEXT,
    request_id TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

There is no sessions table: sessions live in Flask's signed cookie.

## Configuration Management

### Environment-Specific Configs
```
BaseConfig              # Shared settings
├── DevelopmentConfig   # Debug mode, rate limiting off, text logs
├── StagingConfig       # Secure cookies, rate limiting on, JSON logs
├── ProductionConfig    # Secure cookies, rate limiting on, stricter password rules,
│                       # HSTS, JSON logs
└── TestingConfig       # PostgreSQL test database from TEST_DATABASE_URL
```

### Required Environment Variables
```bash
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SECRET_KEY=<32+ random characters>
APP_ENV=production
ADMIN_USERNAME=<admin username>
ADMIN_PASSWORD=<admin password, compared as plain text>
DEV_PASSWORD=<password for turning maintenance on, compared as plain text>
```

`create-admin` and `create-dev-password` in `app/cli.py` only print password hashes; nothing
reads them, and the `ADMIN_PASSWORD_HASH` and `DEV_PASSWORD_HASH` variables in
`docker-compose.yml` are ignored. If `SECRET_KEY` is missing, the app falls back to a built-in
default: the check that rejects it in production is never called, and `entrypoint.sh` only
prints a warning.

## Deployment Architecture

### Production Setup
```
Railway service, built from the Dockerfile
  python:3.13-slim image, tini as PID 1
  entrypoint.sh: checks DATABASE_URL, database connection and app import;
                 runs Alembic only when RUN_MIGRATIONS=1
  gunicorn wsgi:application, gthread workers
    (WEB_CONCURRENCY workers, default 4; THREADS per worker, default 2)
  Docker health check: GET /api/health
        │
        ▼
PostgreSQL database
```

gunicorn served plain HTTP on the port Railway provided (`PORT`); Railway provided HTTPS in
front of it.

### Scaling Considerations
The app ran as a single service with one PostgreSQL database. The repository has no
configuration for a load balancer, read replicas or a CDN, and Redis was only an option for
rate-limit counters.

## Monitoring & Observability

### Logging
- Structured JSON logs in staging and production, plain text logs in development
- Request ID tracing across all log entries
- Sensitive data redaction (passwords, tokens, secrets)

### Health Checks
```
GET /api/health
{
  "ok": true,
  "data": {
    "status": "healthy",
    "database": "connected",
    "version": "2.0.0"
  }
}
```

When the database check fails, the status is "unhealthy", the database "disconnected", and the
HTTP status 503.

### Metrics
No metrics were collected before the app was retired.
