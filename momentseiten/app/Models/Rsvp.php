<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $attendee_id
 * @property int $event_part_id
 * @property bool $attending
 * @property string|null $meal
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Rsvp extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['attending' => 'boolean'];
    }

    /** @return BelongsTo<Attendee, $this> */
    public function attendee(): BelongsTo { return $this->belongsTo(Attendee::class); }
    /** @return BelongsTo<EventPart, $this> */
    public function eventPart(): BelongsTo { return $this->belongsTo(EventPart::class); }
}
