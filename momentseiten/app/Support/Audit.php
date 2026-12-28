<?php

namespace App\Support;

use App\Models\AuditLog;
use App\Models\Project;

class Audit
{
    /** Keine Inhalte, Tokens oder Kontaktdaten in $meta übergeben. */
    public static function log(string $action, ?Project $project = null, array $meta = []): void
    {
        AuditLog::create(['user_id' => auth()->id(), 'project_id' => $project?->id, 'action' => $action, 'meta' => $meta]);
    }
}
