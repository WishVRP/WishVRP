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
 * @property string|null $code_hash
 * @property string|null $code_enc
 * @property string|null $contact
 * @property int $max_guests
 * @property Carbon|null $responded_at
 * @property string|null $message
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Household extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['responded_at' => 'datetime', 'code_enc' => 'encrypted', 'message' => 'encrypted'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return HasMany<Attendee, $this> */
    public function attendees(): HasMany { return $this->hasMany(Attendee::class); }
}
