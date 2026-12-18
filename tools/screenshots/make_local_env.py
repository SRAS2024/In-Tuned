#!/usr/bin/env python3
"""Create the two private files the local screenshot run needs.

    python3 tools/screenshots/make_local_env.py --out-dir /some/private/folder

Writes, with permissions 600 (owner read/write only):

  local.env              settings for the local server (database URL, random
                         SECRET_KEY, development mode, rate limits off)
  local-credentials.txt  random passwords for the local admin, the developer
                         switch and the two fictional demo users

Every value is random and only valid for a throw-away local database. Keep the
folder outside the repository, never commit it, and never paste the passwords
into documentation or screenshots. Existing files are never overwritten.
"""

from __future__ import annotations

import argparse
import os
import secrets
import string
import sys

# validate_password_strength() rejects passwords that start with words such as
# "password", "admin", "qwerty", "letmein", "welcome", "monkey", "dragon" or
# "master", so the first letter is drawn from letters none of them start with.
FIRST_LETTERS = "BCEFGHJKNRSTUVXYZ"


def random_password() -> str:
    """Uppercase + 14 random URL-safe characters + digit + lowercase."""
    middle = secrets.token_urlsafe(16)[:14]
    return (
        secrets.choice(FIRST_LETTERS)
        + middle
        + secrets.choice(string.digits)
        + secrets.choice(string.ascii_lowercase)
    )


def write_private(path: str, text: str) -> None:
    if os.path.exists(path):
        sys.exit(f"Refusing to overwrite {path}; delete it first if you want new values.")
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as handle:
        handle.write(text)
    os.chmod(path, 0o600)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out-dir", required=True, help="private folder outside the repository")
    parser.add_argument(
        "--database-url",
        default="postgresql://localhost:5432/intuned_demo",
        help="local scratch database (default: %(default)s)",
    )
    args = parser.parse_args()

    out_dir = os.path.abspath(args.out_dir)
    os.makedirs(out_dir, mode=0o700, exist_ok=True)

    env_text = "\n".join(
        [
            "# Local, throw-away settings for the In-Tuned screenshot run.",
            f"DATABASE_URL={args.database_url}",
            "APP_ENV=development",
            "FLASK_ENV=development",
            f"SECRET_KEY={secrets.token_hex(32)}",
            "ADMIN_USERNAME=admin",
            "RATELIMIT_ENABLED=false",
            "LOG_LEVEL=WARNING",
            "",
        ]
    )
    creds_text = "\n".join(
        [
            "# Random local-only passwords for the In-Tuned screenshot run. Never publish.",
            f"ADMIN_PASSWORD={random_password()}",
            f"DEV_PASSWORD={random_password()}",
            f"EMMA_PASSWORD={random_password()}",
            f"EMMA_ALT_PASSWORD={random_password()}",
            f"MARCUS_PASSWORD={random_password()}",
            f"MARCUS_RESET_PASSWORD={random_password()}",
            "",
        ]
    )

    write_private(os.path.join(out_dir, "local.env"), env_text)
    write_private(os.path.join(out_dir, "local-credentials.txt"), creds_text)
    print(f"Wrote local.env and local-credentials.txt to {out_dir} (mode 600).")


if __name__ == "__main__":
    main()
