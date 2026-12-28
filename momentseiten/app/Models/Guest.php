<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int|null $team_id
 * @property string $alias
 * @property string $token_hash
 * @property int $jokers_used
 * @property Carbon|null $blocked_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Guest extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['blocked_at' => 'datetime'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Team, $this> */
    public function team(): BelongsTo { return $this->belongsTo(Team::class); }
    /** @return HasMany<Assignment, $this> */
    public function assignments(): HasMany { return $this->hasMany(Assignment::class); }
    /** @return HasMany<Submission, $this> */
    public function submissions(): HasMany { return $this->hasMany(Submission::class); }
    /** @return HasMany<PointEntry, $this> */
    public function points(): HasMany { return $this->hasMany(PointEntry::class); }
}
