<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int $qr_target_id
 * @property string $material
 * @property string $size
 * @property string|null $engraving
 * @property array<array-key, mixed>|null $address
 * @property string $status
 * @property Carbon|null $approved_at
 * @property string|null $tracking
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Plaque extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['address' => 'encrypted:array', 'approved_at' => 'datetime'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<QrTarget, $this> */
    public function qrTarget(): BelongsTo { return $this->belongsTo(QrTarget::class); }
}
