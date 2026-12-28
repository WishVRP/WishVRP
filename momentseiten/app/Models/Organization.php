<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Organization extends Model
{
    protected $guarded = ['id'];

    public function users(): HasMany { return $this->hasMany(User::class); }
    public function partners(): HasMany { return $this->hasMany(Partner::class); }
}
