<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Anfrage aus Konfigurator, Kontaktformular oder Rückrufbitte.
 *
 * @property int $id
 * @property string $public_id
 * @property string $kind
 * @property string|null $brand
 * @property string|null $occasion
 * @property string|null $name
 * @property string|null $email
 * @property string|null $phone
 * @property array<string, mixed> $details
 * @property int|null $project_id
 * @property int|null $service_order_id
 * @property string $status
 * @property string|null $note
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Inquiry extends Model
{
    public const ARTEN = ['design' => 'Designanfrage', 'selbst' => 'Gestaltet selbst', 'beratung' => 'Beratung gewünscht', 'rueckruf' => 'Rückruf', 'frage' => 'Frage'];

    public const STATUS = ['neu' => 'Neu', 'in_arbeit' => 'In Arbeit', 'beantwortet' => 'Beantwortet', 'erledigt' => 'Erledigt'];

    protected $guarded = ['id'];

    protected function casts(): array { return ['details' => 'array']; }

    /** @return BelongsTo<Project, $this> */
    public function project(): BelongsTo { return $this->belongsTo(Project::class); }
    /** @return BelongsTo<ServiceOrder, $this> */
    public function serviceOrder(): BelongsTo { return $this->belongsTo(ServiceOrder::class); }
}
