<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\Project;
use App\Models\Upload;
use App\Services\Access;
use App\Services\MediaPipeline;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    public function begin(Request $r, Project $project)
    {
        abort_unless(Access::can('edit', $project) || Access::can('contribute', $project), 404);
        $d = $r->validate(['key' => 'required|string|max:80', 'name' => 'required|string|max:255', 'size' => 'required|integer|min:1', 'purpose' => 'nullable|in:site,thing']);
        $u = MediaPipeline::begin($project, $d['key'], $d['name'], $d['size'], ['purpose' => Access::can('edit', $project) ? ($d['purpose'] ?? 'site') : 'family'], null);

        return response()->json(self::state($u, $r));
    }

    public static function state(Upload $u, Request $r): array
    {
        $m = $u->media;

        return ['upload' => $u->public_id, 'received' => $u->received, 'chunk' => config('marke.medien.chunk_kb') * 1024, 'media' => $m?->public_id, 'status' => $m?->status, 'error' => $m?->error];
    }

    public function chunk(Request $r, string $upload)
    {
        $u = Upload::with('project')->where('public_id', $upload)->firstOrFail();
        // Nur wer den Upload begonnen hat, darf ihn fortsetzen – geprüft am Datensatz, nicht an der Sitzung (parallele Uploads)
        abort_unless($u->guest_id ? Access::guest($r, $u->project)?->id === $u->guest_id
            : $u->user_id === $r->user()?->id && (Access::can('edit', $u->project) || Access::can('contribute', $u->project)), 404);
        $bytes = $r->getContent();
        abort_if(strlen($bytes) > config('marke.medien.chunk_kb') * 1024 + 1024, 413);

        return response()->json(self::state(MediaPipeline::append($u, (int) $r->header('Upload-Offset', '0'), $bytes), $r));
    }

    public function index(Project $project)
    {
        Access::authorize('view', $project);

        return response()->json($project->media()->where('purpose', '!=', 'capsule')->whereNull('guest_id')->latest('id')->limit(500)->get()->map(self::json(...)));
    }

    public static function json(Media $m): array
    {
        return ['id' => $m->public_id, 'kind' => $m->kind, 'status' => $m->status, 'error' => $m->error, 'name' => $m->original_name, 'caption' => $m->caption, 'alt' => $m->alt, 'fx' => $m->focus_x, 'fy' => $m->focus_y,
            'thumb' => $m->status === 'ready' && isset($m->variants['sm']) ? $m->url('sm') : null];
    }

    public function update(Request $r, Project $project, string $media)
    {
        Access::authorize('edit', $project);
        $m = $project->media()->where('public_id', $media)->firstOrFail();
        $m->update($r->validate(['caption' => 'nullable|string|max:300', 'alt' => 'nullable|string|max:300', 'focus_x' => 'integer|between:0,100', 'focus_y' => 'integer|between:0,100']));

        return response()->json(self::json($m));
    }

    public function destroy(Project $project, string $media)
    {
        Access::authorize('edit', $project);
        MediaPipeline::delete($project->media()->where('public_id', $media)->firstOrFail());

        return response()->json(['ok' => true]);
    }

    /** Signierte, kurzlebige Auslieferung. Nur vorher freigegebene Medien erhalten überhaupt eine Adresse. */
    public function show(Request $r, string $media, string $variant)
    {
        $m = Media::where('public_id', $media)->where('status', 'ready')->firstOrFail();
        $path = MediaPipeline::path($m, $variant) ?? abort(404);
        // Sperrung oder Löschung wirkt sofort, auch bei noch gültiger Signatur
        abort_if($m->project && $m->project->status === 'blocked', 404);
        abort_if($m->project && ($m->project->status === 'expired' || $m->project->expires_at?->isPast()) && ! Access::can('view', $m->project), 404);
        abort_if($m->moderation === 'rejected' && ! ($m->project && Access::can('moderate', $m->project)), 404);
        $disk = MediaPipeline::disk();
        if (config('filesystems.medien_disk') === 's3') {
            return redirect()->away($disk->temporaryUrl($path, now()->addMinutes(5)));
        }
        $mime = ['webp' => 'image/webp', 'mp4' => 'video/mp4', 'm4a' => 'audio/mp4'][pathinfo($path, PATHINFO_EXTENSION)] ?? 'application/octet-stream';
        $res = response()->file($disk->path($path), ['Content-Type' => $mime, 'X-Medien' => '1']);
        $res->headers->set('Cache-Control', 'private, max-age=1200');
        if ($variant === 'original') {
            $res->setContentDisposition('attachment', $m->public_id.'.'.pathinfo($path, PATHINFO_EXTENSION));
        }

        return $res;
    }
}
