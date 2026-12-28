<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChallengeSet extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['challenge_ids' => 'array'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
}
