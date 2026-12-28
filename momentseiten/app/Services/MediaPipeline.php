<?php

namespace App\Services;

use App\Jobs\ProcessMedia;
use App\Models\Guest;
use App\Models\Media;
use App\Models\Project;
use App\Models\Upload;
use App\Support\Loeschjournal;
use DomainException;
use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaPipeline
{
    private const MIME = [
        'image/jpeg' => ['image', 'jpg'], 'image/png' => ['image', 'png'], 'image/webp' => ['image', 'webp'], 'image/heic' => ['image', 'heic'], 'image/heif' => ['image', 'heic'],
        'video/mp4' => ['video', 'mp4'], 'video/quicktime' => ['video', 'mov'], 'video/webm' => ['video', 'webm'], 'video/x-matroska' => ['video', 'webm'],
        'audio/mpeg' => ['audio', 'mp3'], 'audio/mp4' => ['audio', 'm4a'], 'audio/x-m4a' => ['audio', 'm4a'], 'audio/ogg' => ['audio', 'ogg'], 'application/ogg' => ['audio', 'ogg'], 'audio/wav' => ['audio', 'wav'], 'audio/x-wav' => ['audio', 'wav'],
    ];

    public static function disk(): Filesystem { return Storage::disk(config('filesystems.medien_disk')); }

    /** Wiederaufnehmbarer Upload: gleicher client_key liefert den bisherigen Stand zurück. */
    public static function begin(Project $p, string $key, string $name, int $size, array $meta, ?Guest $guest): Upload
    {
        $max = max(config('marke.medien.max_bild_mb'), config('marke.medien.max_video_mb')) * 1048576;
        if ($size < 1 || $size > $max) {
            throw new DomainException('Die Datei ist zu groß. Erlaubt sind bis zu '.config('marke.medien.max_bild_mb').' MB je Bild und '.config('marke.medien.max_video_mb').' MB je Video.');
        }

        return DB::transaction(function () use ($p, $key, $name, $size, $meta, $guest) {
            Project::whereKey($p->id)->lockForUpdate()->first();
            $old = Upload::where('project_id', $p->id)->where('client_key', $key)->where('guest_id', $guest?->id)->where('user_id', $guest ? null : auth()->id())->first();
            if ($old && $old->size === $size) {
                return $old;
            }
            $p->load('entitlements');
            $reserved = (int) Upload::where('project_id', $p->id)->whereNull('media_id')->where('expires_at', '>', now())->sum('size');
            if ($p->usedBytes() + $reserved + $size > $p->limit('speicher_mb') * 1048576) {
                throw new DomainException('Der Speicher dieses Projekts ist voll. Eure bisherigen Bilder bleiben sicher.');
            }
            if ($p->media()->where('status', '!=', 'failed')->count() >= $p->limit('medien')) {
                throw new DomainException('Die maximale Zahl an Medien ist erreicht.');
            }

            return Upload::create(['public_id' => Str::lower(Str::random(26)), 'project_id' => $p->id, 'user_id' => $guest ? null : auth()->id(), 'guest_id' => $guest?->id,
                'client_key' => $key, 'name' => mb_substr($name, 0, 180), 'size' => $size, 'meta' => $meta, 'expires_at' => now()->addDay()]);
        });
    }

    private static function partPath(Upload $u): string { return storage_path('app/uploads/'.$u->public_id.'.part'); }

    /** Hängt einen Abschnitt an. Doppelt gesendete Abschnitte werden anhand des Versatzes erkannt. */
    public static function append(Upload $u, int $offset, string $bytes): Upload
    {
        return DB::transaction(function () use ($u, $offset, $bytes) {
            $u = Upload::whereKey($u->id)->lockForUpdate()->first();
            if ($u->media_id || $offset < $u->received) {
                return $u;
            }
            if ($offset > $u->received || $u->received + strlen($bytes) > $u->size || $u->expires_at->isPast()) {
                throw new DomainException('Der Upload passt nicht zum erwarteten Stand.');
            }
            $path = self::partPath($u);
            is_dir(dirname($path)) || mkdir(dirname($path), 0700, true);
            $h = fopen($path, 'c+b');
            ftruncate($h, $u->received);
            fseek($h, $u->received);
            fwrite($h, $bytes);
            fclose($h);
            $u->received += strlen($bytes);
            if ($u->received === (int) $u->size) {
                $u->media_id = self::intake($path, $u->project, $u->name, $u->meta['purpose'] ?? 'site', $u->guest_id, (bool) ($u->meta['consent'] ?? false))->id;
                @unlink($path);
            }
            $u->save();

            return $u;
        });
    }

    /** Legt die Datei in Quarantäne ab. Erst der Hintergrundauftrag macht sie sichtbar. */
    public static function intake(string $file, Project $p, string $name, string $purpose, ?int $guestId = null, bool $consent = false): Media
    {
        $m = new Media(['project_id' => $p->id, 'user_id' => $guestId ? null : auth()->id(), 'guest_id' => $guestId, 'purpose' => $purpose, 'original_name' => $name, 'bytes' => filesize($file),
            'moderation' => $guestId ? 'pending' : 'approved', 'public_consent' => $consent, 'sha256' => hash_file('sha256', $file)]);
        $m->public_id = Str::lower(Str::random(26));
        $m->original_path = "quarantaene/$m->public_id";
        $h = fopen($file, 'rb');
        self::disk()->put($m->original_path, $h);
        is_resource($h) && fclose($h);
        $m->save();
        ProcessMedia::dispatch($m->id)->afterCommit();

        return $m;
    }

    public static function process(Media $m): void
    {
        $work = storage_path('app/tmp/'.Str::random(12));
        mkdir($work, 0700, true);
        try {
            $src = "$work/quelle";
            $in = self::disk()->readStream($m->original_path);
            file_put_contents($src, $in);
            is_resource($in) && fclose($in);

            $scan = self::scan($src);
            if ($scan === 'infected') {
                self::disk()->delete($m->original_path);
                $m->update(['status' => 'infected', 'original_path' => null, 'bytes' => 0, 'error' => 'Schadsoftware erkannt']);

                return;
            }
            if ($scan === 'unavailable' && config('marke.medien.scan_pflicht')) {
                throw new \RuntimeException('Malwareprüfung nicht verfügbar'); // wird wiederholt, Datei bleibt gesperrt
            }

            $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($src);
            [$kind, $ext] = self::MIME[$mime] ?? throw new DomainException('Dieses Dateiformat wird nicht unterstützt.');
            if ($kind === 'video' && ! self::hasVideo($src)) {
                [$kind, $ext] = ['audio', 'webm'];
            }
            $maxMb = config(['image' => 'marke.medien.max_bild_mb', 'video' => 'marke.medien.max_video_mb', 'audio' => 'marke.medien.max_audio_mb'][$kind]);
            if ($m->bytes > $maxMb * 1048576) {
                throw new DomainException("Die Datei ist größer als $maxMb MB.");
            }
            $named = "$work/original.$ext";
            rename($src, $named);
            // Standort aus dem Original entfernen, Aufnahmezeit behalten
            self::run(['exiftool', '-overwrite_original', '-q', '-q', '-m', '-gps:all=', '-xmp:geotag=', '-Keys:GPSCoordinates=', '-UserData:GPSCoordinates=', '-ItemList:GPSCoordinates=', $named], 60, false);

            $data = ['captured_at' => self::aufnahmezeit($named)];
            $dir = "projekte/$m->project_id/$m->public_id";
            $variants = [];
            if ($kind === 'image') {
                $base = $named;
                if ($ext === 'heic') {
                    self::run(['heif-convert', '-q', '92', $named, "$work/basis.jpg"], 60);
                    $base = is_file("$work/basis.jpg") ? "$work/basis.jpg" : (glob("$work/basis*.jpg")[0] ?? throw new DomainException('Dieses HEIC-Bild ist nicht lesbar.'));
                }
                $dim = @getimagesize($base);
                if (! $dim || $dim[0] * $dim[1] > 120_000_000) {
                    throw new DomainException('Dieses Bild ist nicht lesbar oder zu groß.');
                }
                foreach (['sm' => 480, 'md' => 1200, 'lg' => 2200] as $k => $w) {
                    self::run(['convert', '-limit', 'memory', '512MiB', "{$base}[0]", '-auto-orient', '-strip', '-resize', "{$w}x{$w}>", '-quality', $k === 'sm' ? '76' : '82', "$work/$k.webp"], 90);
                    $variants[$k] = 'webp';
                }
                [$data['width'], $data['height']] = getimagesize("$work/lg.webp");
                $variants['xs'] = self::kachel("$work/sm.webp", $work, $data);
            } elseif ($kind === 'video') {
                self::run(['ffmpeg', '-v', 'error', '-y', '-i', $named, '-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '-1', '-vf', "scale='min(1280,iw)':-2", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', "$work/video.mp4"], 1500);
                self::run(['ffmpeg', '-v', 'error', '-y', '-i', "$work/video.mp4", '-frames:v', '1', "$work/poster.png"], 60);
                self::run(['convert', "$work/poster.png", '-quality', '80', "$work/poster.webp"], 60);
                self::run(['convert', "$work/poster.png", '-resize', '480x480>', '-quality', '76', "$work/sm.webp"], 60);
                [$data['width'], $data['height']] = getimagesize("$work/poster.webp");
                $data['duration'] = self::duration("$work/video.mp4");
                $variants = ['video' => 'mp4', 'poster' => 'webp', 'sm' => 'webp', 'xs' => self::kachel("$work/sm.webp", $work, $data)];
            } else {
                self::run(['ffmpeg', '-v', 'error', '-y', '-i', $named, '-vn', '-map_metadata', '-1', '-c:a', 'aac', '-b:a', '128k', "$work/audio.m4a"], 600);
                $data['duration'] = self::duration("$work/audio.m4a");
                $variants = ['audio' => 'm4a'];
            }
            $bytes = 0;
            foreach ($variants + ['original' => $ext] as $k => $e) {
                $f = "$work/$k.$e";
                $bytes += filesize($f);
                $h = fopen($f, 'rb');
                self::disk()->put("$dir/$k.$e", $h);
                is_resource($h) && fclose($h);
            }
            self::disk()->delete($m->original_path);
            $m->update($data + ['kind' => $kind, 'mime' => $mime, 'variants' => $variants, 'original_path' => "$dir/original.$ext", 'bytes' => $bytes, 'status' => 'ready', 'error' => null]);
        } catch (DomainException $e) {
            self::disk()->delete($m->original_path);
            $m->update(['status' => 'failed', 'error' => $e->getMessage(), 'original_path' => null, 'bytes' => 0]);
        } finally {
            Process::run(['rm', '-rf', $work]);
        }
    }

    /** Kleines Quadrat und mittlere Farbe für das Mosaik. */
    private static function kachel(string $quelle, string $work, array &$data): string
    {
        self::run(['convert', $quelle, '-resize', '180x180^', '-gravity', 'center', '-extent', '180x180', '-quality', '72', "$work/xs.webp"], 60);
        $f = trim(self::run(['convert', "$work/xs.webp", '-resize', '1x1!', '-colorspace', 'sRGB', '-depth', '8', '-format', '%[hex:p{0,0}]', 'info:'], 30, false));
        $data['tone'] = preg_match('/^[0-9a-f]{6}/i', $f, $t) ? '#'.strtolower($t[0]) : null;

        return 'webp';
    }

    /** Wann wurde wirklich fotografiert? Fehlt die Angabe oder ist sie unsinnig, gilt später die Zeit des Hochladens. */
    private static function aufnahmezeit(string $datei): ?Carbon
    {
        $z = trim(strtok(self::run(['exiftool', '-api', 'QuickTimeUTC', '-s3', '-d', '%Y-%m-%d %H:%M:%S', '-DateTimeOriginal', '-CreationDate', '-MediaCreateDate', $datei], 30, false)."\n", "\n") ?: '');
        $t = preg_match('/^20\d\d-\d\d-\d\d \d\d:\d\d:\d\d$/', $z) ? rescue(fn () => Carbon::parse($z), null, false) : null;

        return $t && $t->lte(now()->addHours(14)) ? $t : null;
    }

    private static function run(array $cmd, int $timeout, bool $must = true): string
    {
        $r = Process::timeout($timeout)->run($cmd);
        if ($must && ! $r->successful()) {
            throw new DomainException('Die Datei konnte nicht verarbeitet werden.');
        }

        return $r->output();
    }

    private static function hasVideo(string $f): bool { return str_contains(self::run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', $f], 30, false), 'video'); }

    private static function duration(string $f): int { return (int) round((float) self::run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', $f], 30, false)); }

    /** clean | infected | unavailable */
    public static function scan(string $file): string
    {
        $bin = config('marke.medien.clamav');
        if (! $bin || ! is_file($bin)) {
            return 'unavailable';
        }
        $db = config('marke.medien.clamav_db');
        // clamdscan nutzt den laufenden Dienst; clamscan lädt alle Signaturen je Datei neu und ist nur für lokale Tests gedacht.
        $opt = str_ends_with($bin, 'clamdscan') ? ['--fdpass'] : ($db ? ["--database=$db"] : []);
        $r = Process::timeout(120)->run([$bin, '--no-summary', '--infected', ...$opt, $file]);

        return match ($r->exitCode()) {
            0 => 'clean', 1 => 'infected', default => 'unavailable',
        };
    }

    public static function path(Media $m, string $variant): ?string
    {
        if ($variant === 'original') {
            return $m->original_path;
        }

        return isset($m->variants[$variant]) ? "projekte/$m->project_id/$m->public_id/$variant.".$m->variants[$variant] : null;
    }

    public static function delete(Media $m): void
    {
        self::disk()->deleteDirectory("projekte/$m->project_id/$m->public_id");
        if ($m->original_path && str_starts_with($m->original_path, 'quarantaene/')) {
            self::disk()->delete($m->original_path);
        }
        Loeschjournal::merke('medium', $m->public_id);
        $m->delete();
    }
}
