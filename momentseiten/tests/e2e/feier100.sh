#!/usr/bin/env bash
# Lastsimulation in eigener Datenbank, eigenem Datenordner und auf eigenem Port. Nie gegen fremde Systeme.
set -euo pipefail; cd "$(dirname "$0")/../.."
P=8100; W=${ARBEITER:-8}; N=${GAESTE:-100}; D=$(mktemp -d /tmp/momente-last-XXXX); export APP_ENV=local DB_DATABASE=momentseiten_last LARAVEL_STORAGE_PATH="$D/storage" APP_URL=http://127.0.0.1:$P LOG_CHANNEL=single QUEUE_CONNECTION=database
mkdir -p "$D"/storage/{app,logs,framework/{cache/data,views,sessions}} "$D/b"
PGPASSWORD=momentseiten psql -qh 127.0.0.1 -U momentseiten -d momentseiten -c 'create database momentseiten_last' 2>/dev/null || true
php artisan migrate:fresh --force -q && php artisan db:seed --force -q
for i in $(seq 0 7); do convert -size 1600x1200 plasma:fractal -quality 82 "$D/b/b$i.jpg" & done; wait
FEIER=$(php artisan tinker --execute '$p=App\Models\Project::where("slug","demo-hochzeit")->first(); $p->update(["is_demo"=>false]); echo json_encode(["slug"=>$p->slug,"code"=>$p->qrTargets()->where("target","play")->value("code")]);' | tail -1); export FEIER
PIDS=(); trap 'kill "${PIDS[@]}" 2>/dev/null || true; pkill -P $$ 2>/dev/null || true' EXIT
(cd public && PHP_CLI_SERVER_WORKERS=$W exec php -d variables_order=EGPCS -S 127.0.0.1:$P ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php) >"$D/serve.log" 2>&1 & PIDS+=($!)
for i in $(seq "${WORKER:-3}"); do php artisan queue:work --tries=2 -q & PIDS+=($!); done
sleep 1.5; curl -so /dev/null -w "Bereit: %{http_code}\n" http://127.0.0.1:$P/up | tee "$D/up"; grep -q 200 "$D/up"; T=$(date +%s); set +e; timeout 120 node tests/e2e/feier100.mjs http://127.0.0.1:$P "$D/b" "$N" "${SPANNE:-20}"; R=$?
V=$(ls storage/app/medien/quarantaene | wc -l); [ "$V" = 0 ] || echo "WARNUNG: $V Dateien im Entwicklungsordner"
for i in $(seq 60); do J=$(PGPASSWORD=momentseiten psql -Atqh 127.0.0.1 -U momentseiten -d momentseiten_last -c 'select count(*) from jobs'); [ "$J" = 0 ] && break; sleep 1; done
echo "Offene Hintergrundaufträge: $J nach $(( $(date +%s) - T )) s seit Beginn"
PGPASSWORD=momentseiten psql -Atqh 127.0.0.1 -U momentseiten -d momentseiten_last -c "select 'Medien '||status||': '||count(*) from media where guest_id is not null and original_name like 'bild%' group by status; select 'Einreichungen: '||count(*) from submissions s join guests g on g.id=s.guest_id where g.alias like 'Gast %'; select 'Fehlgeschlagene Aufträge: '||count(*) from failed_jobs"
grep -c 'ERROR' "$D/storage/logs/laravel.log" 2>/dev/null | sed 's/^/Fehler im Protokoll: /'; echo "Daten: $D"; exit $R
