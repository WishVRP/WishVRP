<?php

namespace App\Jobs;

use App\Models\Export;
use App\Models\Media;
use App\Models\Project;
use App\Models\User;
use App\Notifications\ServiceMail;
use App\Services\MediaPipeline;
use App\Services\Mosaik;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;
use ZipArchive;

class BuildExport implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public int $timeout = 3500;

    public function __construct(public int $exportId) {}

    public function handle(): void
    {
        $e = Export::with('project')->find($this->exportId);
        if (! $e || $e->status === 'ready' || ! $e->project) {
            return;
        }
        $e->update(['status' => 'running']);
        $work = storage_path('app/tmp/export-'.$e->public_id);
        is_dir($work) || mkdir($work, 0700, true);
        try {
            [$file, $ext] = match ($e->kind) {
                'zip' => [$this->originals($e->project, $work), 'zip'],
                'archive' => [$this->archive($e->project, $work), 'zip'],
                'film' => [$this->film($e, $work), 'mp4'],
                'mosaik' => [$this->mosaik($e->project, $work), 'jpg'],
                default => throw new \DomainException('Unbekannte Exportart.'),
            };
            $path = "exporte/$e->project_id/$e->public_id.$ext";
            $h = fopen($file, 'rb');
            MediaPipeline::disk()->put($path, $h);
            is_resource($h) && fclose($h);
            $e->update(['status' => 'ready', 'path' => $path, 'bytes' => filesize($file), 'expires_at' => now()->addDays(14)]);
            User::find($e->user_id)?->notify(new ServiceMail(['film' => 'Der Film ist fertig', 'mosaik' => 'Euer Mosaikposter ist fertig'][$e->kind] ?? 'Der Export liegt bereit', ['Die Datei steht 14 Tage zum Herunterladen bereit.'], 'Zum Projekt', route('project', $e->project)));
        } finally {
            Process::run(['rm', '-rf', $work]);
        }
    }

    public function failed(?\Throwable $x): void
    {
        Export::whereKey($this->exportId)->update(['status' => 'failed', 'error' => mb_substr($x?->getMessage() ?? 'Unbekannter Fehler', 0, 200)]);
    }

    private function local(Media $m, string $variant, string $to): bool
    {
        $p = MediaPipeline::path($m, $variant);
        if (! $p || ! MediaPipeline::disk()->exists($p)) {
            return false;
        }
        $in = MediaPipeline::disk()->readStream($p);
        file_put_contents($to, $in);
        is_resource($in) && fclose($in);

        return true;
    }

    private function name(Media $m): string
    {
        return $m->created_at->format('Y-m-d_His').'_'.Str::slug($m->guest->alias ?? 'eigene', '-', 'de').'_'.substr($m->public_id, 0, 6).'.'.pathinfo((string) $m->original_path, PATHINFO_EXTENSION);
    }

    private function mosaik(Project $p, string $work): string
    {
        Mosaik::poster($p, "$work/mosaik.jpg");

        return "$work/mosaik.jpg";
    }

    /** Alle Originale (ohne Standortdaten), auch noch nicht freigegebene – sie gehören den Gastgebenden. */
    private function originals(Project $p, string $work): string
    {
        $zip = new ZipArchive;
        $zip->open("$work/export.zip", ZipArchive::CREATE);
        $n = 0;
        foreach ($p->media()->with('guest')->where('is_stock', false)->where('status', 'ready')->where('moderation', '!=', 'rejected')->orderBy('id')->get() as $m) {
            $f = "$work/$m->public_id";
            if ($this->local($m, 'original', $f)) {
                $dir = $m->moderation === 'approved' ? 'bilder' : 'noch-nicht-freigegeben';
                $zip->addFile($f, "$dir/".$this->name($m));
                $zip->setCompressionName("$dir/".$this->name($m), ZipArchive::CM_STORE);
                $n++;
            }
        }
        $zip->addFromString('LIESMICH.txt', 'Export von Momentseiten vom '.now()->format('d.m.Y').".\n$n Dateien. Standortdaten wurden beim Hochladen entfernt.\n");
        $zip->close();

        return "$work/export.zip";
    }

    /** Vollständig offline lesbar: eine HTML-Datei, alle Medien, Rohdaten als JSON. */
    private function archive(Project $p, string $work): string
    {
        $zip = new ZipArchive;
        $zip->open("$work/archiv.zip", ZipArchive::CREATE);
        $files = [];
        foreach ($p->media()->with('guest')->where('is_stock', false)->where('status', 'ready')->where('moderation', 'approved')->get() as $m) {
            $v = ['image' => 'lg', 'video' => 'video', 'audio' => 'audio'][$m->kind] ?? null;
            foreach (array_filter([$v, 'original']) as $x) {
                $ext = $x === 'original' ? pathinfo((string) $m->original_path, PATHINFO_EXTENSION) : $m->variants[$x];
                $f = "$work/{$m->public_id}-$x.$ext";
                if ($this->local($m, $x, $f)) {
                    $name = $x === 'original' ? 'originale/'.$this->name($m) : "medien/$m->public_id.$ext";
                    $zip->addFile($f, $name);
                    $x !== 'original' && $files[$m->public_id] = ['datei' => $name, 'art' => $m->kind, 'text' => $m->caption ?? '', 'alt' => $m->alt ?? '', 'von' => $m->guest?->alias, 'gast' => $m->guest_id !== null, 'zweck' => $m->purpose];
                }
            }
        }
        $doc = $p->publishedRevision->content ?? $p->content;
        $entries = $p->entries()->with('media')->where('moderation', 'approved')->oldest()->get();
        $things = $p->things()->with('media', 'audio')->get();
        $zip->addFromString('index.html', view('druck.archiv', ['project' => $p, 'doc' => $doc, 'dateien' => $files, 'eintraege' => $entries, 'dinge' => $things])->render());
        $zip->addFromString('daten.json', json_encode(['titel' => $p->title, 'inhalt' => $doc, 'eintraege' => $entries->map->only('kind', 'name', 'text', 'created_at'), 'dinge' => $things->map->only('title', 'place', 'story', 'transcript')], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        $zip->close();

        return "$work/archiv.zip";
    }

    /** Diashow aus freigegebenen Medien in gewählter Reihenfolge; ohne Musik stumm. */
    private function film(Export $e, string $work): string
    {
        $sec = (int) $e->options['sekunden'];
        $all = Media::where('project_id', $e->project_id)->whereIn('public_id', $e->options['medien'])->where('status', 'ready')->get()->filter->isVisibleToGuests()->keyBy('public_id');
        $parts = '';
        $total = 0;
        foreach ($e->options['medien'] as $i => $id) {
            if (! $m = $all->get($id)) {
                continue;
            }
            $video = $m->kind === 'video';
            $src = "$work/in$i.".($video ? 'mp4' : 'webp');
            $this->local($m, $video ? 'video' : 'lg', $src);
            $dur = $video ? min($m->duration ?: 5, 10) : $sec;
            $total += $dur;
            $vf = 'scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x222222,setsar=1,fps=25,format=yuv420p,fade=t=in:d=0.4,fade=t=out:d=0.4:st='.($dur - 0.4);
            Process::timeout(300)->run(['ffmpeg', '-v', 'error', '-y', ...($video ? [] : ['-loop', '1']), '-t', (string) $dur, '-i', $src, '-an', '-vf', $vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', "$work/p$i.mp4"])->throw();
            $parts .= "file 'p$i.mp4'\n";
        }
        throw_if($parts === '', \RuntimeException::class, 'Keine freigegebenen Medien ausgewählt');
        file_put_contents("$work/liste.txt", $parts);
        Process::timeout(300)->run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', "$work/liste.txt", '-c', 'copy', '-movflags', '+faststart', "$work/film.mp4"])->throw();
        $song = $e->options['musik'] ? Media::where('project_id', $e->project_id)->where('public_id', $e->options['musik'])->where('kind', 'audio')->whereNull('guest_id')->first() : null;
        if ($song && $this->local($song, 'audio', "$work/musik.m4a")) {
            Process::timeout(300)->run(['ffmpeg', '-v', 'error', '-y', '-i', "$work/film.mp4", '-stream_loop', '-1', '-i', "$work/musik.m4a", '-t', (string) $total, '-map', '0:v', '-map', '1:a', '-af', 'afade=t=out:d=2:st='.max(0, $total - 2), '-c:v', 'copy', '-c:a', 'aac', '-movflags', '+faststart', "$work/film-ton.mp4"])->throw();

            return "$work/film-ton.mp4";
        }

        return "$work/film.mp4";
    }
}
