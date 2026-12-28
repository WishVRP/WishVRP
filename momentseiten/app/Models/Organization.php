<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $kind
 * @property string|null $contact_email
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Organization extends Model
{
    protected $guarded = ['id'];

    /** @return HasMany<User, $this> */
    public function users(): HasMany { return $this->hasMany(User::class); }
    /** @return HasMany<Partner, $this> */
    public function partners(): HasMany { return $this->hasMany(Partner::class); }
}
