<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Song extends Model
{
    protected $guarded = ['id'];

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function votes(): HasMany { return $this->hasMany(SongVote::class); }
}
