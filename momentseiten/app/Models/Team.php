<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Team extends Model
{
    protected $guarded = ['id'];

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function table(): BelongsTo { return $this->belongsTo(Table::class); }
    public function guests(): HasMany { return $this->hasMany(Guest::class); }
}
