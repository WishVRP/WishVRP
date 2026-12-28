<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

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

    public function owner(): BelongsTo { return $this->belongsTo(User::class, 'owner_id'); }

    public function publishedRevision(): BelongsTo { return $this->belongsTo(Revision::class, 'published_revision_id'); }

    public function revisions(): HasMany { return $this->hasMany(Revision::class); }

    public function memberships(): HasMany { return $this->hasMany(Membership::class); }

    public function invitations(): HasMany { return $this->hasMany(Invitation::class); }

    public function media(): HasMany { return $this->hasMany(Media::class); }

    public function guests(): HasMany { return $this->hasMany(Guest::class); }

    public function tables(): HasMany { return $this->hasMany(Table::class)->orderBy('position')->orderBy('id'); }

    public function teams(): HasMany { return $this->hasMany(Team::class); }

    public function households(): HasMany { return $this->hasMany(Household::class); }

    public function eventParts(): HasMany { return $this->hasMany(EventPart::class)->orderBy('starts_at'); }

    public function attendees(): HasMany { return $this->hasMany(Attendee::class); }

    public function challenges(): HasMany { return $this->hasMany(Challenge::class)->orderBy('position')->orderBy('id'); }

    public function submissions(): HasMany { return $this->hasMany(Submission::class); }

    public function points(): HasMany { return $this->hasMany(PointEntry::class); }

    public function questions(): HasMany { return $this->hasMany(Question::class)->orderBy('position')->orderBy('id'); }

    public function songs(): HasMany { return $this->hasMany(Song::class); }

    public function entries(): HasMany { return $this->hasMany(Entry::class); }

    public function capsules(): HasMany { return $this->hasMany(Capsule::class); }

    public function qrTargets(): HasMany { return $this->hasMany(QrTarget::class); }

    public function entitlements(): HasMany { return $this->hasMany(Entitlement::class); }

    public function orders(): HasMany { return $this->hasMany(Order::class); }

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
