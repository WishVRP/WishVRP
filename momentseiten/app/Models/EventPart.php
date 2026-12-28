<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property string $name
 * @property Carbon|null $starts_at
 * @property bool $asks_meal
 * @property array<array-key, mixed> $meals
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class EventPart extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['starts_at' => 'datetime', 'asks_meal' => 'boolean', 'meals' => 'array'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return HasMany<Rsvp, $this> */
    public function rsvps(): HasMany { return $this->hasMany(Rsvp::class); }
}
