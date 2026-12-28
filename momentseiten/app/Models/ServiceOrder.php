<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ServiceOrder extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['briefing' => 'array', 'due_on' => 'date'];
    }

    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    public function order(): BelongsTo { return $this->belongsTo(Order::class); }
    public function designer(): BelongsTo { return $this->belongsTo(User::class, 'designer_id'); }
    public function reviewRevision(): BelongsTo { return $this->belongsTo(Revision::class, 'review_revision_id'); }
    public function approvedRevision(): BelongsTo { return $this->belongsTo(Revision::class, 'approved_revision_id'); }
    public function comments(): HasMany { return $this->hasMany(ServiceComment::class); }
}
