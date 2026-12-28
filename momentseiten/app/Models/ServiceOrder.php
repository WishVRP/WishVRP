<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property string $token_hash
 * @property int $project_id
 * @property int|null $order_id
 * @property int|null $designer_id
 * @property string $product
 * @property string $status
 * @property array<array-key, mixed> $briefing
 * @property Carbon|null $due_on
 * @property int $rounds_included
 * @property int $rounds_used
 * @property int|null $review_revision_id
 * @property int|null $approved_revision_id
 * @property int $minutes_spent
 * @property int|null $quote_amount
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class ServiceOrder extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['briefing' => 'array', 'due_on' => 'date'];
    }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
    /** @return BelongsTo<User, $this> */
    public function designer(): BelongsTo { return $this->belongsTo(User::class, 'designer_id'); }
    /** @return BelongsTo<Revision, $this> */
    public function reviewRevision(): BelongsTo { return $this->belongsTo(Revision::class, 'review_revision_id'); }
    /** @return BelongsTo<Revision, $this> */
    public function approvedRevision(): BelongsTo { return $this->belongsTo(Revision::class, 'approved_revision_id'); }
    /** @return HasMany<ServiceComment, $this> */
    public function comments(): HasMany { return $this->hasMany(ServiceComment::class); }
}
