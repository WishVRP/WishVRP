#!/usr/bin/env bash
# Spielt die letzte Sicherung in eine getrennte Datenbank und einen getrennten Ordner ein und vergleicht. Berührt den laufenden Betrieb nicht.
set -euo pipefail; cd "$(dirname "$0")/.."; . betrieb/gemeinsam.sh; umask 077
Z=$(mktemp -d "${TMPDIR:-/tmp}/restore-XXXX"); T=momentseiten_restoretest; aufraeumen() { rm -rf "$Z"; dropdb --if-exists "$T"; }; trap aufraeumen EXIT
t0=$(date +%s); restic restore -q latest --tag momentseiten --target "$Z"; A=$(dirname "$(find "$Z" -name datenbank.dump | head -1)"); M=$(dirname "$A")/app/medien
dropdb --if-exists "$T"; createdb "$T"; pg_restore --no-owner --exit-on-error -d "$T" "$A/datenbank.dump"
psql -Atq -d "$T" -c "$ZAEHLEN" | diff - "$A/zahlen.txt" && echo "Datensätze stimmen: $(tr '\n' ' ' < "$A/zahlen.txt")"
n=0; f=0; while IFS='|' read -r p s; do n=$((n+1)); [ "$(sha256sum "$M/$p" 2>/dev/null | cut -d' ' -f1)" = "$s" ] || { f=$((f+1)); echo "Abweichung: $p"; }
done < <(psql -Atq -d "$T" -c "select original_path, sha256 from media where original_path is not null and status='ready' and sha256 is not null")
echo "Originale mit Prüfsumme verglichen: $n, Abweichungen: $f · Dauer: $(( $(date +%s) - t0 )) s"; [ "$f" = 0 ]
