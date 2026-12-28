#!/usr/bin/env bash
# Lokale Einrichtung. Mit "docker compose up -d" laufen Datenbank, Speicher und Testpostfach; ein eigenes PostgreSQL geht auch.
set -euo pipefail; cd "$(dirname "$0")/.."
fehlt=(); for p in php composer node npm psql convert heif-convert ffmpeg ffprobe exiftool zbarimg clamscan; do command -v "$p" >/dev/null || fehlt+=("$p"); done
if [ ${#fehlt[@]} -gt 0 ]; then echo "Es fehlt: ${fehlt[*]}"; echo "Ubuntu 24.04: sudo apt install \$(grep -v '^#' betrieb/pakete.txt)"; exit 1; fi
for e in pdo_pgsql gd intl mbstring xml zip curl; do php -m | grep -qix "$e" || { echo "PHP-Erweiterung fehlt: $e"; exit 1; }; done
[ -f .env ] || cp .env.example .env
composer install -q; npm install --ignore-scripts --silent
grep -q '^APP_KEY=base64' .env || php artisan key:generate -q
php artisan migrate --seed --force; npm run build >/dev/null
echo; echo "Fertig. In zwei Fenstern starten:"; echo "  PHP_CLI_SERVER_WORKERS=6 php artisan serve --no-reload"; echo "  php artisan queue:work"; echo "Danach http://localhost:8000 öffnen."
