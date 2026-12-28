<?php

namespace App\Services;

use App\Models\Project;
use App\Models\QrTarget;
use App\Models\Table;
use App\Models\Thing;
use BaconQrCode\Common\ErrorCorrectionLevel;
use BaconQrCode\Encoder\Encoder;
use Dompdf\Dompdf;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;

class Qr
{
    public const QUIET = 4; // Module Ruhezone nach ISO/IEC 18004

    /** Codes sind zufällig (rund 71 Bit) und werden nie wiederverwendet. */
    public static function create(Project $p, string $target = 'site', ?Table $table = null, ?string $label = null, ?Thing $thing = null): QrTarget
    {
        do {
            $code = Str::lower(Str::random(14));
        } while (QrTarget::where('code', $code)->exists());

        return QrTarget::create(['code' => $code, 'project_id' => $p->id, 'target' => $target, 'table_id' => $table?->id, 'label' => $label, 'thing_id' => $thing?->id]);
    }

    public static function ensure(Project $p): QrTarget
    {
        return QrTarget::where('project_id', $p->id)->where('target', 'site')->whereNull('table_id')->first() ?? self::create($p, 'site', null, 'Seite');
    }

    public static function url(QrTarget $q): string { return url('/q/'.$q->code); }

    /** @return array<int, array<int, bool>> */
    public static function matrix(string $text): array
    {
        $m = Encoder::encode($text, ErrorCorrectionLevel::Q(), 'UTF-8')->getMatrix();
        $rows = [];
        for ($y = 0; $y < $m->getHeight(); $y++) {
            for ($x = 0; $x < $m->getWidth(); $x++) {
                $rows[$y][$x] = $m->get($x, $y) === 1;
            }
        }

        return $rows;
    }

    public static function svg(string $text, string $dark = '#222222'): string
    {
        $m = self::matrix($text);
        $n = count($m);
        $size = $n + 2 * self::QUIET;
        $path = '';
        foreach ($m as $y => $row) {
            for ($x = 0; $x < $n; $x++) {
                if ($row[$x]) {
                    $w = 1;
                    while ($x + $w < $n && $row[$x + $w]) {
                        $w++;
                    }
                    $path .= 'M'.($x + self::QUIET).' '.($y + self::QUIET)."h{$w}v1h-{$w}z";
                    $x += $w - 1;
                }
            }
        }

        return "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 $size $size\" width=\"$size\" height=\"$size\" shape-rendering=\"crispEdges\"><rect width=\"$size\" height=\"$size\" fill=\"#fff\"/><path d=\"$path\" fill=\"$dark\"/></svg>";
    }

    public static function png(string $text, int $minPx = 1200): string
    {
        $m = self::matrix($text);
        $n = count($m) + 2 * self::QUIET;
        $s = (int) ceil($minPx / $n);
        $im = imagecreatetruecolor($n * $s, $n * $s);
        imagefill($im, 0, 0, imagecolorallocate($im, 255, 255, 255));
        $ink = imagecolorallocate($im, 0x22, 0x22, 0x22);
        foreach ($m as $y => $row) {
            foreach ($row as $x => $on) {
                if ($on) {
                    imagefilledrectangle($im, ($x + self::QUIET) * $s, ($y + self::QUIET) * $s, ($x + self::QUIET + 1) * $s - 1, ($y + self::QUIET + 1) * $s - 1, $ink);
                }
            }
        }
        ob_start();
        imagepng($im);

        return ob_get_clean();
    }

    public static function pdf(string $view, array $data, string $orientation = 'portrait'): string
    {
        $fonts = resource_path('fonts');
        $tmp = storage_path('framework/cache/dompdf');
        is_dir($tmp) || mkdir($tmp, 0700, true);
        $pdf = new Dompdf(['chroot' => [base_path('resources'), public_path('brand')], 'isRemoteEnabled' => false, 'fontDir' => $tmp, 'fontCache' => $tmp, 'tempDir' => $tmp, 'dpi' => 150, 'isFontSubsettingEnabled' => true]);
        $pdf->loadHtml(view($view, $data + ['fonts' => $fonts])->render());
        $pdf->setPaper('a4', $orientation);
        $pdf->render();

        return $pdf->output();
    }

    public static function dataUri(string $text): string { return 'data:image/png;base64,'.base64_encode(self::png($text, 700)); }

    /** Jede Druckdatei wird vor der Ausgabe maschinell zurückgelesen. */
    public static function pruefen(string $bytes, string $ext, array $expected): void
    {
        $got = self::decode($bytes, $ext);
        if ($got !== null && array_diff($expected, $got)) {
            report(new \RuntimeException('QR-Lesetest fehlgeschlagen: '.$ext));
            throw new \DomainException('Die Druckdatei hat den Lesetest nicht bestanden und wurde nicht ausgegeben. Bitte melden Sie sich bei uns.');
        }
    }

    /**
     * Maschineller Lesetest am fertigen Ergebnis (PNG, SVG oder PDF).
     *
     * @return list<string>|null null, wenn zbarimg fehlt
     */
    public static function decode(string $bytes, string $ext): ?array
    {
        $dir = storage_path('app/tmp');
        is_dir($dir) || mkdir($dir, 0700, true);
        $base = $dir.'/'.Str::random(16);
        $file = "$base.$ext";
        file_put_contents($file, $bytes);
        try {
            $pngs = [$file];
            if ($ext === 'pdf') {
                Process::timeout(60)->run(['pdftoppm', '-r', '200', '-png', $file, $base])->throw();
                $pngs = glob("$base-*.png");
            }
            $r = Process::timeout(60)->run(['zbarimg', '--quiet', '--raw', '-Sdisable', '-Sqrcode.enable', ...$pngs]);
            if ($r->exitCode() === 127) {
                return null;
            }

            return array_values(array_filter(explode("\n", trim($r->output()))));
        } catch (\Throwable) {
            return null;
        } finally {
            array_map('unlink', array_unique(array_merge([$file], glob("$base*") ?: [])));
        }
    }
}
