#!/usr/bin/env bash
# Stellt Datenbank und Medien aus der Sicherung her. Überschreibt die Zieldatenbank, deshalb nur mit ausdrücklicher Bestätigung.
# Aufruf: betrieb/wiederherstellung.sh JA-UEBERSCHREIBEN [Sicherungsstand|latest] [Löschjournal des alten Systems]
set -euo pipefail; cd "$(dirname "$0")/.."; . betrieb/gemeinsam.sh; umask 077
[ "${1:-}" = JA-UEBERSCHREIBEN ] || { sed -n '2,3p' "$0"; restic snapshots --tag momentseiten; exit 1; }
Z=$(mktemp -d "${TMPDIR:-/tmp}/restore-XXXX"); trap 'rm -rf "$Z"' EXIT; export DB_DATABASE=$DB
php artisan down || true; restic restore -q "${2:-latest}" --tag momentseiten --target "$Z"; A=$(dirname "$(find "$Z" -name datenbank.dump | head -1)"); APP=$(dirname "$A")/app
J=$DATEN/app/private/loeschjournal.csv; [ -f "$J" ] && cp "$J" "$Z/journal.csv"; [ -n "${3:-}" ] && cat "$3" >> "$Z/journal.csv"; [ -f "$APP/private/loeschjournal.csv" ] && cat "$APP/private/loeschjournal.csv" >> "$Z/journal.csv"
dropdb --if-exists --force "$DB"; createdb "$DB"; pg_restore --no-owner --exit-on-error -d "$DB" "$A/datenbank.dump"
mkdir -p "$DATEN/app/medien" "$DATEN/app/private"; [ -d "$APP/medien" ] && cp -a "$APP/medien/." "$DATEN/app/medien/"
php artisan migrate --force; [ -f "$Z/journal.csv" ] && { sort -u "$Z/journal.csv" > "$J"; cp "$J" "$Z/einmal.csv"; php artisan momentseiten:loeschungen-nachziehen --journal="$Z/einmal.csv"; }
php artisan up; echo "Wiederhergestellt. Jetzt Demo, Anmeldung und einen gedruckten QR-Code prüfen."
