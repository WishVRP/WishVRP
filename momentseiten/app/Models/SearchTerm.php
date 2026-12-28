<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $batch
 * @property string $raw
 * @property string $normalized
 * @property string $source
 * @property string $data_type
 * @property Carbon $fetched_on
 * @property string $country
 * @property string|null $period
 * @property int|null $volume_min
 * @property int|null $volume_max
 * @property int|null $impressions
 * @property int|null $clicks
 * @property string|null $position
 * @property string|null $page
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class SearchTerm extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['fetched_on' => 'date'];
    }
}
