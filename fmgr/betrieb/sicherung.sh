#!/usr/bin/env bash
# Tägliche Sicherung der Datenbank, verschlüsselt mit age oder gpg. Bewahrt 14 Tage auf.
# Nötig: DATABASE_URL und SICHERUNG_ZIEL, dazu SICHERUNG_EMPFAENGER (age-Schlüssel). Ohne Empfänger nur mit SICHERUNG_UNVERSCHLUESSELT=ja.
set -euo pipefail; umask 077
: "${DATABASE_URL:?fehlt}" "${SICHERUNG_ZIEL:?fehlt}"
mkdir -p "$SICHERUNG_ZIEL"; f="$SICHERUNG_ZIEL/fmgr-$(date +%Y%m%d-%H%M%S).dump"
if [ -n "${SICHERUNG_EMPFAENGER:-}" ]; then pg_dump --format=custom --no-owner "$DATABASE_URL" | age -r "$SICHERUNG_EMPFAENGER" > "$f.age.tmp"; mv "$f.age.tmp" "$f.age"; f="$f.age"
elif [ "${SICHERUNG_UNVERSCHLUESSELT:-}" = ja ]; then pg_dump --format=custom --no-owner "$DATABASE_URL" > "$f.tmp"; mv "$f.tmp" "$f"
else echo "SICHERUNG_EMPFAENGER fehlt" >&2; exit 1; fi
find "$SICHERUNG_ZIEL" -maxdepth 1 -name 'fmgr-*.dump*' -mtime +14 -delete
echo "Gesichert: $f"
