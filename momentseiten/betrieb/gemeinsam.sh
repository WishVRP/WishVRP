# Liest einzelne Werte aus .env, ohne die Datei auszuführen und ohne Werte auszugeben.
wert() { local z; z=$(grep -E "^$1=" "${ENVDATEI:-.env}" | tail -1 | cut -d= -f2-) || true; z=${z%\"}; z=${z#\"}; printf '%s' "$z"; }
if [ -n "${DB_DATABASE:-}" ]; then DB=$DB_DATABASE; else DB=$(wert DB_DATABASE); fi
PGHOST=$(wert DB_HOST); PGPORT=$(wert DB_PORT); PGUSER=$(wert DB_USERNAME); PGPASSWORD=$(wert DB_PASSWORD); export PGHOST PGPORT PGUSER PGPASSWORD
DATEN=${LARAVEL_STORAGE_PATH:-$PWD/storage}; ABLAGE=$DATEN/sicherung
[ -f /etc/momentseiten/sicherung.env ] && [ -z "${RESTIC_REPOSITORY:-}" ] && { set -a; . /etc/momentseiten/sicherung.env; set +a; }
: "${RESTIC_REPOSITORY:?RESTIC_REPOSITORY fehlt (siehe docs/BETRIEB.md)}"
ZAEHLEN="select 'projekte '||count(*) from projects union all select 'medien '||count(*) from media union all select 'bestellungen '||count(*) from orders union all select 'qr '||count(*) from qr_targets union all select 'nutzer '||count(*) from users"
