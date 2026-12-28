<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vote extends Model
{
    protected $guarded = ['id'];

    public function question(): BelongsTo { return $this->belongsTo(Question::class); }
    public function media(): BelongsTo { return $this->belongsTo(Media::class); }
}
