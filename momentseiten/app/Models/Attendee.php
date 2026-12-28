<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int $household_id
 * @property int|null $table_id
 * @property string $name
 * @property string|null $dietary
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Attendee extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['dietary' => 'encrypted'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Household, $this> */
    public function household(): BelongsTo { return $this->belongsTo(Household::class); }
    /** @return BelongsTo<Table, $this> */
    public function table(): BelongsTo { return $this->belongsTo(Table::class); }
    /** @return HasMany<Rsvp, $this> */
    public function rsvps(): HasMany { return $this->hasMany(Rsvp::class); }
}
