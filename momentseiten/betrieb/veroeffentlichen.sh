#!/usr/bin/env bash
# Neue Version ausrollen oder zurückgehen. Aufruf auf dem Server als Benutzer momentseiten:
#   betrieb/veroeffentlichen.sh <Repository> <Tag oder Commit>   ·   betrieb/veroeffentlichen.sh zurueck
set -euo pipefail; B=${BASIS:-/srv/momentseiten}; G=$B/gemeinsam; URL=${PRUEFADRESSE:-http://127.0.0.1/up}; NEULADEN=${NEULADEN:-sudo systemctl reload php8.3-fpm}
umschalten() { ln -sfn "$1" "$B/neu" && mv -T "$B/neu" "$B/current"; (cd "$1" && php artisan queue:restart -q); $NEULADEN; }
gesund() { for _ in 1 2 3 4 5; do curl -fsSkLo /dev/null --max-time 10 "$URL" && return 0; sleep 1; done; return 1; }
if [ "${1:-}" = zurueck ]; then
    J=$(readlink -f "$B/current"); V=$(find "$B/versionen" -mindepth 1 -maxdepth 1 -type d ! -name '*.defekt' | sort | grep -B1 -Fx "$J" | head -1)
    [ -n "$V" ] && [ "$V" != "$J" ] || { echo "Keine ältere Version vorhanden."; exit 1; }
    umschalten "$V"; gesund && echo "Zurück auf $(basename "$V")"; exit
fi
[ $# = 2 ] || { sed -n '2,3p' "$0"; exit 1; }
V=$B/versionen/$(date +%Y%m%d-%H%M%S); Q=$(mktemp -d); trap 'rm -rf "$Q"' EXIT
git clone -q "$1" "$Q"; git -C "$Q" checkout -q "$2"; mkdir -p "$B/versionen"; cp -a "$Q/${UNTERORDNER:-momentseiten}" "$V"; echo "$2" > "$V/VERSION"
rm -rf "$V/storage"; ln -s "$G/storage" "$V/storage"; ln -s "$G/.env" "$V/.env"; cd "$V"
composer install -q --no-dev --optimize-autoloader --no-interaction; npm ci --silent --ignore-scripts; npm run build >/dev/null; rm -rf node_modules
[ ! -e "$B/current" ] || betrieb/sicherung.sh
php artisan migrate --force; php artisan db:seed --class=StammdatenSeeder --force; php artisan inhalte:sync; php artisan config:cache -q; php artisan route:cache -q; php artisan view:cache -q
A=$(readlink -f "$B/current" || true); umschalten "$V"
if ! gesund; then echo "Prüfung fehlgeschlagen."; [ -d "$A" ] && [ "$A" != "$V" ] && { umschalten "$A"; echo "Zurück auf $(basename "$A")."; }; mv "$V" "$V.defekt"; exit 1; fi
find "$B/versionen" -mindepth 1 -maxdepth 1 -type d | sort -r | grep -vFx "$V" | tail -n +5 | xargs -r rm -rf
echo "Live: $(basename "$V") ($2)"
