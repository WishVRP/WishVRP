<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $path
 * @property string|null $brand
 * @property string $title
 * @property string $h1
 * @property string $description
 * @property string $answer
 * @property string $body
 * @property array<array-key, mixed> $faq
 * @property array<array-key, mixed> $meta
 * @property string $status
 * @property string|null $author
 * @property Carbon|null $reviewed_on
 * @property Carbon|null $content_changed_on
 * @property string|null $source_hash
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Article extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['faq' => 'array', 'meta' => 'array', 'reviewed_on' => 'date', 'content_changed_on' => 'date'];
    }
}
