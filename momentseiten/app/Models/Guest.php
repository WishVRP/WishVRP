<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Guest extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['blocked_at' => 'datetime'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function team(): BelongsTo { return $this->belongsTo(Team::class); }
    public function assignments(): HasMany { return $this->hasMany(Assignment::class); }
    public function submissions(): HasMany { return $this->hasMany(Submission::class); }
    public function points(): HasMany { return $this->hasMany(PointEntry::class); }
}
