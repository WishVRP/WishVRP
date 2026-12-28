<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $code
 * @property int|null $project_id
 * @property string $target
 * @property int|null $table_id
 * @property int|null $thing_id
 * @property string|null $label
 * @property bool $engraved
 * @property Carbon|null $revoked_at
 * @property Carbon|null $expires_at
 * @property int $scans
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class QrTarget extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['engraved' => 'boolean', 'revoked_at' => 'datetime', 'expires_at' => 'datetime'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Table, $this> */
    public function table(): BelongsTo { return $this->belongsTo(Table::class); }
    /** @return BelongsTo<Thing, $this> */
    public function thing(): BelongsTo { return $this->belongsTo(Thing::class); }
}
