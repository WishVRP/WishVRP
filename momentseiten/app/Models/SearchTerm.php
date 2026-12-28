<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SearchTerm extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['fetched_on' => 'date'];
    }
}
