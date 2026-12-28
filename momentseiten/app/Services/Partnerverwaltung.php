<?php

namespace App\Services;

use App\Models\Partner;
use App\Models\Payout;
use App\Models\User;
use App\Support\Audit;
use App\Support\Money;
use DomainException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class Partnerverwaltung
{
    public const WARTEZEIT_TAGE = 14;

    /** Vergibt Code und Zugang. Das Passwort legt der Partner über den üblichen Link selbst fest. */
    public static function approve(Partner $p, string $code): string
    {
        $mail = $p->organization->contact_email;
        $u = User::where('email', $mail)->first();
        if ($u && $u->isStaff()) {
            throw new DomainException('Diese E-Mail-Adresse gehört zu einem internen Konto.');
        }
        DB::transaction(function () use ($p, $code, $mail, &$u) {
            $p->update(['status' => 'approved', 'code' => Str::upper($code)]);
            $u ??= User::create(['name' => $p->organization->name, 'email' => $mail, 'password' => Str::random(40)]);
            $u->forceFill(['role' => 'partner', 'organization_id' => $p->organization_id])->save();
        });
        Password::sendResetLink(['email' => $mail]);
        Audit::log('partner.freigegeben', null, ['partner' => $p->id]);

        return 'Freigegeben. Der Zugangslink ist per E-Mail unterwegs.';
    }

    /** Manuelle Auszahlungsliste: bündelt fällige Provisionen, überweist nichts. */
    public static function payout(Partner $p): string
    {
        return DB::transaction(function () use ($p) {
            $q = $p->commissions()->whereNull('payout_id')->whereHas('order', fn ($o) => $o->where('paid_at', '<=', now()->subDays(self::WARTEZEIT_TAGE)))->lockForUpdate()->get();
            $sum = (int) $q->sum('amount');
            if ($sum <= 0) {
                throw new DomainException('Es gibt noch keine fällige Provision. Bestellungen zählen '.self::WARTEZEIT_TAGE.' Tage nach der Zahlung.');
            }
            $a = Payout::create(['partner_id' => $p->id, 'amount' => $sum, 'status' => 'open']);
            $p->commissions()->whereIn('id', $q->pluck('id'))->update(['payout_id' => $a->id]);
            Audit::log('auszahlung.vorgemerkt', null, ['partner' => $p->id, 'betrag' => $sum]);

            return Money::eur($sum).' vorgemerkt.';
        });
    }
}
