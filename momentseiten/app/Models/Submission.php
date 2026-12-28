<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Submission extends Model
{
    protected $guarded = ['id'];

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
    public function team(): BelongsTo { return $this->belongsTo(Team::class); }
    public function challenge(): BelongsTo { return $this->belongsTo(Challenge::class); }
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}
