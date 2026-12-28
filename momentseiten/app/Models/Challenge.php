<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $project_id
 * @property int|null $source_id
 * @property string $title
 * @property string|null $hint
 * @property string $category
 * @property string $medium
 * @property string $age
 * @property bool $accessible
 * @property string $effort
 * @property string $moment
 * @property int $points
 * @property bool $secret
 * @property bool $active
 * @property Carbon|null $unlock_at
 * @property int $position
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Challenge extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['accessible' => 'boolean', 'secret' => 'boolean', 'active' => 'boolean', 'unlock_at' => 'datetime'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
}
