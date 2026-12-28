<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string|null $brand
 * @property string|null $product
 * @property string|null $source
 * @property bool $is_test
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class MarketingEvent extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['is_test' => 'boolean'];
    }
}
