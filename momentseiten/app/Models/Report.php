<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Report extends Model
{
    protected $guarded = ['id'];

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}
