#!/usr/bin/env bash
# Erstinstallation auf einem leeren Ubuntu 24.04 als root. Ändert keine DNS-Einträge und veröffentlicht nichts von allein.
# Aufruf aus einem Klon des Repositorys: sudo betrieb/server-einrichten.sh
set -euo pipefail; [ "$(id -u)" = 0 ] || { echo "Bitte als root ausführen."; exit 1; }; H=$(cd "$(dirname "$0")" && pwd); B=/srv/momentseiten
export DEBIAN_FRONTEND=noninteractive; apt-get update -q; mapfile -t P < <(grep -v '^#' "$H/pakete.txt" | tr ' ' '\n'); apt-get install -y -q "${P[@]}" ufw unattended-upgrades
command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || { echo "Node.js ab Version 20 fehlt. Bitte aus einer Quelle Ihrer Wahl installieren und das Skript erneut starten."; exit 1; }
id momentseiten >/dev/null 2>&1 || useradd --system --create-home --shell /bin/bash momentseiten
install -d -o momentseiten -g momentseiten -m 755 $B $B/versionen; install -d -o momentseiten -g momentseiten -m 750 $B/gemeinsam
for d in app/private app/medien app/tmp app/uploads logs framework/cache/data framework/views framework/sessions; do install -d -o momentseiten -g momentseiten -m 750 "$B/gemeinsam/storage/$d"; done
if [ ! -f $B/gemeinsam/.env ]; then
    PW=$(openssl rand -hex 24); sudo -u postgres psql -qc "create role momentseiten login createdb password '$PW'" -c "create database momentseiten owner momentseiten"
    sed -e "s#^APP_ENV=.*#APP_ENV=production#; s#^APP_DEBUG=.*#APP_DEBUG=false#; s#^APP_URL=.*#APP_URL=https://momentseiten.de#; s#^APP_KEY=.*#APP_KEY=base64:$(openssl rand -base64 32)#; s#^DB_PASSWORD=.*#DB_PASSWORD=$PW#; s#^LOG_LEVEL=.*#LOG_LEVEL=warning#; s#^LOG_STACK=.*#LOG_STACK=daily#; s#^CLAMAV_BINARY=.*#CLAMAV_BINARY=/usr/bin/clamdscan#; s#^CLAMAV_DB=.*#CLAMAV_DB=#; s#^MAIL_MAILER=.*#MAIL_MAILER=smtp#; s#^ZAHLUNG_GATEWAY=.*#ZAHLUNG_GATEWAY=gesperrt#" "$H/../.env.example" > $B/gemeinsam/.env
    grep -q '^SESSION_SECURE_COOKIE=' $B/gemeinsam/.env || echo 'SESSION_SECURE_COOKIE=true' >> $B/gemeinsam/.env
    chown momentseiten: $B/gemeinsam/.env; chmod 600 $B/gemeinsam/.env
fi
install -d -m 750 -g momentseiten /etc/momentseiten
[ -f /etc/momentseiten/sicherung.env ] || { printf '# Ziel außerhalb dieses Servers eintragen, z. B. sftp:nutzer@host:/momentseiten\nRESTIC_REPOSITORY=\nRESTIC_PASSWORD=%s\n' "$(openssl rand -hex 32)" > /etc/momentseiten/sicherung.env; chgrp momentseiten /etc/momentseiten/sicherung.env; chmod 640 /etc/momentseiten/sicherung.env; }
install -m 644 "$H/php-fpm.conf" /etc/php/8.3/fpm/pool.d/momentseiten.conf; install -m 644 "$H/Caddyfile" /etc/caddy/Caddyfile
install -m 644 "$H"/systemd/* /etc/systemd/system/; echo 'momentseiten ALL=(root) NOPASSWD: /usr/bin/systemctl reload php8.3-fpm' > /etc/sudoers.d/momentseiten; chmod 440 /etc/sudoers.d/momentseiten; visudo -cq
ufw allow OpenSSH >/dev/null; ufw allow 80,443/tcp >/dev/null; ufw --force enable >/dev/null
systemctl daemon-reload; systemctl enable --now clamav-freshclam clamav-daemon postgresql; systemctl restart php8.3-fpm
cat <<'T'
Grundinstallation fertig. Es fehlen:
 1. /srv/momentseiten/gemeinsam/.env ausfüllen (SMTP, Betreiberangaben, Stripe)
 2. /etc/momentseiten/sicherung.env: RESTIC_REPOSITORY eintragen, RESTIC_PASSWORD getrennt vom Server aufbewahren
 3. Erste Version ausrollen und Dienste starten: docs/BETRIEB.md, Abschnitt "Erste Version"
T
