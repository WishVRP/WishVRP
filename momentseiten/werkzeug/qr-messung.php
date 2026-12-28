<?php

// Labormessung: Ab welcher Bildgröße liest ZBar unseren Code, wie viel Fläche darf fehlen? Aufruf: php werkzeug/qr-messung.php
require __DIR__.'/../vendor/autoload.php';
(require __DIR__.'/../bootstrap/app.php')->make(Kernel::class)->bootstrap();
use App\Models\QrTarget;
use App\Services\Qr;
use Illuminate\Contracts\Console\Kernel;

$url = 'https://momentseiten.de/q/'.(QrTarget::value('code') ?: 'abcdefgh23');
$n = count(Qr::matrix($url));
echo 'Zeichen: '.strlen($url)." · Module: $n × $n · mit Ruhezone: ".($n + 2 * Qr::QUIET)."\n";
$png = Qr::png($url);
$lesbar = function ($im) use ($url) {
    $f = tempnam(sys_get_temp_dir(), 'qr').'.png';
    imagepng($im, $f);
    $t = trim((string) shell_exec('zbarimg -q --raw '.escapeshellarg($f).' 2>/dev/null'));
    unlink($f);
    return $t === $url;
};
$im = imagecreatefromstring($png);
$w = imagesx($im);
echo "Pixel je Modul (weich verkleinert) → gelesen\n";
foreach ([1.5, 2, 2.5, 3, 4, 5] as $p) {
    $z = (int) round(($n + 2 * Qr::QUIET) * $p);
    $k = imagecreatetruecolor($z, $z);
    imagecopyresampled($k, $im, 0, 0, 0, 0, $z, $z, $w, $w);
    imagefilter($k, IMG_FILTER_GAUSSIAN_BLUR);
    echo "  $p: ".($lesbar($k) ? 'ja' : 'nein')."\n";
}
echo "Verdeckte Fläche in der Mitte → gelesen\n";
foreach ([5, 10, 15, 20, 25, 30] as $pr) {
    $k = imagecreatefromstring($png);
    $q = $w * $n / ($n + 2 * Qr::QUIET) * sqrt($pr / 100) / 2;
    imagefilledrectangle($k, (int) ($w / 2 - $q), (int) ($w / 2 - $q), (int) ($w / 2 + $q), (int) ($w / 2 + $q), imagecolorallocate($k, 255, 255, 255));
    echo "  $pr %: ".($lesbar($k) ? 'ja' : 'nein')."\n";
}
