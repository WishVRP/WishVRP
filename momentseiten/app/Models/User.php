<?php

namespace App\Models;

use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthentication;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthenticationRecovery;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements FilamentUser, HasAppAuthentication, HasAppAuthenticationRecovery, MustVerifyEmail
{
    use HasFactory, Notifiable;

    // role fehlt bewusst: Rollen vergibt nur Verwaltung oder Seed per forceFill.
    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token', 'app_authentication_secret', 'app_authentication_recovery_codes'];

    protected $attributes = ['role' => 'customer'];

    protected function casts(): array
    {
        return ['email_verified_at' => 'datetime', 'password' => 'hashed',
            'app_authentication_secret' => 'encrypted', 'app_authentication_recovery_codes' => 'encrypted:array'];
    }

    public function organization(): BelongsTo { return $this->belongsTo(Organization::class); }

    public function memberships(): HasMany { return $this->hasMany(Membership::class); }

    public function orders(): HasMany { return $this->hasMany(Order::class); }

    public function isStaff(): bool { return in_array($this->role, ['operator', 'designer'], true); }

    public function isOperator(): bool { return $this->role === 'operator'; }

    public function canAccessPanel(Panel $panel): bool { return $this->isStaff(); }

    public function getAppAuthenticationSecret(): ?string { return $this->app_authentication_secret; }

    public function saveAppAuthenticationSecret(?string $secret): void { $this->forceFill(['app_authentication_secret' => $secret])->save(); }

    public function getAppAuthenticationHolderName(): string { return $this->email; }

    public function getAppAuthenticationRecoveryCodes(): ?array { return $this->app_authentication_recovery_codes; }

    public function saveAppAuthenticationRecoveryCodes(?array $codes): void { $this->forceFill(['app_authentication_recovery_codes' => $codes])->save(); }
}
