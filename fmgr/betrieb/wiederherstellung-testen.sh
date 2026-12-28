#!/usr/bin/env bash
# Spielt eine (entschlüsselte) Sicherung in eine leere Testdatenbank ein und vergleicht Zeilenzahlen mit dem Original.
# Aufruf: DATABASE_URL=... TEST_DATABASE_URL=... betrieb/wiederherstellung-testen.sh datei.dump
set -euo pipefail
: "${DATABASE_URL:?fehlt}" "${TEST_DATABASE_URL:?fehlt}" "${1:?Sicherungsdatei fehlt}"
case "$TEST_DATABASE_URL" in *_test|*_restore) ;; *) echo "Ziel muss auf _test oder _restore enden" >&2; exit 1;; esac
[ "$DATABASE_URL" != "$TEST_DATABASE_URL" ] || exit 1
psql -q "$TEST_DATABASE_URL" -c 'drop schema public cascade; create schema public;' 2>/dev/null
pg_restore --no-owner --exit-on-error -d "$TEST_DATABASE_URL" "$1"
fehler=0
for t in $(psql -At "$DATABASE_URL" -c "select tablename from pg_tables where schemaname='public' order by 1"); do
  a=$(psql -At "$DATABASE_URL" -c "select count(*) from \"$t\""); b=$(psql -At "$TEST_DATABASE_URL" -c "select count(*) from \"$t\"")
  [ "$a" = "$b" ] || { echo "Abweichung in $t: $a / $b"; fehler=1; }
done
[ $fehler = 0 ] && echo "Wiederherstellung geprüft: alle Tabellen stimmen überein"; exit $fehler
