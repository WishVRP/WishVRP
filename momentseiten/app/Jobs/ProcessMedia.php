<?php

namespace App\Jobs;

use App\Models\Media;
use App\Services\MediaPipeline;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessMedia implements ShouldQueue
{
    use Queueable;

    public int $tries = 4;

    public int $timeout = 1700;

    public array $backoff = [30, 120, 600];

    public function __construct(public int $mediaId) {}

    public function handle(): void
    {
        $m = Media::find($this->mediaId);
        if ($m && $m->status === 'quarantine') {
            MediaPipeline::process($m);
        }
    }

    /** Datei bleibt gesperrt in Quarantäne. Die stündliche Pflege versucht es zwei Tage lang erneut. */
    public function failed(?\Throwable $e): void
    {
        Media::whereKey($this->mediaId)->where('status', 'quarantine')->update(['error' => 'Prüfung verzögert, wird erneut versucht']);
    }
}
