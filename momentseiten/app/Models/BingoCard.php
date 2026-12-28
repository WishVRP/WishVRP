<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $project_id
 * @property int $guest_id
 * @property array<array-key, mixed> $fields
 * @property array<array-key, mixed> $marked
 * @property Carbon|null $bingo_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class BingoCard extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['fields' => 'array', 'marked' => 'array', 'bingo_at' => 'datetime'];
    }

    /** @return BelongsTo<Guest, $this> */
    public function guest(): BelongsTo { return $this->belongsTo(Guest::class); }
}
