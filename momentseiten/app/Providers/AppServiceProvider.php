<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Model::preventLazyLoading(false);
        Password::defaults(fn () => Password::min(10));
        if ($this->app->isProduction() && config('marke.zahlung.gateway') === 'test') {
            config(['marke.zahlung.gateway' => 'gesperrt']); // Testzahlung kann in Produktion nie aktiv sein
        }

        // Gäste einer Feier teilen sich oft eine IP (WLAN der Location): je Gast-Cookie begrenzen, je IP großzügig.
        $guestKey = fn (Request $r) => collect($r->cookies->all())->filter(fn ($v, $k) => str_starts_with($k, 'gast_'))->map(fn ($v) => sha1((string) $v))->first() ?? $r->session()->getId();
        RateLimiter::for('gast', fn (Request $r) => [Limit::perMinute(40)->by('g'.$guestKey($r)), Limit::perMinute(1500)->by('gi'.$r->ip())]);
        RateLimiter::for('upload', fn (Request $r) => [Limit::perMinute(300)->by('u'.($r->user()->id ?? $guestKey($r))), Limit::perMinute(6000)->by('ui'.$r->ip())]);
        // Abfragen im Sekundentakt: eine ganze Gesellschaft hinter einem WLAN muss gleichzeitig mitleuchten können
        RateLimiter::for('licht', fn (Request $r) => [Limit::perMinute(90)->by('l'.$guestKey($r)), Limit::perMinute(15000)->by('li'.$r->ip())]);
        RateLimiter::for('qr', fn (Request $r) => Limit::perMinute(600)->by($r->ip()));
        RateLimiter::for('pin', fn (Request $r) => [Limit::perMinute(6)->by('p'.$r->ip().$r->path()), Limit::perHour(200)->by('ph'.$r->path())]);

        Blade::directive('eur', fn ($e) => "<?php echo \\App\\Support\\Money::eur($e); ?>");
        ResetPassword::toMailUsing(fn ($u, $token) => (new MailMessage)->subject('Neues Passwort · Momentseiten')->greeting('Guten Tag,')
            ->line('über diesen Link vergeben Sie ein neues Passwort. Er ist 60 Minuten gültig.')->action('Passwort neu vergeben', url('/passwort-neu/'.$token.'?email='.urlencode($u->email)))
            ->line('Falls Sie das nicht angefordert haben, ist nichts weiter zu tun.')->salutation(config('marke.logo_alt')));
        VerifyEmail::toMailUsing(fn ($u, $url) => (new MailMessage)->subject('E-Mail-Adresse bestätigen · Momentseiten')->greeting('Willkommen,')
            ->line('bitte bestätigen Sie kurz Ihre E-Mail-Adresse.')->action('Adresse bestätigen', $url)->salutation(config('marke.logo_alt')));
    }
}
