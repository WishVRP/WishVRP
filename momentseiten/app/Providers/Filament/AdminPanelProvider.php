<?php

namespace App\Providers\Filament;

use App\Filament\Pages\Start;
use App\Filament\Support\Initialen;
use App\Http\Middleware\SecurityHeaders;
use Filament\Auth\MultiFactor\App\AppAuthentication;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\View\PanelsRenderHook;
use Filament\Widgets\AccountWidget;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\HtmlString;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->brandName('Momentseiten Verwaltung')
            ->brandLogo(asset('brand/momentseiten-kurz-hell.svg'))
            ->darkModeBrandLogo(asset('brand/momentseiten-kurz-dunkel.svg'))
            ->brandLogoHeight('1.6rem')
            ->favicon('/favicon.ico')
            ->login()
            // Zweiter Faktor ist Pflicht: ohne eingerichtete App kein Zugriff auf die Verwaltung.
            ->multiFactorAuthentication([AppAuthentication::make()->recoverable()->brandName('Momentseiten')], isRequired: true)
            ->defaultAvatarProvider(Initialen::class)
            ->navigationGroups(['Aufträge', 'Angebot', 'Partner', 'Inhalte', 'Auswertung', 'System'])
            ->renderHook(PanelsRenderHook::HEAD_END, fn () => new HtmlString('<link rel="stylesheet" href="/verwaltung.css">'))
            ->colors(['primary' => Color::hex('#8A6A2F'), 'gray' => Color::Stone])
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([
                Start::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\Filament\Widgets')
            ->widgets([
                AccountWidget::class,
            ])
            ->middleware([
                SecurityHeaders::class,
                DisableBladeIconComponents::class,
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                AuthenticateSession::class,
                SubstituteBindings::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
