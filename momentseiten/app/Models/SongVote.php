<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $song_id
 * @property int $guest_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class SongVote extends Model
{
    protected $guarded = ['id'];
}
