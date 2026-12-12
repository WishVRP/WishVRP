<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Filament\Auth\MultiFactor\App\Concerns\InteractsWithAppAuthentication;
use Filament\Auth\MultiFactor\App\Concerns\InteractsWithAppAuthenticationRecovery;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthentication;
use Filament\Auth\MultiFactor\App\Contracts\HasAppAuthenticationRecovery;
use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
/**
 * Konten existieren nur für die Verwaltung (keine Kundenkonten).
 * Anlegen ausschließlich per `php artisan make:filament-user`.
 */
class User extends Authenticatable implements FilamentUser, HasAppAuthentication, HasAppAuthenticationRecovery
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, InteractsWithAppAuthentication, InteractsWithAppAuthenticationRecovery, Notifiable;

    public function canAccessPanel(Panel $panel): bool
    {
        // 2FA erzwingt das Panel selbst (isRequired: true).
        return $panel->getId() === 'admin';
    }

    /**
     * Wurde der App-Schlüssel (APP_KEY) gewechselt, ist das gespeicherte 2FA-Geheimnis nicht mehr lesbar.
     * Statt eines 500-Fehlers beim Login gilt 2FA dann als nicht eingerichtet: Nach Eingabe des Passworts
     * muss die Authenticator-App neu verbunden werden (2FA bleibt Pflicht).
     */
    public function getAppAuthenticationSecret(): ?string
    {
        try {
            return $this->app_authentication_secret;
        } catch (\Illuminate\Contracts\Encryption\DecryptException) {
            \Illuminate\Support\Facades\Log::warning('2FA-Geheimnis nicht lesbar (APP_KEY gewechselt?) – Neueinrichtung nötig', ['user' => $this->getKey()]);

            return null;
        }
    }

    /** @return ?array<string> */
    public function getAppAuthenticationRecoveryCodes(): ?array
    {
        try {
            return $this->app_authentication_recovery_codes;
        } catch (\Illuminate\Contracts\Encryption\DecryptException) {
            return null;
        }
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
