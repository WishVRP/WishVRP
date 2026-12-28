<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Table extends Model
{
    protected $guarded = ['id'];

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function attendees(): HasMany { return $this->hasMany(Attendee::class); }
    public function team(): \Illuminate\Database\Eloquent\Relations\HasOne { return $this->hasOne(Team::class); }
}
