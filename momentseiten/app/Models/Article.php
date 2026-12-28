<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['faq' => 'array', 'meta' => 'array', 'reviewed_on' => 'date', 'content_changed_on' => 'date'];
    }
}
