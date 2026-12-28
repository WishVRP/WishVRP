<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Services\MediaPipeline;
use Illuminate\Support\Facades\Process;
use Tests\TestCase;

class MedienTest extends TestCase
{
    private function teil(string $u, int $offset, string $bytes, array $cookie)
    {
        return $this->call('PUT', "/upload/$u", [], $this->withCookies($cookie)->prepareCookiesForRequest(), [], ['HTTP_UPLOAD_OFFSET' => $offset, 'HTTP_ACCEPT' => 'application/json'], $bytes);
    }

    public function test_upload_wird_nach_unterbrechung_fortgesetzt(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        [$g, $c] = $this->guestCookie($p);
        $b = file_get_contents($this->image(400, 300));
        $half = intdiv(strlen($b), 2);
        $start = ['key' => 'k1', 'name' => 'a.jpg', 'purpose' => 'guest', 'consent' => true, 'size' => strlen($b), 'purpose' => 'guest', 'consent' => true];
        $u = $this->withCookies($c)->withCredentials()->postJson("/s/$p->slug/upload", $start)->assertOk()->json('upload');
        $this->teil($u, 0, substr($b, 0, $half), $c)->assertOk();
        // Neustart: gleicher Schlüssel liefert den Stand
        $this->withCookies($c)->withCredentials()->postJson("/s/$p->slug/upload", $start)->assertJson(['upload' => $u, 'received' => $half]);
        $this->teil($u, 0, substr($b, 0, $half), $c)->assertJson(['received' => $half]); // doppelt gesendet
        [, $fremd] = $this->guestCookie($p, 'Fremd');
        $this->teil($u, $half, 'xx', $fremd)->assertNotFound();
        $id = $this->teil($u, $half, substr($b, $half), $c)->assertOk()->json('media');
        $m = Media::where('public_id', $id)->first();
        $this->assertSame(['ready', 'image', $g->id, 'pending'], [$m->status, $m->kind, $m->guest_id, $m->moderation]);
    }

    public function test_volles_kontingent_wird_serverseitig_abgelehnt(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe', 'eventvault', true);
        [$g, $c] = $this->guestCookie($p);
        $p->entitlements()->update(['limits' => json_encode(['speicher_mb' => 1, 'medien' => 5, 'gaeste' => 5])]);
        $this->withCookies($c)->withCredentials()->postJson("/s/$p->slug/upload", ['key' => 'k', 'name' => 'a.jpg', 'purpose' => 'guest', 'consent' => true, 'size' => 1048576 + 1])->assertStatus(422);
        // Reservierung: zwei gleichzeitige Uploads teilen sich den Rest
        $this->withCookies($c)->withCredentials()->postJson("/s/$p->slug/upload", ['key' => 'k1', 'name' => 'a.jpg', 'purpose' => 'guest', 'consent' => true, 'size' => 700000])->assertOk();
        $this->withCookies($c)->withCredentials()->postJson("/s/$p->slug/upload", ['key' => 'k2', 'name' => 'a.jpg', 'purpose' => 'guest', 'consent' => true, 'size' => 700000])->assertStatus(422);
    }

    public function test_schadsoftware_wird_entfernt(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe');
        $f = tempnam(sys_get_temp_dir(), 'ms');
        file_put_contents($f, 'X5O!P%@AP[4\PZX54(P^)7CC)7}$'.'EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*');
        $m = MediaPipeline::intake($f, $p, 'x.jpg', 'site')->refresh();
        $this->assertSame('infected', $m->status);
        $this->assertNull($m->original_path);
        $this->assertSame([], MediaPipeline::disk()->allFiles());
    }

    public function test_verkleidete_datei_wird_abgelehnt(): void
    {
        $f = tempnam(sys_get_temp_dir(), 'ms');
        file_put_contents($f, '<?php echo 1;');
        $m = MediaPipeline::intake($f, $this->project($this->user(), 'ev-deluxe'), 'urlaub.jpg', 'site')->refresh();
        $this->assertSame('failed', $m->status);
    }

    public function test_ohne_scanner_bleibt_die_datei_gesperrt(): void
    {
        config(['marke.medien.clamav' => '/nicht/da']);
        $p = $this->project($this->user(), 'ev-deluxe');
        try {
            $this->media($p);
        } catch (\Throwable) {
        }
        $this->assertSame('quarantine', Media::first()->status);
    }

    public function test_standort_wird_entfernt_und_heic_umgewandelt(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe');
        $f = $this->image(300, 200);
        Process::run(['exiftool', '-overwrite_original', '-GPSLatitude=48.1', '-GPSLatitudeRef=N', '-GPSLongitude=11.5', '-GPSLongitudeRef=E', '-DateTimeOriginal=2026:06:01 12:00:00', $f])->throw();
        $m = MediaPipeline::intake($f, $p, 'gps.jpg', 'site')->refresh();
        $meta = Process::run(['exiftool', '-G', MediaPipeline::disk()->path($m->original_path)])->output();
        $this->assertStringNotContainsString('GPS', $meta);
        $this->assertStringContainsString('2026:06:01', $meta);
        $h = sys_get_temp_dir().'/test-'.uniqid().'.heic';
        $r = Process::run(['heif-enc', '-o', $h, $this->jpg()]);
        if (! $r->successful()) {
            $this->markTestSkipped('heif-enc fehlt');
        }
        $m = MediaPipeline::intake($h, $p, 'iphone.heic', 'site')->refresh();
        $this->assertSame(['ready', 'image/heic'], [$m->status, $m->mime]);
    }

    private function jpg(): string
    {
        $f = sys_get_temp_dir().'/'.uniqid().'.jpg';
        copy($this->image(320, 240), $f);

        return $f;
    }

    public function test_video_wird_umgewandelt_und_audio_erkannt(): void
    {
        $p = $this->project($this->user(), 'ev-deluxe');
        $v = sys_get_temp_dir().'/'.uniqid().'.mov';
        Process::run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=d=1:s=320x240', '-pix_fmt', 'yuv420p', $v])->throw();
        $m = MediaPipeline::intake($v, $p, 'clip.mov', 'site')->refresh();
        $this->assertSame(['ready', 'video', 1], [$m->status, $m->kind, $m->duration]);
        $a = sys_get_temp_dir().'/'.uniqid().'.webm';
        Process::run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=d=1', '-c:a', 'libopus', $a])->throw();
        $m = MediaPipeline::intake($a, $p, 'gruss.webm', 'site')->refresh();
        $this->assertSame(['ready', 'audio'], [$m->status, $m->kind]);
    }
}
