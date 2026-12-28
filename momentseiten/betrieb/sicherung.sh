#!/usr/bin/env bash
# Verschlüsselte Sicherung von Datenbank, Medien und .env mit restic. Aufbewahrung: 30 Tage.
set -euo pipefail; cd "$(dirname "$0")/.."; . betrieb/gemeinsam.sh; umask 077
mkdir -p "$ABLAGE"; trap 'rm -f "$ABLAGE"/datenbank.dump "$ABLAGE"/zahlen.txt' EXIT
restic cat config >/dev/null 2>&1 || restic init -q
# Erst die Datenbank, dann die Medien: Jede Zeile im Abzug hat damit ihre Datei in der Sicherung.
psql -Atq -d "$DB" -c "$ZAEHLEN" > "$ABLAGE/zahlen.txt"; pg_dump -Fc --no-owner -d "$DB" -f "$ABLAGE/datenbank.dump"
ziele=("$ABLAGE" "$DATEN/app/private"); [ -d "$DATEN/app/medien" ] && ziele+=("$DATEN/app/medien"); [ -f .env ] && ziele+=("$PWD/.env")
restic backup -q --tag momentseiten "${ziele[@]}"
restic forget -q --tag momentseiten --group-by tags --keep-within 30d --prune
restic check -q; date -Is > "$DATEN/app/letzte-sicherung"; echo "Sicherung fertig: $(tr '\n' ' ' < "$ABLAGE/zahlen.txt")"
