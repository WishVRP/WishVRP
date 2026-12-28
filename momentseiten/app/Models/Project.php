<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $public_id
 * @property string $slug
 * @property int|null $owner_id
 * @property string|null $draft_token_hash
 * @property string $brand
 * @property string $kind
 * @property string $occasion
 * @property string $title
 * @property string $status
 * @property string $visibility
 * @property bool $searchable
 * @property string|null $pin_hash
 * @property array<array-key, mixed> $content
 * @property int $content_version
 * @property int|null $published_revision_id
 * @property Carbon|null $event_date
 * @property Carbon|null $expires_at
 * @property bool $show_branding
 * @property string|null $legacy_contact
 * @property array<array-key, mixed> $settings
 * @property bool $is_demo
 * @property Carbon|null $delete_after
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Project extends Model
{
    protected $guarded = ['id'];

    protected $hidden = ['pin_hash', 'draft_token_hash'];

    protected $attributes = ['settings' => '{}', 'content_version' => 1, 'status' => 'draft', 'visibility' => 'private', 'kind' => 'site', 'show_branding' => true, 'is_demo' => false, 'searchable' => false];

    protected function casts(): array
    {
        return ['content' => 'array', 'settings' => 'array', 'event_date' => 'date', 'expires_at' => 'datetime', 'delete_after' => 'datetime',
            'show_branding' => 'boolean', 'is_demo' => 'boolean', 'searchable' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::creating(function (self $p) {
            $p->public_id ??= Str::lower(Str::random(22));
            // Zufallsanteil: Kundenadressen sind nicht erratbar.
            $p->slug ??= self::makeSlug($p->title);
        });
    }

    public static function makeSlug(string $title): string { return (trim(Str::limit(Str::slug($title, language: 'de'), 40, ''), '-') ?: 'seite').'-'.Str::lower(Str::random(10)); }

    public function getRouteKeyName(): string { return 'public_id'; }

    /** @return BelongsTo<User, $this> */
    public function owner(): BelongsTo { return $this->belongsTo(User::class, 'owner_id'); }

    /** @return BelongsTo<Revision, $this> */
    public function publishedRevision(): BelongsTo { return $this->belongsTo(Revision::class, 'published_revision_id'); }

    /** @return HasMany<Revision, $this> */
    public function revisions(): HasMany { return $this->hasMany(Revision::class); }

    /** @return HasMany<Membership, $this> */
    public function memberships(): HasMany { return $this->hasMany(Membership::class); }

    /** @return HasMany<Invitation, $this> */
    public function invitations(): HasMany { return $this->hasMany(Invitation::class); }

    /** @return HasMany<Media, $this> */
    public function media(): HasMany { return $this->hasMany(Media::class); }

    /** @return HasMany<Guest, $this> */
    public function guests(): HasMany { return $this->hasMany(Guest::class); }

    /** @return HasMany<Table, $this> */
    public function tables(): HasMany { return $this->hasMany(Table::class)->orderBy('position')->orderBy('id'); }

    /** @return HasMany<Team, $this> */
    public function teams(): HasMany { return $this->hasMany(Team::class); }

    /** @return HasMany<Household, $this> */
    public function households(): HasMany { return $this->hasMany(Household::class); }

    /** @return HasMany<EventPart, $this> */
    public function eventParts(): HasMany { return $this->hasMany(EventPart::class)->orderBy('starts_at'); }

    /** @return HasMany<Attendee, $this> */
    public function attendees(): HasMany { return $this->hasMany(Attendee::class); }

    /** @return HasMany<Challenge, $this> */
    public function challenges(): HasMany { return $this->hasMany(Challenge::class)->orderBy('position')->orderBy('id'); }

    /** @return HasMany<Submission, $this> */
    public function submissions(): HasMany { return $this->hasMany(Submission::class); }

    /** @return HasMany<PointEntry, $this> */
    public function points(): HasMany { return $this->hasMany(PointEntry::class); }

    /** @return HasMany<Question, $this> */
    public function questions(): HasMany { return $this->hasMany(Question::class)->orderBy('position')->orderBy('id'); }

    /** @return HasMany<Song, $this> */
    public function songs(): HasMany { return $this->hasMany(Song::class); }

    /** @return HasMany<Entry, $this> */
    public function entries(): HasMany { return $this->hasMany(Entry::class); }

    /** @return HasMany<Capsule, $this> */
    public function capsules(): HasMany { return $this->hasMany(Capsule::class); }

    /** @return HasMany<Thing, $this> */
    public function things(): HasMany { return $this->hasMany(Thing::class)->orderBy('position')->orderBy('id'); }

    /** @return HasMany<QrTarget, $this> */
    public function qrTargets(): HasMany { return $this->hasMany(QrTarget::class); }

    /** @return HasMany<Entitlement, $this> */
    public function entitlements(): HasMany { return $this->hasMany(Entitlement::class); }

    /** @return HasMany<Order, $this> */
    public function orders(): HasMany { return $this->hasMany(Order::class); }

    /** @return HasMany<Export, $this> */
    public function exports(): HasMany { return $this->hasMany(Export::class); }

    public function setting(string $key, mixed $default = null): mixed { return data_get($this->settings, $key, $default); }

    public function putSettings(array $values): void
    {
        $this->update(['settings' => array_replace_recursive($this->settings ?? [], $values)]);
    }

    public function isMemorial(): bool { return $this->brand === 'evermemory'; }

    public function siteUrl(string $path = ''): string { return url('/s/'.$this->slug.($path ? '/'.$path : '')); }

    /** Aktive Berechtigungen – Quelle der Wahrheit für Funktionen und Grenzen. */
    public function activeEntitlements()
    {
        return $this->entitlements->filter(fn ($e) => ! $e->revoked_at && $e->starts_at->isPast() && $e->expires_at->isFuture());
    }

    public function hasFeature(string $feature): bool
    {
        return $this->activeEntitlements()->contains(fn ($e) => in_array($feature, $e->features, true));
    }

    /** Pakete liefern das Maximum, Extras addieren Speicher und Medien. Entwürfe haben kleine Probegrenzen. */
    public function limit(string $key): int
    {
        $active = $this->activeEntitlements();
        if ($active->isEmpty()) {
            return ['speicher_mb' => 150, 'medien' => 25, 'gaeste' => 0, 'verwalter' => 1][$key] ?? 0;
        }
        [$extras, $pakete] = $active->partition(fn ($e) => str_starts_with($e->product, 'x-'));

        return (int) $pakete->max(fn ($e) => $e->limits[$key] ?? 0) + (int) $extras->unique('product')->sum(fn ($e) => $e->limits[$key] ?? 0);
    }

    public function usedBytes(): int { return (int) $this->media()->where('status', '!=', 'failed')->sum('bytes'); }

    public function isLive(): bool
    {
        return $this->status === 'published' && $this->published_revision_id && (! $this->expires_at || $this->expires_at->isFuture());
    }
}
